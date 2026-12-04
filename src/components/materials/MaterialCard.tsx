"use client";

import React from "react";
import Link from "next/link";
import { useApp } from "@/components/providers/AppProvider";
import { FACH_BADGE_COLORS, FILE_TYPE_META } from "@/lib/constants";
import { getStudyPosterSvgMarkup } from "@/lib/file-generators";
import { cn, formatNumberDE, formatRelativeDate } from "@/lib/utils";
import { StudyMaterial } from "@/types";
import {
  ArrowBigUp,
  Bookmark,
  Download,
  FileText,
  FileCode2,
  Image as ImageIcon,
  Layers,
  MapPin,
  GraduationCap,
} from "lucide-react";

interface MaterialCardProps {
  material: StudyMaterial;
}

function CardThumbnailPreview({ material }: { material: StudyMaterial }) {
  if (material.fileType === "png" || material.fileType === "jpg") {
    const svgSrc =
      material.storageUrl ||
      material.imageDataUrl ||
      `data:image/svg+xml;utf8,${encodeURIComponent(
        getStudyPosterSvgMarkup(
          material.imageSvgPreset ?? "custom",
          material.title,
          material.fach
        )
      )}`;

    return (
      <div className="relative mb-3.5 h-28 w-full overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[#0f1117]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={svgSrc}
          alt={`Vorschau von ${material.title}`}
          className="h-full w-full object-cover object-top transition duration-300 group-hover:scale-[1.03]"
        />
        <span className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-md bg-black/70 px-2 py-0.5 text-[10px] font-medium text-sky-300 backdrop-blur-sm">
          <ImageIcon className="h-3 w-3" />
          Grafik-Vorschau
        </span>
      </div>
    );
  }

  if (material.fileType === "md") {
    const previewLines = (material.markdownContent ?? material.description)
      .split("\n")
      .filter((line) => line.trim().length > 0)
      .slice(0, 3);

    return (
      <div className="relative mb-3.5 flex h-28 flex-col justify-between overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)]/80 p-3">
        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-violet-700 dark:text-violet-400">
            <FileCode2 className="h-3.5 w-3.5" />
            Markdown-Notiz
          </span>
          <span className="rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-medium text-violet-700 dark:text-violet-300">
            Vorschau
          </span>
        </div>
        <div className="space-y-0.5 font-mono text-[11px] leading-snug text-[var(--text-muted)]">
          {previewLines.map((line, i) => (
            <p
              key={i}
              className={cn(
                "truncate",
                line.startsWith("#") && "font-semibold text-violet-700 dark:text-violet-400"
              )}
            >
              {line}
            </p>
          ))}
        </div>
      </div>
    );
  }

  if (material.fileType === "apkg") {
    const firstCard = material.ankiCards?.[0];
    return (
      <div className="relative mb-3.5 flex h-28 flex-col justify-between overflow-hidden rounded-lg border border-amber-500/20 bg-gradient-to-br from-amber-500/10 via-[var(--bg-base)] to-[var(--bg-base)] p-3">
        <div className="flex items-center justify-between">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-amber-700 dark:text-amber-400">
            Karteikarten-Deck
          </span>
          <span className="rounded bg-amber-500/15 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300">
            {material.ankiCards?.length ?? "10+"} Karten
          </span>
        </div>
        <p className="line-clamp-2 text-xs font-medium text-[var(--text-secondary)]">
          {firstCard?.front ?? material.description}
        </p>
        <div className="flex items-center gap-1 text-[10px] text-[var(--text-muted)]">
          <Layers className="h-3 w-3 text-amber-600 dark:text-amber-400" />
          Interaktive Vorschau verfügbar
        </div>
      </div>
    );
  }

  // PDF preview card
  const firstHeading = material.pdfSections?.[0]?.heading ?? "Strukturierte Zusammenfassung";
  const firstBullet = material.pdfSections?.[0]?.bullets?.[0] ?? material.description;
  return (
    <div className="relative mb-3.5 flex h-28 flex-col justify-between overflow-hidden rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)]/80 p-3">
      <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-1.5 text-[11px] font-semibold text-rose-700 dark:text-rose-400">
          <FileText className="h-3.5 w-3.5 shrink-0" />
          <span className="truncate">{firstHeading}</span>
        </div>
        {material.pageCount && (
          <span className="shrink-0 rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] text-[var(--text-muted)]">
            {material.pageCount} Seiten
          </span>
        )}
      </div>
      <p className="line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
        {firstBullet}
      </p>
      <div className="flex items-center gap-2">
        <span className="h-1 w-12 rounded-full bg-rose-500/40" />
        <span className="h-1 w-8 rounded-full bg-[var(--border-strong)]" />
        <span className="h-1 w-16 rounded-full bg-[var(--border-subtle)]" />
      </div>
    </div>
  );
}

