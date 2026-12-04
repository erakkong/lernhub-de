import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  isGoogleDriveConfigured,
  uploadFileToGoogleDrive,
} from "@/lib/google-drive";
import { MAX_UPLOAD_SIZE_BYTES } from "@/lib/constants";
import { sanitizeFilename } from "@/lib/utils";

const ALLOWED_EXTENSIONS = [".pdf", ".png", ".jpg", ".jpeg", ".md", ".apkg"];

export async function POST(req: NextRequest) {
  if (!isGoogleDriveConfigured()) {
    return NextResponse.json(
      { error: "Google Drive Storage ist auf dem Server noch nicht konfiguriert." },
      { status: 503 }
    );
  }

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  if (!supabaseUrl || !supabaseAnonKey) {
    return NextResponse.json(
      { error: "Supabase ist nicht konfiguriert." },
      { status: 500 }
    );
  }

  const authHeader = req.headers.get("authorization");
  const token = authHeader?.startsWith("Bearer ") ? authHeader.slice(7) : null;
  if (!token) {
    return NextResponse.json({ error: "Nicht angemeldet." }, { status: 401 });
  }

  const supabase = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
  });

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser(token);
  if (authError || !user) {
    return NextResponse.json(
      { error: "Ungültige oder abgelaufene Sitzung." },
      { status: 401 }
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Keine gültige Datei übermittelt." },
        { status: 400 }
      );
    }

    const lowerName = file.name.toLowerCase();
    if (!ALLOWED_EXTENSIONS.some((ext) => lowerName.endsWith(ext))) {
      return NextResponse.json(
        { error: "Nicht unterstütztes Dateiformat." },
        { status: 400 }
      );
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      return NextResponse.json(
        { error: "Datei überschreitet das Limit von 20 MB." },
        { status: 413 }
      );
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);
    const driveFileName = `${user.id.slice(0, 8)}_${Date.now()}_${sanitizeFilename(
      file.name
    )}`;

    const { fileId } = await uploadFileToGoogleDrive({
      buffer,
      fileName: driveFileName,
      mimeType: file.type || "application/octet-stream",
    });

    return NextResponse.json({
      fileId,
      storagePath: `gdrive:${fileId}`,
      storageUrl: `/api/storage/file/${fileId}`,
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Upload zu Google Drive fehlgeschlagen.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
