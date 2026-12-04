import { getSupabaseClient } from "@/lib/supabase";
import { sanitizeFilename } from "@/lib/utils";
import {
  AnkiCardPreview,
  Bundesland,
  Fach,
  Klassenstufe,
  Kursniveau,
  MaterialComment,
  MaterialFileType,
  MaterialReport,
  ReportReason,
  Schulform,
  StudyMaterial,
  UserProfile,
} from "@/types";
import type { User as SupabaseAuthUser } from "@supabase/supabase-js";

const STORAGE_BUCKET = "lernmaterialien";

interface MaterialRow {
  id: string;
  title: string;
  description: string;
  fach: string;
  bundesland: string;
  schulform: string;
  klassenstufe: string;
  niveau: string;
  file_type: MaterialFileType;
  file_name: string;
  file_size_bytes: number;
  storage_path: string;
  tags: string[];
  author_id: string | null;
  author_name: string;
  author_initials: string;
  author_school_info: string;
  markdown_content: string | null;
  anki_cards: AnkiCardPreview[] | null;
  upvotes: number;
  downloads: number;
  verified_original: boolean;
  created_at: string;
}

interface CommentRow {
  id: string;
  material_id: string;
  author_id: string | null;
  author_name: string;
  author_initials: string;
  type: MaterialComment["type"];
  content: string;
  created_at: string;
}

interface ProfileRow {
  id: string;
  name: string;
  email: string;
  initials: string;
  role?: "student" | "admin";
  bundesland: string;
  schulform: string;
  klassenstufe: string;
  bio: string | null;
  created_at: string;
}

interface ReportRow {
  id: string;
  material_id: string;
  reporter_id: string | null;
  reason: ReportReason;
  details: string | null;
  status?: "open" | "resolved";
  created_at: string;
}

export function computeInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function mapMaterialRow(row: MaterialRow): StudyMaterial {
  const supabase = getSupabaseClient();
  let storageUrl: string | undefined;
  if (row.storage_path?.startsWith("gdrive:")) {
    const fileId = row.storage_path.slice("gdrive:".length);
    storageUrl = `/api/storage/file/${fileId}`;
  } else if (supabase && row.storage_path) {
    storageUrl = supabase.storage
      .from(STORAGE_BUCKET)
      .getPublicUrl(row.storage_path).data.publicUrl;
  }

  return {
    id: row.id,
    title: row.title,
    description: row.description,
    fach: row.fach as Fach,
    bundesland: row.bundesland as Bundesland,
    schulform: row.schulform as Schulform,
    klassenstufe: row.klassenstufe as Klassenstufe,
    niveau: row.niveau as Kursniveau,
    fileType: row.file_type,
    fileName: row.file_name,
    fileSizeBytes: Number(row.file_size_bytes),
    tags: Array.isArray(row.tags) ? row.tags : [],
    authorId: row.author_id ?? "",
    authorName: row.author_name,
    authorInitials: row.author_initials || computeInitials(row.author_name),
    authorSchoolInfo: row.author_school_info || `${row.schulform} • ${row.bundesland}`,
    upvotes: row.upvotes ?? 0,
    downloads: row.downloads ?? 0,
    createdAt: row.created_at,
    markdownContent: row.markdown_content ?? undefined,
    ankiCards: Array.isArray(row.anki_cards) ? row.anki_cards : undefined,
    storagePath: row.storage_path,
    storageUrl,
    verifiedOriginal: row.verified_original,
  };
}

function mapCommentRow(row: CommentRow): MaterialComment {
  return {
    id: row.id,
    materialId: row.material_id,
    authorId: row.author_id ?? "",
    authorName: row.author_name,
    authorInitials: row.author_initials || computeInitials(row.author_name),
    type: row.type,
    content: row.content,
    createdAt: row.created_at,
  };
}

function mapProfileRow(row: ProfileRow): UserProfile {
  return {
    id: row.id,
    name: row.name,
    email: row.email,
    initials: row.initials || computeInitials(row.name),
    role: row.role === "admin" ? "admin" : "student",
    bundesland: (row.bundesland as Bundesland) || "Bundesweit",
    schulform: (row.schulform as Schulform) || "Gymnasium",
    klassenstufe: (row.klassenstufe as Klassenstufe) || "12. Klasse (J1 / Q1)",
    authProvider: "email",
    joinedAt: row.created_at,
    bio: row.bio ?? undefined,
  };
}

