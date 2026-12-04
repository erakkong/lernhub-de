"use client";

import React, { useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import JSZip from "jszip";
import { getUploadedBlob } from "@/lib/indexeddb";
import {
  generateValidPdfBlob,
  getStudyPosterSvgMarkup,
} from "@/lib/file-generators";
import { PdfCanvasViewer } from "@/components/materials/PdfCanvasViewer";
import { Button } from "@/components/ui/button";
import { AnkiCardPreview, StudyMaterial } from "@/types";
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
  const [fetchedAnkiCards, setFetchedAnkiCards] = useState<AnkiCardPreview[] | null>(
    null
  );
  const [pdfViewMode, setPdfViewMode] = useState<"canvas" | "structured">(
    material.pdfSections && material.pdfSections.length > 0
      ? "structured"
      : "canvas"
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
        if (material.fileType === "apkg" && !material.ankiCards?.length) {
          try {
            const res = await fetch(material.storageUrl);
            if (res.ok && active) {
              const buf = await res.arrayBuffer();
              const zip = await JSZip.loadAsync(buf);
              const jsonEntry = zip.file("deck_metadata.json");
              if (jsonEntry) {
                const raw = await jsonEntry.async("string");
                const parsed = JSON.parse(raw) as { cards?: AnkiCardPreview[] };
                if (Array.isArray(parsed.cards) && parsed.cards.length > 0 && active) {
                  setFetchedAnkiCards(parsed.cards);
                }
              }
            }
          } catch {
            // standard binary .apkg without deck_metadata.json
          }
          return;
        }
        if (material.fileType === "pdf") {
          if (active) setBlobUrl(material.storageUrl);
          return;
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

  // 1. PDF Preview (Canvas-rendered via PDF.js so it works on iOS Safari, Android Chrome & Desktop!)
  if (material.fileType === "pdf") {
    const hasStructured = Boolean(
      material.pdfSections && material.pdfSections.length > 0
    );

    return (
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-3 sm:px-4">
          <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
            <FileText className="h-4 w-4 shrink-0 text-rose-400" />
            <span className="truncate">{material.fileName}</span>
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {hasStructured && (
              <div className="inline-flex rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setPdfViewMode("canvas")}
                  className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                    pdfViewMode === "canvas"
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  PDF-Seiten
                </button>
                <button
                  type="button"
                  onClick={() => setPdfViewMode("structured")}
                  className={`rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                    pdfViewMode === "structured"
                      ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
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
                <span className="hidden sm:inline">Vollbild</span>
              </a>
            )}
          </div>
        </div>

        {pdfViewMode === "structured" && hasStructured ? (
          <div className="space-y-6 p-4 sm:p-8">
            <div className="border-b border-[var(--border-subtle)] pb-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-violet-600 dark:text-violet-400">
                {material.fach} • {material.bundesland} • {material.klassenstufe}
              </p>
              <h3 className="mt-1 text-lg font-bold text-[var(--text-primary)] sm:text-xl">
                {material.title}
              </h3>
            </div>
            {material.pdfSections!.map((sec, idx) => (
              <div key={idx} className="space-y-2.5">
                <h4 className="text-base font-semibold text-violet-700 dark:text-violet-300">
                  {sec.heading}
                </h4>
                <ul className="list-disc space-y-2 pl-4 text-sm leading-relaxed text-[var(--text-secondary)]">
                  {sec.bullets.map((bullet, bIdx) => (
                    <li key={bIdx}>{bullet}</li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        ) : blobUrl ? (
          <PdfCanvasViewer
            key={blobUrl}
            sourceUrl={blobUrl}
            title={material.title}
          />
        ) : (
          <div className="flex h-[320px] items-center justify-center text-sm text-[var(--text-muted)]">
            PDF-Vorschau wird vorbereitet…
          </div>
        )}
      </div>
    );
  }

  // 2. Image Preview (PNG / JPG with Mobile Touch Pan & Zoom)
  if (material.fileType === "png" || material.fileType === "jpg") {
    const src = material.storageUrl || material.imageDataUrl || blobUrl;

    return (
      <>
        <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-3 sm:px-4">
            <span className="text-xs font-semibold text-[var(--text-primary)]">
              Bild-Vorschau ({zoom}%)
            </span>
            <div className="flex items-center gap-1 sm:gap-1.5">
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
                <span className="hidden sm:inline">100%</span>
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

          <div className="max-h-[70vh] w-full overflow-auto touch-pan-x touch-pan-y bg-[#0b0d13] p-3 sm:p-6">
            {src ? (
              <div className="min-h-[240px] w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt={material.title}
                  style={
                    zoom === 100
                      ? { width: "100%", height: "auto" }
                      : { width: `${zoom}%`, maxWidth: "none", height: "auto" }
                  }
                  className="mx-auto block rounded-lg border border-[var(--border-subtle)] shadow-xl transition-all duration-150"
                />
              </div>
            ) : (
              <div className="flex h-[260px] items-center justify-center text-sm text-[var(--text-muted)]">
                Bildvorschau wird geladen…
              </div>
            )}
          </div>
        </div>

        {fullscreenImg && src && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 p-3 backdrop-blur-sm sm:p-4">
            <button
              type="button"
              onClick={() => setFullscreenImg(false)}
              className="absolute right-3 top-3 z-10 rounded-lg bg-[var(--bg-card)] p-2.5 text-[var(--text-primary)] shadow-lg hover:bg-[var(--accent)] hover:text-white cursor-pointer sm:right-4 sm:top-4"
              aria-label="Vollbild schließen"
            >
              <X className="h-5 w-5" />
            </button>
            <div className="max-h-[90vh] max-w-[96vw] overflow-auto touch-pan-x touch-pan-y">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={src}
                alt={material.title}
                className="mx-auto max-h-[88vh] max-w-full rounded-xl object-contain"
              />
            </div>
          </div>
        )}
      </>
    );
  }

  // 3. Markdown Preview (with horizontal-scrollable tables for mobile!)
  if (material.fileType === "md") {
    const content =
      uploadedMarkdown ??
      material.markdownContent ??
      `# ${material.title}\n\n${material.description}`;

    return (
      <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
        <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-3 sm:px-4">
          <span className="truncate text-xs font-semibold text-[var(--text-primary)]">
            Markdown-Vorschau
          </span>
          <div className="inline-flex shrink-0 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setMdViewMode("rendered")}
              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 font-medium transition cursor-pointer ${
                mdViewMode === "rendered"
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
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
                  ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              }`}
            >
              <Code2 className="h-3.5 w-3.5" />
              Quelltext
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-8">
          {mdViewMode === "rendered" ? (
            <div className="lernhub-prose break-words">
              <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                components={{
                  table: ({ children, ...props }) => (
                    <div className="my-4 w-full overflow-x-auto">
                      <table {...props}>{children}</table>
                    </div>
                  ),
                }}
              >
                {content}
              </ReactMarkdown>
            </div>
          ) : (
            <pre className="overflow-x-auto rounded-xl border border-[var(--border-subtle)] bg-[#0b0d12] p-3.5 font-mono text-xs leading-relaxed text-slate-300 sm:p-4">
              {content}
            </pre>
          )}
        </div>
      </div>
    );
  }

  // 4. Anki-Deck (.apkg) Interactive Flashcard Preview
  const cards = fetchedAnkiCards ?? material.ankiCards ?? [];
  const currentCard = cards[cardIndex];

  return (
    <div className="overflow-hidden rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]">
      <div className="flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-elevated)] px-3 py-3 sm:px-4">
        <div className="flex min-w-0 items-center gap-2 text-xs font-semibold text-[var(--text-primary)]">
          <Layers className="h-4 w-4 shrink-0 text-amber-400" />
          <span className="truncate">{material.fileName}</span>
        </div>
        {cards.length > 0 && (
          <span className="shrink-0 rounded-md bg-amber-500/15 px-2 py-0.5 text-xs font-medium text-amber-700 dark:text-amber-300">
            Karte {cardIndex + 1} / {cards.length}
          </span>
        )}
      </div>

      <div className="p-4 sm:p-8">
        {cards.length > 0 && currentCard ? (
          <div className="space-y-4 sm:space-y-5">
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
              className="flex min-h-[210px] cursor-pointer flex-col justify-between rounded-2xl border border-[var(--border-strong)] bg-gradient-to-br from-[var(--bg-base)] to-[var(--bg-elevated)] p-4 shadow-inner transition hover:border-violet-500/50 sm:min-h-[240px] sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-violet-700 dark:text-violet-300">
                  {flipped ? "Antwort (Rückseite)" : "Frage (Vorderseite)"}
                </span>
                {currentCard.deckTag && (
                  <span className="text-xs text-[var(--text-muted)]">
                    {currentCard.deckTag}
                  </span>
                )}
              </div>

              <p className="my-5 text-center text-sm font-medium leading-relaxed text-[var(--text-primary)] sm:my-6 sm:text-lg">
                {flipped ? currentCard.back : currentCard.front}
              </p>

              <p className="flex items-center justify-center gap-1.5 text-xs text-[var(--text-muted)]">
                <FlipHorizontal2 className="h-3.5 w-3.5 text-violet-400" />
                Tippen oder klicken zum Umdrehen
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 sm:flex sm:items-center sm:justify-between">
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
                className="col-span-2 order-first sm:order-none sm:col-span-1"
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
          <div className="rounded-xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-base)] p-6 text-center sm:p-8">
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