export function MaterialCard({ material }: MaterialCardProps) {
  const { upvotedIds, bookmarkedIds, toggleUpvote, toggleBookmark } = useApp();
  const isUpvoted = upvotedIds.includes(material.id);
  const isBookmarked = bookmarkedIds.includes(material.id);

  const fileMeta = FILE_TYPE_META[material.fileType];
  const fachColor =
    FACH_BADGE_COLORS[material.fach] ??
    "bg-violet-500/15 text-violet-400 border-violet-500/25";

  const shortNiveau =
    material.niveau === "Leistungsfach / LK"
      ? "LK"
      : material.niveau === "Basisfach / GK"
        ? "GK"
        : "Allgemein";

  return (
    <article className="group flex flex-col justify-between rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-500/40 hover:shadow-lg hover:shadow-violet-950/10 sm:p-5">
      <div>
        {/* Top badges */}
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <span
            className={cn(
              "inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-semibold",
              fachColor
            )}
          >
            {material.fach}
          </span>
          <div className="flex items-center gap-1.5">
            <span className="rounded-md border border-[var(--border-subtle)] bg-[var(--bg-muted)] px-1.5 py-0.5 text-[10px] font-medium text-[var(--text-muted)]">
              {shortNiveau}
            </span>
            <span
              className={cn(
                "rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide",
                fileMeta.badgeClass
              )}
            >
              {fileMeta.shortLabel}
            </span>
          </div>
        </div>

        {/* Clickable body -> Detail */}
        <Link href={`/material/${material.id}`} className="block focus:outline-none">
          <CardThumbnailPreview material={material} />

          <h3 className="line-clamp-2 text-[15px] font-semibold leading-snug text-[var(--text-primary)] transition group-hover:text-violet-400">
            {material.title}
          </h3>
          <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-[var(--text-muted)]">
            {material.description}
          </p>
        </Link>

        {/* Bundesland + Klassenstufe + Schulform */}
        <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-[var(--text-secondary)]">
          <span className="inline-flex items-center gap-1">
            <MapPin className="h-3 w-3 text-violet-400" />
            {material.bundesland}
          </span>
          <span className="inline-flex items-center gap-1">
            <GraduationCap className="h-3 w-3 text-indigo-400" />
            {material.klassenstufe} • {material.schulform}
          </span>
        </div>

        {/* Tags */}
        {material.tags.length > 0 && (
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {material.tags.slice(0, 3).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[10px] font-medium text-[var(--text-muted)]"
              >
                {tag.startsWith("#") ? tag : `#${tag}`}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Footer: Author & Stats/Actions */}
      <div className="mt-4 flex items-center justify-between gap-2 border-t border-[var(--border-subtle)] pt-3">
        <div className="flex min-w-0 flex-1 items-center gap-2">
          <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-violet-600/20 text-[10px] font-bold text-violet-700 dark:text-violet-400">
            {material.authorInitials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-xs font-medium text-[var(--text-secondary)]">
              {material.authorName}
            </p>
            <p className="text-[10px] text-[var(--text-muted)]">
              {formatRelativeDate(material.createdAt)}
            </p>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleUpvote(material.id);
            }}
            aria-label="Hilfreich / Upvote"
            aria-pressed={isUpvoted}
            className={cn(
              "inline-flex items-center gap-0.5 rounded-lg border px-1.5 py-1 text-xs font-medium transition cursor-pointer",
              isUpvoted
                ? "border-violet-500/50 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-violet-500/40 hover:text-[var(--text-primary)]"
            )}
          >
            <ArrowBigUp
              className={cn("h-3.5 w-3.5", isUpvoted && "fill-violet-400 text-violet-400")}
            />
            {formatNumberDE(material.upvotes)}
          </button>

          <Link
            href={`/material/${material.id}`}
            className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-1 text-xs text-[var(--text-muted)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            title="Downloads"
          >
            <Download className="h-3 w-3" />
            {formatNumberDE(material.downloads)}
          </Link>

          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              toggleBookmark(material.id);
            }}
            aria-label={isBookmarked ? "Aus Merkliste entfernen" : "In Merkliste speichern"}
            aria-pressed={isBookmarked}
            className={cn(
              "inline-flex h-7 w-7 items-center justify-center rounded-lg border transition cursor-pointer",
              isBookmarked
                ? "border-amber-500/40 bg-amber-500/15 text-amber-400"
                : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
            )}
          >
            <Bookmark
              className={cn("h-3.5 w-3.5", isBookmarked && "fill-amber-400")}
            />
          </button>
        </div>
      </div>
    </article>
  );
}
