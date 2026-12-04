"use client";

import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { getUploadedBlob } from "@/lib/indexeddb";
import {
  generateValidPdfBlob,
  getStudyPosterSvgMarkup,
} from "@/lib/file-generators";
import { Button } from "@/components/ui/button";
import { StudyMaterial } from "@/types";
import {
  ZoomIn,
  ZoomOut,
  RotateCcw,
  ExternalLink,
  Eye,
  Code2,
  FileText,
  ChevronLeft,
  ChevronRight,
  FlipHorizontal2,
  Layers,
  Maximize2,
  X,
} from "lucide-react";

interface MaterialPreviewerProps {
  material: StudyMaterial;
}

export function MaterialPreviewer({ material }: MaterialPreviewerProps) {
  const [blobUrl, setBlobUrl] = useState<string | null>(null);
  const [uploadedMarkdown, setUploadedMarkdown] = useState<string | null>(null);
  const [pdfViewMode, setPdfViewMode] = useState<"iframe" | "structured">(
    material.pdfSections && material.pdfSections.length > 0
      ? "structured"
      : "iframe"
  );
  const [mdViewMode, setMdViewMode] = useState<"rendered" | "raw">("rendered");
  const [zoom, setZoom] = useState<number>(100);
  const [fullscreenImg, setFullscreenImg] = useState(false);

  // Anki card preview state
  const [cardIndex, setCardIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    let active = true;
    let createdUrl: string | null = null;

    async function preparePreview() {
      if (material.storageUrl) {
        if (material.fileType === "png" || material.fileType === "jpg") {
          if (active) setBlobUrl(material.storageUrl);
          return;
        }
        if (material.fileType === "md" && !material.markdownContent) {
          try {
            const res = await fetch(material.storageUrl);
            if (res.ok && active) {
              const text = await res.text();
              setUploadedMarkdown(text);
            }
          } catch {
            // fallback
          }
          return;
        }
        if (material.fileType === "pdf") {
          try {
            const res = await fetch(material.storageUrl);
            if (res.ok && active) {
              const fetchedBlob = await res.blob();
              createdUrl = URL.createObjectURL(
                new Blob([fetchedBlob], { type: "application/pdf" })
              );
              setBlobUrl(createdUrl);
              return;
            }
          } catch {
            if (active) setBlobUrl(material.storageUrl);
            return;
          }
        }
      }

      if (material.hasUploadedBlob) {
        const stored = await getUploadedBlob(material.id);
        if (!active) return;
        if (stored?.blob) {
          createdUrl = URL.createObjectURL(stored.blob);
          setBlobUrl(createdUrl);
          if (material.fileType === "md" && stored.textPreview) {
            setUploadedMarkdown(stored.textPreview);
          }
          return;
        }
      }

      if (material.fileType === "pdf") {
        const pdfBlob = generateValidPdfBlob(material);
        createdUrl = URL.createObjectURL(pdfBlob);
        if (active) setBlobUrl(createdUrl);
      } else if (
        (material.fileType === "png" || material.fileType === "jpg") &&
        !material.imageDataUrl
      ) {
        const svg = getStudyPosterSvgMarkup(
          material.imageSvgPreset ?? "custom",
          material.title,
          material.fach
        );
        const svgUrl = `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
        if (active) setBlobUrl(svgUrl);
      }
    }

    preparePreview();

    return () => {
      active = false;
      if (createdUrl && createdUrl.startsWith("blob:")) {
        URL.revokeObjectURL(createdUrl);
      }
    };
  }, [material]);

  // 1. PDF Preview
  if (material.fileType === "pdf") {
    const hasStructured = Boolean(
      material.pdfSections && material.pdfSections.length > 0
    );

    return (
      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-t-2xl border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <FileText className="h-4 w-4 text-rose-400" />
            <span>PDF-Vorschau ({material.fileName})</span>
          </div>

          <div className="flex items-center gap-2">
            {hasStructured && (
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPdfViewMode("iframe")}
                  className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                    pdfViewMode === "iframe"
                      ? "bg-violet-600 text-white"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  PDF-Viewer
                </button>
                <button
                  type="button"
                  onClick={() => setPdfViewMode("structured")}
                  className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                    pdfViewMode === "structured"
                      ? "bg-violet-600 text-white"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  Leseansicht
                </button>
              </div>
            )}

            {blobUrl && (
              <a
                href={blobUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-1.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                Vollbild
              </a>
            )}
          </div>
        </div>

        {pdfViewMode === "structured" && hasStructured ? (
          <div className="space-y-6 p-5 sm:p-8">
            <div className="border-b border-[var(--border-subtle)] pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-400">
                {material.fach} • {material.bundesland} • {material.klassenstufe}
              </p>
              <h3 className="mt-1 text-xl font-bold text-[var(--text-primary)]">
                {material.title}
              </h3>
            </div>
            {material.pdfSections!.map((sec, idx) => (
              <div key={idx} className="space-y-2.5">
                <h4 className="text-base font-semibold text-violet-700 dark:text-violet-300">
                  {sec.heading}
                </h4>
                <ul className="space-y-2 pl-4 text-sm leading-relaxed text-[var(--text-secondary)] list-disc">
                  {sec.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : (
          <div className="relative w-full rounded-b-2xl bg-[#11131a]">
            {blobUrl ? (
              <iframe
                src={blobUrl}
                title={`PDF-Vorschau: ${material.title}`}
                className="block h-[560px] w-full max-w-full rounded-b-2xl border-0 sm:h-[650px]"
              />
            ) : (
              <div className="flex h-[420px] items-center justify-center text-sm text-[var(--text-muted)]">
                PDF wird geladen…
              </div>
            )}
          </div>
        )}
      </div>
    );
  }

  // 2. Image Preview (PNG / JPG with Zoom)
  if (material.fileType === "png" || material.fileType === "jpg") {
    const src = material.imageDataUrl || blobUrl;

    return (
      <>
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Bild-Vorschau ({zoom}%)
            </span>
            <div className="flex items-center gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setZoom((z) => Math.max(50, z - 25))}
                aria-label="Verkleinern"
              >
                <ZoomOut className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setZoom(100)}
                aria-label="Zoom zurücksetzen"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                100%
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setZoom((z) => Math.min(250, z + 25))}
                aria-label="Vergrößern"
              >
                <ZoomIn className="h-3.5 w-3.5" />
              </Button>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setFullscreenImg(true)}
                aria-label="Vollbild"
              >
                <Maximize2 className="h-3.5 w-3.5" />
              </Button>
            </div>
          </div>

          <div className="max-h-[640px] overflow-auto bg-[#0b0d13] p-4 sm:p-6">
            {src ? (
              <div className="flex min-h-[320px] items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={material.title}
                  style={{ width: `${zoom}%`, maxWidth: "none" }}
                  className="rounded-lg border border-[var(--border-subtle)] shadow-xl transition-all duration-150"
                />
              </div>
            ) : (
              <div className="flex h-[320px] items-center justify-center text-sm text-[var(--text-muted)]">
                Bildvorschau wird geladen…
              </div>
            )}
          </div>
        </div>

        {fullscreenImg && src && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm">
            <button
              type="button"
              onClick={() => setFullscreenImg(false)}
              className="absolute right-4 top-4 rounded-lg bg-[var(--bg-card)] p-2 text-white hover:bg-violet-600 cursor-pointer"
              aria-label="Vollbild schließen"
            >
              <X className="h-5 w-5" />
            </button>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={src}
              alt={material.title}
              className="max-h-[90vh] max-w-[95vw] rounded-xl object-contain"
            />
          </div>
        )}
      </>
    );
  }

  // 3. Markdown Preview
  if (material.fileType === "md") {
    const content =
      uploadedMarkdown ??
      material.markdownContent ??
      `# ${material.title}\n\n${material.description}`;

    return (
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            Markdown-Vorschau
          </span>
          <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMdViewMode("rendered")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                mdViewMode === "rendered"
                  ? "bg-violet-600 text-white"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Eye className="h-3.5 w-3.5" />
              Gerendert
            </button>
            <button
              type="button"
              onClick={() => setMdViewMode("raw")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                mdViewMode === "raw"
                  ? "bg-violet-600 text-white"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Quelltext
            </button>
          </div>
        </div>

        <div className="p-5 sm:p-8">
          {mdViewMode === "rendered" ? (
            <div className="lernhub-prose">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>{content}</ReactMarkdown>
            </div>
          ) : (
            <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[#0b0d12] p-4 font-mono text-xs leading-relaxed text-slate-300">
              {content}
            </pre>
          )}
        </div>
      </div>
    );
  }

  // 4. Anki-Deck (.apkg) Interactive Flashcard Preview
  const cards = material.ankiCards ?? [];
  const currentCard = cards[cardIndex];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-4 py-3">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <Layers className="h-4 w-4 text-amber-400" />
          <span>Anki-Deck Vorschau ({material.fileName})</span>
        </div>
        {cards.length > 0 && (
          <span className="rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
            Karte {cardIndex + 1} von {cards.length}
          </span>
        )}
      </div>

      <div className="p-5 sm:p-8">
        {cards.length > 0 && currentCard ? (
          <div className="space-y-5">
            <div
              onClick={() => setFlipped((f) => !f)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setFlipped((f) => !f);
                }
              }}
              className="flex min-h-[240px] cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[var(--bg-base)] to-[var(--bg-elevated)] p-6 shadow-inner transition hover:border-violet-500/50"
            >
              <div className="flex items-center justify-between">
                <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                  {flipped ? "Antwort (Rückseite)" : "Frage (Vorderseite)"}
                </span>
                {currentCard.deckTag && (
                  <span className="text-xs text-[var(--text-muted)]">
                    {currentCard.deckTag}
                  </span>
                )}
              </div>

              <p className="my-6 text-center text-base font-medium leading-relaxed text-[var(--text-primary)] sm:text-lg">
                {flipped ? currentCard.back : currentCard.front}
              </p>

              <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
                <FlipHorizontal2 className="h-3.5 w-3.5 text-violet-400" />
                Klicken oder Leertaste drücken zum Umdrehen
              </p>
            </div>

            <div className="flex items-center justify-between">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={cardIndex === 0}
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => Math.max(0, i - 1));
                }}
              >
                <ChevronLeft className="h-4 w-4" />
                Vorherige
              </Button>

              <Button
                type="button"
                variant="secondary"
                size="sm"
                onClick={() => setFlipped((f) => !f)}
              >
                <FlipHorizontal2 className="h-4 w-4" />
                {flipped ? "Frage zeigen" : "Lösung aufdecken"}
              </Button>

              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={cardIndex >= cards.length - 1}
                onClick={() => {
                  setFlipped(false);
                  setCardIndex((i) => Math.min(cards.length - 1, i + 1));
                }}
              >
                Nächste
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-base)] p-8 text-center">
            <Layers className="mx-auto mb-3 h-8 w-8 text-amber-400" />
            <h3 className="text-sm font-semibold text-[var(--text-primary)]">
              Anki-Paket bereit zum Download (.apkg)
            </h3>
            <p className="mt-1.5 text-xs text-[var(--text-muted)]">
              Diese selbst hochgeladene .apkg-Datei kann direkt heruntergeladen
              und in Anki (Desktop, AnkiDroid oder AnkiMobile) importiert werden.
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
