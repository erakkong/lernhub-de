"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { MaterialPreviewer } from "@/components/materials/MaterialPreviewer";
import {
  FACH_BADGE_COLORS,
  FILE_TYPE_META,
  REPORT_REASONS,
} from "@/lib/constants";
import {
  cn,
  formatBytes,
  formatNumberDE,
  formatRelativeDate,
} from "@/lib/utils";
import { MaterialComment, ReportReason } from "@/types";
import {
  ArrowLeft,
  ArrowBigUp,
  Bookmark,
  Download,
  Share2,
  Flag,
  ShieldCheck,
  MapPin,
  GraduationCap,
  Calendar,
  MessageSquare,
  Send,
  X,
  AlertTriangle,
  FileX2,
  Trash2,
} from "lucide-react";

const COMMENT_TYPE_LABELS: Record<
  MaterialComment["type"],
  { label: string; className: string }
> = {
  frage: {
    label: "Rückfrage",
    className: "border-sky-500/30 bg-sky-500/15 text-sky-400",
  },
  korrektur: {
    label: "Korrekturvorschlag",
    className: "border-amber-500/30 bg-amber-500/15 text-amber-400",
  },
  feedback: {
    label: "Feedback",
    className: "border-emerald-500/30 bg-emerald-500/15 text-emerald-400",
  },
};