export async function fetchAdminReportsFromSupabase(): Promise<MaterialReport[]> {
  const supabase = getSupabaseClient();
  if (!supabase) return [];

  const { data, error } = await supabase
    .from("material_reports")
    .select("*")
    .order("created_at", { ascending: false });

  if (error || !data) return [];

  return (data as ReportRow[]).map((row) => ({
    id: row.id,
    materialId: row.material_id,
    reason: row.reason,
    details: row.details ?? "",
    createdAt: row.created_at,
    reporterId: row.reporter_id ?? undefined,
    status: row.status === "resolved" ? "resolved" : "open",
  }));
}

export async function fetchSupabaseInitialData(): Promise<{
  materials: StudyMaterial[];
  comments: MaterialComment[];
  user: UserProfile | null;
  upvotedIds: string[];
  bookmarkedIds: string[];
  reports: MaterialReport[];
}> {
  const supabase = getSupabaseClient();
  if (!supabase) {
    return {
      materials: [],
      comments: [],
      user: null,
      upvotedIds: [],
      bookmarkedIds: [],
      reports: [],
    };
  }

  const [materialsRes, commentsRes, sessionRes] = await Promise.all([
    supabase
      .from("materials")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase
      .from("material_comments")
      .select("*")
      .order("created_at", { ascending: false }),
    supabase.auth.getSession(),
  ]);

  const materials = (materialsRes.data as MaterialRow[] | null)?.map(mapMaterialRow) ?? [];
  const comments = (commentsRes.data as CommentRow[] | null)?.map(mapCommentRow) ?? [];

  const authUser = sessionRes.data.session?.user ?? null;
  if (!authUser) {
    return {
      materials,
      comments,
      user: null,
      upvotedIds: [],
      bookmarkedIds: [],
      reports: [],
    };
  }

  const { user, upvotedIds, bookmarkedIds, reports } = await fetchUserAccountBundle(
    authUser
  );
  return { materials, comments, user, upvotedIds, bookmarkedIds, reports };
}

export async function fetchUserAccountBundle(authUser: SupabaseAuthUser): Promise<{
  user: UserProfile;
  upvotedIds: string[];
  bookmarkedIds: string[];
  reports: MaterialReport[];
}> {
  const supabase = getSupabaseClient()!;

  const [profileRes, upvotesRes, bookmarksRes] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", authUser.id).maybeSingle(),
    supabase
      .from("material_upvotes")
      .select("material_id")
      .eq("user_id", authUser.id),
    supabase
      .from("material_bookmarks")
      .select("material_id")
      .eq("user_id", authUser.id),
  ]);

  let user: UserProfile;
  if (profileRes.data) {
    user = mapProfileRow(profileRes.data as ProfileRow);
  } else {
    const meta = (authUser.user_metadata ?? {}) as Record<string, string | undefined>;
    const fallbackName =
      meta.name?.trim() || authUser.email?.split("@")[0] || "Mitglied";
    const fallbackProfile = {
      id: authUser.id,
      name: fallbackName,
      email: authUser.email ?? "",
      initials: computeInitials(fallbackName),
      role: "student" as const,
      bundesland: meta.bundesland ?? "Bundesweit",
      schulform: meta.schulform ?? "Gymnasium",
      klassenstufe: meta.klassenstufe ?? "12. Klasse (J1 / Q1)",
    };

    await supabase.from("profiles").upsert(fallbackProfile);
    user = {
      id: fallbackProfile.id,
      name: fallbackProfile.name,
      email: fallbackProfile.email,
      initials: fallbackProfile.initials,
      role: "student",
      bundesland: fallbackProfile.bundesland as Bundesland,
      schulform: fallbackProfile.schulform as Schulform,
      klassenstufe: fallbackProfile.klassenstufe as Klassenstufe,
      authProvider: "email",
      joinedAt: new Date().toISOString(),
    };
  }

  const upvotedIds =
    (upvotesRes.data as { material_id: string }[] | null)?.map((r) => r.material_id) ??
    [];
  const bookmarkedIds =
    (bookmarksRes.data as { material_id: string }[] | null)?.map((r) => r.material_id) ??
    [];

  const reports =
    user.role === "admin" ? await fetchAdminReportsFromSupabase() : [];

  return { user, upvotedIds, bookmarkedIds, reports };
}

