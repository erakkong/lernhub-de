import { connection, NextResponse } from "next/server";
import { isGoogleDriveConfigured } from "@/lib/google-drive";

export async function GET() {
  await connection();
  return NextResponse.json(
    {
      provider: isGoogleDriveConfigured() ? "google_drive" : "supabase_storage",
    },
    {
      headers: { "Cache-Control": "no-store" },
    }
  );
}
