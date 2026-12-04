"use client";

import React, { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  ZoomIn,
  ZoomOut,
  FileWarning,
} from "lucide-react";

interface PdfCanvasViewerProps {
  sourceUrl: string;
  title: string;
}

export function PdfCanvasViewer({ sourceUrl, title }: PdfCanvasViewerProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [numPages, setNumPages] = useState<number>(0);
  const [pageNumber, setPageNumber] = useState<number>(1);
  const [zoom, setZoom] = useState<number>(100);
  const [canvasDims, setCanvasDims] = useState<{ w: number; h: number } | null>(
    null
  );
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMsg, setErrorMsg] = useState<string>("");
  const pdfDocRef = useRef<import("pdfjs-dist").PDFDocumentProxy | null>(null);
  const loadingTaskRef = useRef<import("pdfjs-dist").PDFDocumentLoadingTask | null>(null);
  const renderTaskRef = useRef<import("pdfjs-dist").RenderTask | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPdf() {
      try {
        const res = await fetch(sourceUrl);
        if (!res.ok) {
          throw new Error("PDF konnte nicht geladen werden.");
        }
        const buffer = await res.arrayBuffer();
        if (cancelled) return;

        const pdfjs = await import("pdfjs-dist");
        pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";

        const loadingTask = pdfjs.getDocument({ data: new Uint8Array(buffer) });
        loadingTaskRef.current = loadingTask;
        const doc = await loadingTask.promise;
        if (cancelled) {
          await loadingTask.destroy();
          return;
        }

        pdfDocRef.current = doc;
        setNumPages(doc.numPages);
        setPageNumber(1);
        setErrorMsg("");
        setIsLoading(false);
      } catch (err) {
        if (!cancelled) {
          setErrorMsg(
            err instanceof Error
              ? err.message
              : "PDF-Vorschau auf diesem Gerät nicht verfügbar."
          );
          setIsLoading(false);
        }
      }
    }

    loadPdf();

    return () => {
      cancelled = true;
      if (renderTaskRef.current) {
        renderTaskRef.current.cancel();
      }
      if (loadingTaskRef.current) {
        loadingTaskRef.current.destroy().catch(() => {});
        loadingTaskRef.current = null;
      }
      if (pdfDocRef.current) {
        pdfDocRef.current.cleanup().catch(() => {});
        pdfDocRef.current = null;
      }
    };
  }, [sourceUrl]);

  useEffect(() => {
    let cancelled = false;

    async function renderPage() {
      const doc = pdfDocRef.current;
      const canvas = canvasRef.current;
      if (!doc || !canvas || numPages === 0) return;

      try {
        if (renderTaskRef.current) {
          renderTaskRef.current.cancel();
        }

        const page = await doc.getPage(pageNumber);
        if (cancelled) return;

        const dpr = Math.min(window.devicePixelRatio || 1, 2.5);
        const baseViewport = page.getViewport({ scale: 1.35 * (zoom / 100) });
        const scaledViewport = page.getViewport({
          scale: 1.35 * (zoom / 100) * dpr,
        });

        canvas.width = Math.floor(scaledViewport.width);
        canvas.height = Math.floor(scaledViewport.height);
        setCanvasDims({
          w: Math.floor(baseViewport.width),
          h: Math.floor(baseViewport.height),
        });

        const ctx = canvas.getContext("2d");
        if (!ctx) return;

        const task = page.render({
          canvas,
          canvasContext: ctx,
          viewport: scaledViewport,
        });
        renderTaskRef.current = task;
        await task.promise;
      } catch (err) {
        const name = (err as { name?: string })?.name;
        if (name !== "RenderingCancelledException" && !cancelled) {
          setErrorMsg("Seite konnte nicht dargestellt werden.");
        }
      }
    }

    renderPage();

    return () => {
      cancelled = true;
    };
  }, [numPages, pageNumber, zoom]);

  if (errorMsg) {
    return (
      <div className="flex flex-col items-center justify-center gap-3 p-8 text-center">
        <FileWarning className="h-8 w-8 text-amber-400" />
        <p className="text-sm font-medium text-[var(--text-primary)]">{errorMsg}</p>
        <a
          href={sourceUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-foreground)] transition hover:bg-[var(--accent-hover)]"
        >
          <ExternalLink className="h-3.5 w-3.5" />
          PDF direkt im Browser öffnen
        </a>
      </div>
    );
  }

  return (
    <div className="flex flex-col">
      {/* Mobile-friendly Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/70 px-3 py-2 sm:px-4">
        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || pageNumber <= 1}
            onClick={() => setPageNumber((p) => Math.max(1, p - 1))}
            aria-label="Vorherige Seite"
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="hidden sm:inline">Zurück</span>
          </Button>
          <span className="px-1.5 text-xs font-medium text-[var(--text-secondary)]">
            {isLoading ? "Lade…" : `Seite ${pageNumber} / ${numPages}`}
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || pageNumber >= numPages}
            onClick={() => setPageNumber((p) => Math.min(numPages, p + 1))}
            aria-label="Nächste Seite"
          >
            <span className="hidden sm:inline">Weiter</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center gap-1.5">
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || zoom <= 60}
            onClick={() => setZoom((z) => Math.max(60, z - 20))}
            aria-label="Verkleinern"
          >
            <ZoomOut className="h-3.5 w-3.5" />
          </Button>
          <span className="min-w-[40px] text-center text-xs text-[var(--text-muted)]">
            {zoom}%
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isLoading || zoom >= 200}
            onClick={() => setZoom((z) => Math.min(200, z + 20))}
            aria-label="Vergrößern"
          >
            <ZoomIn className="h-3.5 w-3.5" />
          </Button>
        </div>
      </div>

      {/* Canvas Container */}
      <div className="max-h-[72vh] w-full overflow-auto touch-pan-x touch-pan-y bg-[#11131a] p-3 sm:p-5">
        {isLoading ? (
          <div className="mx-auto max-w-xl space-y-3 py-6">
            <Skeleton className="h-[420px] w-full rounded-xl" />
          </div>
        ) : (
          <div className="w-fit min-w-full">
            <canvas
              ref={canvasRef}
              aria-label={`PDF Seite ${pageNumber} von ${title}`}
              className="mx-auto block rounded-lg bg-white shadow-xl"
              style={
                zoom <= 100
                  ? {
                      width: canvasDims ? `min(100%, ${canvasDims.w}px)` : "100%",
                      height: "auto",
                      aspectRatio: canvasDims
                        ? `${canvasDims.w} / ${canvasDims.h}`
                        : undefined,
                    }
                  : {
                      width: canvasDims ? `${canvasDims.w}px` : undefined,
                      height: canvasDims ? `${canvasDims.h}px` : undefined,
                      maxWidth: "none",
                    }
              }
            />
          </div>
        )}
      </div>
    </div>
  );
}