export async function uploadMaterialToSupabase(payload: {
  material: Omit<
    StudyMaterial,
    | "id"
    | "upvotes"
    | "downloads"
    | "createdAt"
    | "authorId"
    | "authorName"
    | "authorInitials"
    | "authorSchoolInfo"
  >;
  file?: File;
  textPreview?: string;
  user: UserProfile;
}): Promise<StudyMaterial> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase nicht konfiguriert");

  const { material, file, textPreview, user } = payload;
  const safeName = sanitizeFilename(material.fileName);
  let storagePath = `${user.id}/${Date.now()}-${safeName}`;
  let usedGoogleDrive = false;

  if (file) {
    let storageProvider: "google_drive" | "supabase_storage" = "supabase_storage";
    try {
      const statusRes = await fetch("/api/storage/status", { cache: "no-store" });
      if (statusRes.ok) {
        const statusJson = (await statusRes.json()) as { provider?: string };
        if (statusJson.provider === "google_drive") {
          storageProvider = "google_drive";
        }
      }
    } catch {
      storageProvider = "supabase_storage";
    }

    if (storageProvider === "google_drive") {
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (!session?.access_token) {
        throw new Error("Bitte melde dich erneut an, um Dateien hochzuladen.");
      }

      const formData = new FormData();
      formData.append("file", file);

      const uploadRes = await fetch("/api/storage/upload", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${session.access_token}`,
        },
        body: formData,
      });

      const uploadJson = (await uploadRes.json()) as {
        storagePath?: string;
        error?: string;
      };

      if (!uploadRes.ok || !uploadJson.storagePath) {
        throw new Error(
          uploadJson.error ?? "Google Drive Upload fehlgeschlagen."
        );
      }

      storagePath = uploadJson.storagePath;
      usedGoogleDrive = true;
    } else {
      const { error: uploadError } = await supabase.storage
        .from(STORAGE_BUCKET)
        .upload(storagePath, file, {
          cacheControl: "3600",
          upsert: false,
          contentType: file.type || undefined,
        });

      if (uploadError) {
        throw new Error(`Datei-Upload fehlgeschlagen: ${uploadError.message}`);
      }
    }
  }

  const insertPayload = {
    title: material.title,
    description: material.description,
    fach: material.fach,
    bundesland: material.bundesland,
    schulform: material.schulform,
    klassenstufe: material.klassenstufe,
    niveau: material.niveau,
    file_type: material.fileType,
    file_name: material.fileName,
    file_size_bytes: material.fileSizeBytes,
    storage_path: storagePath,
    tags: material.tags,
    author_id: user.id,
    author_name: user.name,
    author_initials: user.initials,
    author_school_info: `${user.schulform} • ${user.bundesland}`,
    markdown_content:
      material.fileType === "md" && textPreview
        ? textPreview
        : material.markdownContent ?? null,
    anki_cards: material.ankiCards ?? null,
    upvotes: 0,
    downloads: 0,
    verified_original: material.verifiedOriginal,
  };

  const { data, error } = await supabase
    .from("materials")
    .insert(insertPayload)
    .select("*")
    .single();

  if (error || !data) {
    if (file) {
      if (usedGoogleDrive && storagePath.startsWith("gdrive:")) {
        const fileId = storagePath.slice("gdrive:".length);
        const {
          data: { session },
        } = await supabase.auth.getSession();
        if (session?.access_token) {
          await fetch(`/api/storage/file/${encodeURIComponent(fileId)}`, {
            method: "DELETE",
            headers: { Authorization: `Bearer ${session.access_token}` },
          }).catch(() => {});
        }
      } else {
        await supabase.storage.from(STORAGE_BUCKET).remove([storagePath]);
      }
    }
    throw new Error(error?.message ?? "Fehler beim Speichern in der Datenbank.");
  }

  return mapMaterialRow(data as MaterialRow);
}

export async function deleteMaterialFromSupabase(
  material: StudyMaterial
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  if (material.storagePath) {
    if (material.storagePath.startsWith("gdrive:")) {
      const fileId = material.storagePath.slice("gdrive:".length);
      const {
        data: { session },
      } = await supabase.auth.getSession();
      if (session?.access_token) {
        await fetch(`/api/storage/file/${encodeURIComponent(fileId)}`, {
          method: "DELETE",
          headers: { Authorization: `Bearer ${session.access_token}` },
        });
      }
    } else {
      await supabase.storage.from(STORAGE_BUCKET).remove([material.storagePath]);
    }
  }
  const { error } = await supabase.from("materials").delete().eq("id", material.id);
  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteCommentFromSupabase(commentId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("material_comments")
    .delete()
    .eq("id", commentId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function resolveReportInSupabase(reportId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("material_reports")
    .update({ status: "resolved" })
    .eq("id", reportId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function deleteReportInSupabase(reportId: string): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("material_reports")
    .delete()
    .eq("id", reportId);
  if (error) {
    throw new Error(error.message);
  }
}

export async function toggleUpvoteInSupabase(
  materialId: string
): Promise<{ upvoted: boolean; newCount: number }> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase nicht konfiguriert");

  const { data, error } = await supabase.rpc("toggle_material_upvote", {
    mat_id: materialId,
  });

  if (error) {
    throw new Error(error.message);
  }

  const row = Array.isArray(data) ? data[0] : data;
  return {
    upvoted: Boolean(row?.upvoted),
    newCount: Number(row?.new_count ?? 0),
  };
}

export async function incrementDownloadInSupabase(
  materialId: string
): Promise<number | null> {
  const supabase = getSupabaseClient();
  if (!supabase) return null;

  const { data, error } = await supabase.rpc("increment_material_downloads", {
    mat_id: materialId,
  });
  if (error) return null;
  return Number(data ?? 0);
}

export async function toggleBookmarkInSupabase(
  userId: string,
  materialId: string,
  currentlyBookmarked: boolean
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  if (currentlyBookmarked) {
    const { error } = await supabase
      .from("material_bookmarks")
      .delete()
      .eq("user_id", userId)
      .eq("material_id", materialId);
    if (error) throw new Error(error.message);
  } else {
    const { error } = await supabase
      .from("material_bookmarks")
      .insert({ user_id: userId, material_id: materialId });
    if (error) throw new Error(error.message);
  }
}

export async function createCommentInSupabase(payload: {
  materialId: string;
  content: string;
  type: MaterialComment["type"];
  user: UserProfile;
}): Promise<MaterialComment> {
  const supabase = getSupabaseClient();
  if (!supabase) throw new Error("Supabase nicht konfiguriert");

  const { data, error } = await supabase
    .from("material_comments")
    .insert({
      material_id: payload.materialId,
      author_id: payload.user.id,
      author_name: payload.user.name,
      author_initials: payload.user.initials,
      type: payload.type,
      content: payload.content.trim(),
    })
    .select("*")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Kommentar konnte nicht gespeichert werden.");
  }

  return mapCommentRow(data as CommentRow);
}

export async function createReportInSupabase(payload: {
  materialId: string;
  reason: ReportReason;
  details: string;
  reporterId?: string;
}): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase.from("material_reports").insert({
    material_id: payload.materialId,
    reporter_id: payload.reporterId ?? null,
    reason: payload.reason,
    details: payload.details.trim(),
  });
  if (error) {
    throw new Error(error.message);
  }
}

export async function updateProfileInSupabase(
  userId: string,
  updates: Partial<
    Pick<UserProfile, "name" | "bundesland" | "schulform" | "klassenstufe" | "bio">
  > & { initials?: string }
): Promise<void> {
  const supabase = getSupabaseClient();
  if (!supabase) return;

  const { error } = await supabase
    .from("profiles")
    .update(updates)
    .eq("id", userId);
  if (error) {
    if (error.message.toLowerCase().includes("unique") || error.code === "23505") {
      throw new Error("Dieser Name / Benutzername ist bereits vergeben.");
    }
    throw new Error(error.message);
  }
}

export async function checkSignupAvailabilityInSupabase(
  email: string,
  name: string
): Promise<{ emailTaken: boolean; nameTaken: boolean }> {
  const supabase = getSupabaseClient();
  if (!supabase) return { emailTaken: false, nameTaken: false };

  const { data, error } = await supabase.rpc("check_signup_availability", {
    check_email: email.trim(),
    check_name: name.trim(),
  });

  if (error || !data) {
    return { emailTaken: false, nameTaken: false };
  }

  const row = Array.isArray(data) ? data[0] : data;
  return {
    emailTaken: Boolean(row?.email_taken),
    nameTaken: Boolean(row?.name_taken),
  };
}

export async function checkUsernameAvailableInSupabase(
  name: string,
  excludeUserId: string
): Promise<boolean> {
  const supabase = getSupabaseClient();
  if (!supabase) return true;

  const { data, error } = await supabase.rpc("check_username_available", {
    check_name: name.trim(),
    exclude_user_id: excludeUserId,
  });

  if (error || data === null || data === undefined) return true;
  return Boolean(data);
}
