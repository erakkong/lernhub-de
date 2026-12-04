import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import {
  deleteFileFromGoogleDrive,
  downloadFileFromGoogleDrive,
  isGoogleDriveConfigured,
} from "@/lib/google-drive";

const DRIVE_ID_REGEX = /^[a-zA-Z0-9_-]{8,128}$/;

export async function GET(
  _req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await context.params;
  if (!DRIVE_ID_REGEX.test(fileId)) {
    return NextResponse.json({ error: "Ungültige Datei-ID." }, { status: 400 });
  }

  if (!isGoogleDriveConfigured()) {
    return NextResponse.json(
      { error: "Google Drive ist nicht konfiguriert." },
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

  const supabase = createClient(supabaseUrl, supabaseAnonKey);
  const { data: materialRow } = await supabase
    .from("materials")
    .select("file_name, file_type")
    .eq("storage_path", `gdrive:${fileId}`)
    .maybeSingle();

  if (!materialRow) {
    return NextResponse.json(
      { error: "Datei wurde in LernHub DE nicht gefunden." },
      { status: 404 }
    );
  }

  try {
    const { stream, contentType } = await downloadFileFromGoogleDrive(fileId);
    if (!stream) {
      return NextResponse.json(
        { error: "Datei konnte nicht gestreamt werden." },
        { status: 502 }
      );
    }

    const safeFileName = (materialRow.file_name || "lernzettel").replace(/"/g, "");
    const resolvedType =
      materialRow.file_type === "pdf"
        ? "application/pdf"
        : materialRow.file_type === "md"
          ? "text/markdown; charset=utf-8"
          : contentType;

    return new NextResponse(stream, {
      status: 200,
      headers: {
        "Content-Type": resolvedType,
        "Content-Disposition": `inline; filename="${safeFileName}"`,
        "Cache-Control": "public, max-age=3600",
      },
    });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Datei konnte nicht geladen werden.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  context: { params: Promise<{ fileId: string }> }
) {
  const { fileId } = await context.params;
  if (!DRIVE_ID_REGEX.test(fileId)) {
    return NextResponse.json({ error: "Ungültige Datei-ID." }, { status: 400 });
  }

  if (!isGoogleDriveConfigured()) {
    return NextResponse.json(
      { error: "Google Drive ist nicht konfiguriert." },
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

  const [{ data: materialRow }, { data: profileRow }] = await Promise.all([
    supabase
      .from("materials")
      .select("id, author_id")
      .eq("storage_path", `gdrive:${fileId}`)
      .maybeSingle(),
    supabase.from("profiles").select("role").eq("id", user.id).maybeSingle(),
  ]);

  const isAdmin = profileRow?.role === "admin";
  if (materialRow && materialRow.author_id !== user.id && !isAdmin) {
    return NextResponse.json(
      { error: "Keine Berechtigung zum Löschen dieser Datei." },
      { status: 403 }
    );
  }

  try {
    await deleteFileFromGoogleDrive(fileId);
    return NextResponse.json({ deleted: true });
  } catch (err) {
    const msg =
      err instanceof Error ? err.message : "Google Drive Datei konnte nicht gelöscht werden.";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}