function MaterialDetailContent() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const materialId = params?.id;

  const {
    isHydrated,
    user,
    materials,
    comments,
    upvotedIds,
    bookmarkedIds,
    toggleUpvote,
    toggleBookmark,
    downloadMaterial,
    deleteMaterial,
    addComment,
    deleteComment,
    submitReport,
    showToast,
  } = useApp();

  const [commentText, setCommentText] = useState("");
  const [commentType, setCommentType] = useState<MaterialComment["type"]>("frage");
  const [isReportOpen, setIsReportOpen] = useState(false);
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);
  const [reportReason, setReportReason] = useState<ReportReason>("copyright");
  const [reportDetails, setReportDetails] = useState("");
  const [isDownloading, setIsDownloading] = useState(false);

  const material = useMemo(
    () => materials.find((m) => m.id === materialId),
    [materials, materialId]
  );

  const materialComments = useMemo(
    () =>
      comments
        .filter((c) => c.materialId === materialId)
        .sort(
          (a, b) =>
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        ),
    [comments, materialId]
  );

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-36" />
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="space-y-4 lg:col-span-8">
            <Skeleton className="h-28 w-full rounded-2xl" />
            <Skeleton className="h-[520px] w-full rounded-2xl" />
          </div>
          <div className="space-y-4 lg:col-span-4">
            <Skeleton className="h-72 w-full rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!material) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-20 text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] text-rose-400">
          <FileX2 className="h-7 w-7" />
        </div>
        <h1 className="text-2xl font-bold text-[var(--text-primary)]">
          Lernzettel nicht gefunden
        </h1>
        <p className="mt-2 text-sm text-[var(--text-muted)]">
          Dieses Material existiert nicht mehr oder wurde entfernt.
        </p>
        <div className="mt-6 flex justify-center gap-3">
          <Link href="/explore">
            <Button>Zurück zum Katalog</Button>
          </Link>
        </div>
      </div>
    );
  }

  const isUpvoted = upvotedIds.includes(material.id);
  const isBookmarked = bookmarkedIds.includes(material.id);
  const canDeleteMaterial = Boolean(
    user && (user.id === material.authorId || user.role === "admin")
  );

  const handleConfirmDelete = async () => {
    setIsDeleting(true);
    try {
      await deleteMaterial(material.id);
      setIsDeleteOpen(false);
      router.push("/explore");
    } finally {
      setIsDeleting(false);
    }
  };
  const fileMeta = FILE_TYPE_META[material.fileType];
  const fachColor =
    FACH_BADGE_COLORS[material.fach] ??
    "bg-violet-500/15 text-violet-400 border-violet-500/25";

  const handleCopyShareLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast({
        title: "Link kopiert!",
        description: "Du kannst diesen Lernzettel jetzt direkt teilen.",
        variant: "success",
      });
    } catch {
      showToast({
        title: "Link bereit",
        description: window.location.href,
        variant: "info",
      });
    }
  };

  const handleDownload = async () => {
    setIsDownloading(true);
    try {
      await downloadMaterial(material);
    } finally {
      setIsDownloading(false);
    }
  };

  const handleCommentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (commentText.trim().length < 3) return;
    addComment({
      materialId: material.id,
      content: commentText,
      type: commentType,
    });
    setCommentText("");
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    submitReport({
      materialId: material.id,
      reason: reportReason,
      details: reportDetails,
    });
    setIsReportOpen(false);
    setReportDetails("");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-6 sm:px-6 sm:py-8 lg:px-8">
      {/* Back breadcrumb */}
      <div className="mb-5 flex items-center justify-between">
        <Link
          href="/explore"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-violet-400 sm:text-sm"
        >
          <ArrowLeft className="h-4 w-4" />
          Zurück zum Katalog
        </Link>
        {material.verifiedOriginal && (
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-400">
            <ShieldCheck className="h-3.5 w-3.5" />
            Selbst erstellt bestätigt
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left Main Column: Header + Preview + Comments */}
        <div className="min-w-0 space-y-6 lg:col-span-8">
          {/* Title Card */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <div className="mb-3 flex flex-wrap items-center gap-2">
              <span
                className={cn(
                  "inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-semibold",
                  fachColor
                )}
              >
                {material.fach}
              </span>
              <span
                className={cn(
                  "rounded-md border px-2 py-0.5 text-xs font-bold uppercase",
                  fileMeta.badgeClass
                )}
              >
                {fileMeta.shortLabel}
              </span>
              <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-0.5 text-xs text-[var(--text-secondary)]">
                {material.niveau}
              </span>
            </div>

            <h1 className="text-xl font-bold leading-snug text-[var(--text-primary)] sm:text-2xl">
              {material.title}
            </h1>
            <p className="mt-2.5 text-sm leading-relaxed text-[var(--text-secondary)]">
              {material.description}
            </p>

            {material.tags.length > 0 && (
              <div className="mt-4 flex flex-wrap gap-1.5">
                {material.tags.map((tag) => (
                  <Link
                    key={tag}
                    href={`/explore?q=${encodeURIComponent(tag.replace(/^#/, ""))}`}
                    className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-0.5 text-xs text-[var(--text-muted)] transition hover:border-violet-500/40 hover:text-violet-700 dark:hover:text-violet-300"
                  >
                    {tag.startsWith("#") ? tag : `#${tag}`}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Mobile Quick Actions Bar (so phone users don't have to scroll past preview) */}
          <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 lg:hidden">
            <Button
              type="button"
              size="md"
              onClick={handleDownload}
              disabled={isDownloading}
              className="w-full justify-center"
            >
              <Download className="h-4 w-4" />
              {isDownloading
                ? "Wird vorbereitet…"
                : `Herunterladen (${fileMeta.shortLabel} • ${formatBytes(material.fileSizeBytes)})`}
            </Button>
            <div className="mt-2.5 grid grid-cols-3 gap-2">
              <Button
                type="button"
                variant={isUpvoted ? "default" : "outline"}
                size="sm"
                onClick={() => toggleUpvote(material.id)}
              >
                <ArrowBigUp
                  className={cn("h-4 w-4", isUpvoted && "fill-current")}
                />
                {formatNumberDE(material.upvotes)}
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => toggleBookmark(material.id)}
                className={cn(
                  isBookmarked &&
                    "border-amber-500/40 bg-amber-500/15 text-amber-700 dark:text-amber-300"
                )}
              >
                <Bookmark
                  className={cn("h-4 w-4", isBookmarked && "fill-amber-400")}
                />
                Merken
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleCopyShareLink}
              >
                <Share2 className="h-3.5 w-3.5" />
                Teilen
              </Button>
            </div>
            {canDeleteMaterial && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsDeleteOpen(true)}
                className="mt-2 w-full justify-center border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 dark:text-rose-400"
              >
                <Trash2 className="h-3.5 w-3.5" />
                {user?.role === "admin" && user.id !== material.authorId
                  ? "Als Admin löschen"
                  : "Meine Datei löschen"}
              </Button>
            )}
          </div>

          {/* In-Browser Preview */}
          <MaterialPreviewer material={material} />

          {/* Comments Section */}
          <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
            <div className="mb-5 flex items-center gap-2">
              <MessageSquare className="h-5 w-5 text-violet-400" />
              <h2 className="text-lg font-bold text-[var(--text-primary)]">
                Rückfragen &amp; Korrekturen ({materialComments.length})
              </h2>
            </div>

            {/* New comment form */}
            <form
              onSubmit={handleCommentSubmit}
              className="mb-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]/70 p-4"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span className="text-xs font-medium text-[var(--text-muted)]">
                  Beitragstyp:
                </span>
                {(["frage", "korrektur", "feedback"] as const).map((typeKey) => {
                  const active = commentType === typeKey;
                  return (
                    <button
                      key={typeKey}
                      type="button"
                      onClick={() => setCommentType(typeKey)}
                      className={cn(
                        "rounded-full border px-2.5 py-0.5 text-xs font-medium transition cursor-pointer",
                        active
                          ? COMMENT_TYPE_LABELS[typeKey].className
                          : "border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                      )}
                    >
                      {COMMENT_TYPE_LABELS[typeKey].label}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={3}
                value={commentText}
                onChange={(e) => setCommentText(e.target.value)}
                placeholder="Stelle eine Rückfrage zum Stoff, schlage eine Korrektur vor oder bedanke dich…"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
              />
              <div className="mt-3 flex justify-end">
                <Button
                  type="submit"
                  size="sm"
                  disabled={commentText.trim().length < 3}
                >
                  <Send className="h-3.5 w-3.5" />
                  Kommentar absenden
                </Button>
              </div>
            </form>

            {/* Comments list */}
            {materialComments.length === 0 ? (
              <p className="py-6 text-center text-sm text-[var(--text-muted)]">
                Noch keine Kommentare vorhanden – stelle gerne die erste Frage!
              </p>
            ) : (
              <div className="space-y-4">
                {materialComments.map((comment) => {
                  const badgeInfo = COMMENT_TYPE_LABELS[comment.type];
                  return (
                    <div
                      key={comment.id}
                      className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]/50 p-4"
                    >
                      <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-violet-600/20 text-xs font-bold text-violet-400">
                            {comment.authorInitials}
                          </span>
                          <span className="text-sm font-semibold text-[var(--text-primary)]">
                            {comment.authorName}
                          </span>
                          {comment.authorBadge && (
                            <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                              {comment.authorBadge}
                            </span>
                          )}
                          <span
                            className={cn(
                              "rounded-full border px-2 py-0.5 text-[10px] font-medium",
                              badgeInfo.className
                            )}
                          >
                            {badgeInfo.label}
                          </span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-[var(--text-muted)]">
                            {formatRelativeDate(comment.createdAt)}
                          </span>
                          {user &&
                            (user.id === comment.authorId ||
                              user.role === "admin") && (
                              <button
                                type="button"
                                onClick={() => deleteComment(comment.id)}
                                title="Kommentar löschen"
                                aria-label="Kommentar löschen"
                                className="rounded-md p-1 text-[var(--text-muted)] transition hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                              >
                                <Trash2 className="h-3.5 w-3.5" />
                              </button>
                            )}
                        </div>
                      </div>
                      <p className="text-sm leading-relaxed text-[var(--text-secondary)]">
                        {comment.content}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>

        {/* Right Sidebar: Actions & Metadata */}
        <aside className="min-w-0 space-y-5 lg:col-span-4">
          <div className="sticky top-24 space-y-5">
            {/* Primary Actions Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <Button
                type="button"
                size="lg"
                onClick={handleDownload}
                disabled={isDownloading}
                className="w-full justify-center shadow-lg shadow-violet-600/20"
              >
                <Download className="h-4 w-4" />
                {isDownloading
                  ? "Wird vorbereitet…"
                  : `Kostenlos herunterladen (${fileMeta.shortLabel})`}
              </Button>

              <p className="mt-2 text-center text-xs text-[var(--text-muted)]">
                {material.fileName} • {formatBytes(material.fileSizeBytes)}
              </p>

              <div className="mt-4 grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant={isUpvoted ? "default" : "outline"}
                  onClick={() => toggleUpvote(material.id)}
                  className={cn(
                    "w-full",
                    isUpvoted &&
                      "border border-violet-500/50 bg-violet-600/15 text-violet-700 hover:bg-violet-600/25 dark:border-violet-400/50 dark:bg-violet-600/20 dark:text-violet-200 dark:hover:bg-violet-600/30"
                  )}
                >
                  <ArrowBigUp
                    className={cn("h-4 w-4", isUpvoted && "fill-violet-300")}
                  />
                  Hilfreich ({formatNumberDE(material.upvotes)})
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => toggleBookmark(material.id)}
                  className={cn(
                    "w-full",
                    isBookmarked &&
                      "border-amber-500/40 bg-amber-500/15 text-amber-700 hover:bg-amber-500/25 dark:text-amber-300"
                  )}
                >
                  <Bookmark
                    className={cn("h-4 w-4", isBookmarked && "fill-amber-400")}
                  />
                  {isBookmarked ? "Gespeichert" : "Merkliste"}
                </Button>
              </div>

              <div className="mt-2.5 grid grid-cols-2 gap-2.5">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleCopyShareLink}
                  className="border border-[var(--border-subtle)]"
                >
                  <Share2 className="h-3.5 w-3.5" />
                  Link kopieren
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsReportOpen(true)}
                  className="border border-[var(--border-subtle)] text-[var(--text-muted)] hover:text-rose-400"
                >
                  <Flag className="h-3.5 w-3.5" />
                  Melden
                </Button>
              </div>

              {canDeleteMaterial && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsDeleteOpen(true)}
                  className="mt-2.5 w-full justify-center border border-rose-500/30 text-rose-500 hover:bg-rose-500/10 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  {user?.role === "admin" && user.id !== material.authorId
                    ? "Als Admin löschen"
                    : "Meine Datei löschen"}
                </Button>
              )}
            </div>

            {/* Metadata Card */}
            <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5">
              <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Details zum Material
              </h2>

              <dl className="space-y-3 text-sm">
                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-[var(--text-muted)]">
                    <MapPin className="h-4 w-4 text-violet-400" />
                    Bundesland
                  </dt>
                  <dd className="font-medium text-[var(--text-primary)]">
                    {material.bundesland}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-[var(--text-muted)]">
                    <GraduationCap className="h-4 w-4 text-indigo-400" />
                    Schulform
                  </dt>
                  <dd className="font-medium text-[var(--text-primary)]">
                    {material.schulform}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Klassenstufe</dt>
                  <dd className="font-medium text-[var(--text-primary)]">
                    {material.klassenstufe}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="text-[var(--text-muted)]">Downloads</dt>
                  <dd className="font-semibold text-emerald-400">
                    {formatNumberDE(material.downloads)}
                  </dd>
                </div>

                <div className="flex items-center justify-between gap-2">
                  <dt className="flex items-center gap-2 text-[var(--text-muted)]">
                    <Calendar className="h-4 w-4 text-[var(--text-muted)]" />
                    Hochgeladen
                  </dt>
                  <dd className="text-[var(--text-secondary)]">
                    {formatRelativeDate(material.createdAt)}
                  </dd>
                </div>
              </dl>

              {/* Author Box */}
              <div className="mt-5 flex items-center gap-3 border-t border-[var(--border-subtle)] pt-4">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-violet-600/20 text-sm font-bold text-violet-400">
                  {material.authorInitials}
                </span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {material.authorName}
                  </p>
                  <p className="truncate text-xs text-[var(--text-muted)]">
                    {material.authorSchoolInfo}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </aside>
      </div>

      {/* Report Modal */}
      {isReportOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="report-modal-title"
            className="relative w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-2xl"
          >
            <button
              type="button"
              onClick={() => setIsReportOpen(false)}
              className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
              aria-label="Schließen"
            >
              <X className="h-4 w-4" />
            </button>

            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="report-modal-title"
                  className="text-base font-bold text-[var(--text-primary)]"
                >
                  Lernzettel melden
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Hilf mit, LernHub DE sauber und rechtssicher zu halten.
                </p>
              </div>
            </div>

            <form onSubmit={handleReportSubmit} className="space-y-3">
              <div className="space-y-2">
                {REPORT_REASONS.map((r) => (
                  <label
                    key={r.value}
                    className={cn(
                      "flex cursor-pointer items-start gap-2.5 rounded-xl border p-3 transition",
                      reportReason === r.value
                        ? "border-rose-500/50 bg-rose-500/10"
                        : "border-[var(--border-subtle)] bg-[var(--bg-base)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <input
                      type="radio"
                      name="report-reason"
                      value={r.value}
                      checked={reportReason === r.value}
                      onChange={() => setReportReason(r.value)}
                      className="mt-1 accent-rose-500"
                    />
                    <div>
                      <p className="text-xs font-semibold text-[var(--text-primary)]">
                        {r.label}
                      </p>
                      <p className="text-[11px] text-[var(--text-muted)]">
                        {r.description}
                      </p>
                    </div>
                  </label>
                ))}
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Zusätzlicher Hinweis (optional)
                </label>
                <textarea
                  rows={2}
                  value={reportDetails}
                  onChange={(e) => setReportDetails(e.target.value)}
                  placeholder="z. B. Seite 2 stammt aus einem Schulbuch…"
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-xs text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-rose-500 focus:outline-none"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsReportOpen(false)}
                >
                  Abbrechen
                </Button>
                <Button type="submit" variant="destructive" size="sm">
                  Meldung absenden
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-modal-title"
            className="relative w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-2xl"
          >
            <div className="mb-4 flex items-center gap-2.5">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-rose-500/15 text-rose-400">
                <Trash2 className="h-5 w-5" />
              </div>
              <div>
                <h3
                  id="delete-modal-title"
                  className="text-base font-bold text-[var(--text-primary)]"
                >
                  Datei endgültig löschen?
                </h3>
                <p className="text-xs text-[var(--text-muted)]">
                  Diese Aktion kann nicht rückgängig gemacht werden.
                </p>
              </div>
            </div>

            <p className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-3 text-xs text-[var(--text-secondary)]">
              <strong className="text-[var(--text-primary)]">{material.title}</strong>{" "}
              ({material.fileName}) wird dauerhaft aus der Datenbank und dem Dateispeicher entfernt.
            </p>

            <div className="mt-5 flex justify-end gap-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setIsDeleteOpen(false)}
              >
                Abbrechen
              </Button>
              <Button
                type="button"
                variant="destructive"
                size="sm"
                disabled={isDeleting}
                onClick={handleConfirmDelete}
              >
                <Trash2 className="h-3.5 w-3.5" />
                {isDeleting ? "Wird gelöscht…" : "Ja, endgültig löschen"}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default function MaterialDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-[520px] w-full rounded-2xl" />
        </div>
      }
    >
      <MaterialDetailContent />
    </Suspense>
  );
}
