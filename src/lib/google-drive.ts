import crypto from "crypto";

const DRIVE_UPLOAD_URL =
  "https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&supportsAllDrives=true";
const DRIVE_FILES_URL = "https://www.googleapis.com/drive/v3/files";
const GOOGLE_TOKEN_URL = "https://oauth2.googleapis.com/token";

export function isGoogleDriveConfigured(): boolean {
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID?.trim();
  const hasOAuth = Boolean(
    process.env.GOOGLE_CLIENT_ID?.trim() &&
      process.env.GOOGLE_CLIENT_SECRET?.trim() &&
      process.env.GOOGLE_REFRESH_TOKEN?.trim()
  );
  const hasServiceAccount = Boolean(process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim());

  return Boolean(folderId && (hasOAuth || hasServiceAccount));
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString("base64")
    .replace(/=/g, "")
    .replace(/\+/g, "-")
    .replace(/\//g, "_");
}

async function getAccessTokenFromOAuth(): Promise<string> {
  const clientId = process.env.GOOGLE_CLIENT_ID!.trim();
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET!.trim();
  const refreshToken = process.env.GOOGLE_REFRESH_TOKEN!.trim();

  const body = new URLSearchParams({
    client_id: clientId,
    client_secret: clientSecret,
    refresh_token: refreshToken,
    grant_type: "refresh_token",
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google OAuth Token-Fehler (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) {
    throw new Error("Google OAuth lieferte kein access_token.");
  }
  return json.access_token;
}

async function getAccessTokenFromServiceAccount(): Promise<string> {
  const rawJson = process.env.GOOGLE_SERVICE_ACCOUNT_JSON!.trim();
  const creds = JSON.parse(rawJson) as {
    client_email: string;
    private_key: string;
  };

  const now = Math.floor(Date.now() / 1000);
  const header = base64UrlEncode(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const claimSet = base64UrlEncode(
    JSON.stringify({
      iss: creds.client_email,
      scope: "https://www.googleapis.com/auth/drive.file",
      aud: GOOGLE_TOKEN_URL,
      exp: now + 3600,
      iat: now,
    })
  );

  const signInput = `${header}.${claimSet}`;
  const signer = crypto.createSign("RSA-SHA256");
  signer.update(signInput);
  const signature = base64UrlEncode(signer.sign(creds.private_key));
  const assertion = `${signInput}.${signature}`;

  const body = new URLSearchParams({
    grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
    assertion,
  });

  const res = await fetch(GOOGLE_TOKEN_URL, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: body.toString(),
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Service-Account Fehler (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { access_token?: string };
  if (!json.access_token) {
    throw new Error("Google Service-Account lieferte kein access_token.");
  }
  return json.access_token;
}

export async function getGoogleDriveAccessToken(): Promise<string> {
  if (
    process.env.GOOGLE_CLIENT_ID?.trim() &&
    process.env.GOOGLE_CLIENT_SECRET?.trim() &&
    process.env.GOOGLE_REFRESH_TOKEN?.trim()
  ) {
    return getAccessTokenFromOAuth();
  }
  if (process.env.GOOGLE_SERVICE_ACCOUNT_JSON?.trim()) {
    return getAccessTokenFromServiceAccount();
  }
  throw new Error("Google Drive Zugangsdaten sind nicht konfiguriert.");
}

export async function uploadFileToGoogleDrive(payload: {
  buffer: Buffer;
  fileName: string;
  mimeType: string;
}): Promise<{ fileId: string }> {
  const token = await getGoogleDriveAccessToken();
  const folderId = process.env.GOOGLE_DRIVE_FOLDER_ID!.trim();

  const boundary = `lernhub_${Date.now()}_${Math.random().toString(36).slice(2)}`;
  const metadataPart = JSON.stringify({
    name: payload.fileName,
    parents: [folderId],
  });

  const preamble = Buffer.from(
    `--${boundary}\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n${metadataPart}\r\n--${boundary}\r\nContent-Type: ${payload.mimeType}\r\n\r\n`,
    "utf-8"
  );
  const epilogue = Buffer.from(`\r\n--${boundary}--`, "utf-8");
  const multipartBody = Buffer.concat([preamble, payload.buffer, epilogue]);

  const res = await fetch(DRIVE_UPLOAD_URL, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": `multipart/related; boundary=${boundary}`,
      "Content-Length": String(multipartBody.length),
    },
    body: multipartBody,
    cache: "no-store",
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Google Drive Upload fehlgeschlagen (${res.status}): ${errText}`);
  }

  const json = (await res.json()) as { id?: string };
  if (!json.id) {
    throw new Error("Google Drive gab keine Datei-ID zurück.");
  }

  return { fileId: json.id };
}

export async function downloadFileFromGoogleDrive(fileId: string): Promise<{
  stream: ReadableStream<Uint8Array> | null;
  contentType: string;
}> {
  const token = await getGoogleDriveAccessToken();
  const metaRes = await fetch(
    `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?fields=name,mimeType&supportsAllDrives=true`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  let contentType = "application/octet-stream";
  if (metaRes.ok) {
    const meta = (await metaRes.json()) as { mimeType?: string };
    if (meta.mimeType) contentType = meta.mimeType;
  }

  const mediaRes = await fetch(
    `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?alt=media&supportsAllDrives=true`,
    {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!mediaRes.ok) {
    throw new Error(`Google Drive Datei nicht gefunden (${mediaRes.status})`);
  }

  return {
    stream: mediaRes.body,
    contentType: mediaRes.headers.get("content-type") || contentType,
  };
}

export async function deleteFileFromGoogleDrive(fileId: string): Promise<void> {
  const token = await getGoogleDriveAccessToken();
  const res = await fetch(
    `${DRIVE_FILES_URL}/${encodeURIComponent(fileId)}?supportsAllDrives=true`,
    {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    }
  );

  if (!res.ok && res.status !== 404) {
    const errText = await res.text();
    throw new Error(`Google Drive Löschfehler (${res.status}): ${errText}`);
  }
}
