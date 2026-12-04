"use client";

import React, { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import JSZip from "jszip";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import {
  BUNDESLAENDER,
  FAECHER,
  FILE_TYPE_META,
  KLASSENSTUFEN,
  KURSNIVEAUS,
  MAX_UPLOAD_SIZE_BYTES,
  SCHULFORMEN,
  SUGGESTED_TAGS,
} from "@/lib/constants";
import { cn, formatBytes } from "@/lib/utils";
import {
  AnkiCardPreview,
  Bundesland,
  Fach,
  Klassenstufe,
  Kursniveau,
  MaterialFileType,
  Schulform,
} from "@/types";
import {
  UploadCloud,
  FileText,
  FileCode2,
  Image as ImageIcon,
  Layers,
  X,
  Plus,
  ShieldCheck,
  AlertCircle,
  Sparkles,
  CheckCircle2,
  LogIn,
} from "lucide-react";

function detectFileType(file: File): MaterialFileType | null {
  const lower = file.name.toLowerCase();
  if (lower.endsWith(".pdf") || file.type === "application/pdf") return "pdf";
  if (lower.endsWith(".png") || file.type === "image/png") return "png";
  if (
    lower.endsWith(".jpg") ||
    lower.endsWith(".jpeg") ||
    file.type === "image/jpeg"
  )
    return "jpg";
  if (lower.endsWith(".md") || file.type === "text/markdown") return "md";
  if (lower.endsWith(".apkg")) return "apkg";
  return null;
}

export default function UploadPage() {
  const router = useRouter();
  const { user, openAuthModal, addMaterial, showToast } = useApp();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [isDragging, setIsDragging] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [detectedType, setDetectedType] = useState<MaterialFileType | null>(null);
  const [fileError, setFileError] = useState<string>("");
  const [textPreview, setTextPreview] = useState<string | undefined>(undefined);
  const [parsedAnkiCards, setParsedAnkiCards] = useState<AnkiCardPreview[] | undefined>(
    undefined
  );

  // Structured form fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [fach, setFach] = useState<Fach>("Mathematik");
  const [bundesland, setBundesland] = useState<Bundesland>(
    user?.bundesland ?? "Bundesweit"
  );
  const [schulform, setSchulform] = useState<Schulform>(
    user?.schulform ?? "Gymnasium"
  );
  const [klassenstufe, setKlassenstufe] = useState<Klassenstufe>(
    user?.klassenstufe ?? "12. Klasse (J1 / Q1)"
  );
  const [niveau, setNiveau] = useState<Kursniveau>("Leistungsfach / LK");
  const [tagInput, setTagInput] = useState("");
  const [tags, setTags] = useState<string[]>(["#Klausur", "#Lernzettel"]);
  const [copyrightConfirmed, setCopyrightConfirmed] = useState(false);
  const [formError, setFormError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const processFile = useCallback(async (file: File) => {
    setFileError("");
    setTextPreview(undefined);
    setParsedAnkiCards(undefined);

    const fileType = detectFileType(file);
    if (!fileType) {
      setSelectedFile(null);
      setDetectedType(null);
      setFileError(
        "Nicht unterstütztes Dateiformat. Erlaubt sind PDF (.pdf), Bilder (.jpg, .png), Markdown (.md) und Anki-Decks (.apkg)."
      );
      return;
    }

    if (file.size > MAX_UPLOAD_SIZE_BYTES) {
      setSelectedFile(null);
      setDetectedType(null);
      setFileError(
        `Die Datei ist mit ${formatBytes(file.size)} zu groß. Maximal erlaubt sind 20 MB.`
      );
      return;
    }

    setSelectedFile(file);
    setDetectedType(fileType);

    if (!title.trim()) {
      const cleanName = file.name
        .replace(/\.(pdf|png|jpe?g|md|apkg)$/i, "")
        .replace(/[_-]+/g, " ")
        .trim();
      setTitle(cleanName);
    }

    if (fileType === "md") {
      try {
        const text = await file.text();
        setTextPreview(text);
      } catch {
        // fallback empty
      }
    } else if (fileType === "apkg") {
      try {
        const zip = await JSZip.loadAsync(file);
        const jsonEntry = zip.file("deck_metadata.json");
        if (jsonEntry) {
          const raw = await jsonEntry.async("string");
          const parsed = JSON.parse(raw) as { cards?: AnkiCardPreview[] };
          if (Array.isArray(parsed.cards) && parsed.cards.length > 0) {
            setParsedAnkiCards(parsed.cards);
          }
        }
      } catch {
        // valid .apkg sqlite archives don't necessarily have deck_metadata.json
      }
    }
  }, [title]);

  const handleDrop = async (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      await processFile(file);
    }
  };

  const addTag = (rawTag: string) => {
    const cleaned = rawTag.trim().replace(/^#+/, "");
    if (!cleaned) return;
    const formatted = `#${cleaned.replace(/\s+/g, "")}`;
    if (tags.includes(formatted) || tags.length >= 8) return;
    setTags((prev) => [...prev, formatted]);
    setTagInput("");
  };

  const removeTag = (tagToRemove: string) => {
    setTags((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError("");

    if (!user) {
      showToast({
        title: "Anmeldung erforderlich",
        description: "Bitte melde dich kurz an oder registriere dich, um hochzuladen.",
        variant: "info",
      });
      openAuthModal();
      return;
    }

    if (!selectedFile || !detectedType) {
      setFormError("Bitte wähle eine gültige Datei (PDF, JPG/PNG, MD oder APKG) aus.");
      return;
    }

    if (title.trim().length < 5) {
      setFormError("Bitte gib einen aussagekräftigen Titel (mind. 5 Zeichen) ein.");
      return;
    }

    if (description.trim().length < 15) {
      setFormError("Bitte beschreibe das Material kurz (mind. 15 Zeichen).");
      return;
    }

    if (!copyrightConfirmed) {
      setFormError(
        "Bitte bestätige die Urheberrechts-Erklärung, bevor du dein Material hochlädst."
      );
      return;
    }

    setIsSubmitting(true);
    try {
      const created = await addMaterial({
        material: {
          title: title.trim(),
          description: description.trim(),
          fach,
          bundesland,
          schulform,
          klassenstufe,
          niveau,
          fileType: detectedType,
          fileName: selectedFile.name,
          fileSizeBytes: selectedFile.size,
          tags: tags.length > 0 ? tags : [`#${fach}`],
          verifiedOriginal: true,
          ankiCards: parsedAnkiCards,
        },
        file: selectedFile,
        textPreview,
      });

      router.push(`/material/${created.id}`);
    } catch (err) {
      setFormError(
        err instanceof Error
          ? err.message
          : "Beim Speichern ist ein Fehler aufgetreten. Bitte versuche es erneut."
      );
      setIsSubmitting(false);
    }
  };

  const renderFileIcon = (type: MaterialFileType) => {
    switch (type) {
      case "pdf":
        return <FileText className="h-6 w-6 text-rose-400" />;
      case "md":
        return <FileCode2 className="h-6 w-6 text-violet-400" />;
      case "png":
      case "jpg":
        return <ImageIcon className="h-6 w-6 text-sky-400" />;
      case "apkg":
        return <Layers className="h-6 w-6 text-amber-400" />;
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="mb-6">
        <div className="mb-2 inline-flex items-center gap-1.5 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-700 dark:text-violet-300">
          <Sparkles className="h-3.5 w-3.5 text-violet-400" />
          +50 XP &amp; Badge „Erster Upload“ sichern
        </div>
        <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
          Material teilen
        </h1>
        <p className="mt-1 text-sm text-[var(--text-muted)]">
          Lade deinen selbst erstellten Lernzettel hoch und hilf Schülerinnen und
          Schülern in ganz Deutschland.
        </p>
      </div>

      {/* Auth Banner if signed out */}
      {!user && (
        <div className="mb-6 flex flex-col items-start justify-between gap-3 rounded-xl border border-violet-500/30 bg-violet-500/10 p-4 sm:flex-row sm:items-center">
          <div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Fast geschafft – bitte kurz anmelden
            </p>
            <p className="text-xs text-[var(--text-secondary)]">
              Melde dich per E-Mail an oder registriere dich kostenlos, damit deine Uploads deinem Profil &amp; XP-Konto zugeordnet werden.
            </p>
          </div>
          <Button type="button" size="sm" onClick={openAuthModal}>
            <LogIn className="h-3.5 w-3.5" />
            Jetzt anmelden
          </Button>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Drag-and-Drop Zone */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
          <h2 className="mb-3 text-sm font-semibold text-[var(--text-primary)]">
            1. Datei auswählen (max. 20 MB)
          </h2>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setIsDragging(true);
            }}
            onDragLeave={() => setIsDragging(false)}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                fileInputRef.current?.click();
              }
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed px-6 py-10 text-center transition",
              isDragging
                ? "border-violet-500 bg-violet-500/10"
                : "border-[var(--border-strong)] bg-[var(--bg-base)]/60 hover:border-violet-500/60 hover:bg-[var(--bg-base)]"
            )}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.png,.jpg,.jpeg,.md,.apkg"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (file) await processFile(file);
              }}
            />

            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-xl border border-violet-500/30 bg-violet-500/15 text-violet-400">
              <UploadCloud className="h-6 w-6" />
            </div>
            <p className="text-sm font-semibold text-[var(--text-primary)]">
              Datei hierher ziehen oder klicken zum Durchsuchen
            </p>
            <p className="mt-1 text-xs text-[var(--text-muted)]">
              Unterstützte Formate: <span className="font-medium text-[var(--text-secondary)]">PDF, JPG, PNG, Markdown (.md), Anki-Decks (.apkg)</span> • Max. 20 MB
            </p>
          </div>

          {fileError && (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{fileError}</span>
            </div>
          )}

          {selectedFile && detectedType && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-4 py-3">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--bg-card)]">
                  {renderFileIcon(detectedType)}
                </div>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-[var(--text-primary)]">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-[var(--text-muted)]">
                    {FILE_TYPE_META[detectedType].label} • {formatBytes(selectedFile.size)}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <button
                  type="button"
                  onClick={() => {
                    setSelectedFile(null);
                    setDetectedType(null);
                    setTextPreview(undefined);
                    if (fileInputRef.current) fileInputRef.current.value = "";
                  }}
                  aria-label="Ausgewählte Datei entfernen"
                  className="rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-card)] hover:text-rose-400 cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}
        </section>

        {/* Metadata Form */}
        <section className="space-y-5 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            2. Beschreibung &amp; Einordnung
          </h2>

          <div>
            <label
              htmlFor="material-title"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Titel des Lernzettels *
            </label>
            <input
              id="material-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="z. B. Analysis Abitur-Zusammenfassung: Kurvendiskussion & Integralrechnung"
              maxLength={120}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="material-desc"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Kurze Beschreibung *
            </label>
            <textarea
              id="material-desc"
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Welche Themen deckt der Lernzettel ab? Gibt es Beispielaufgaben, Formeln oder Tipps für die Klausur?"
              maxLength={500}
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2.5 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
            />
            <p className="mt-1 text-right text-[11px] text-[var(--text-muted)]">
              {description.length}/500 Zeichen
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="material-fach"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Fach *
              </label>
              <select
                id="material-fach"
                value={fach}
                onChange={(e) => setFach(e.target.value as Fach)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                {FAECHER.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-bundesland"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Bundesland *
              </label>
              <select
                id="material-bundesland"
                value={bundesland}
                onChange={(e) => setBundesland(e.target.value as Bundesland)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                {BUNDESLAENDER.map((bl) => (
                  <option key={bl} value={bl}>
                    {bl}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-schulform"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Schulform *
              </label>
              <select
                id="material-schulform"
                value={schulform}
                onChange={(e) => setSchulform(e.target.value as Schulform)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                {SCHULFORMEN.map((sf) => (
                  <option key={sf} value={sf}>
                    {sf}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="material-klasse"
                className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
              >
                Klassenstufe *
              </label>
              <select
                id="material-klasse"
                value={klassenstufe}
                onChange={(e) => setKlassenstufe(e.target.value as Klassenstufe)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2.5 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                {KLASSENSTUFEN.map((ks) => (
                  <option key={ks} value={ks}>
                    {ks}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Kursniveau */}
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Kursniveau *
            </label>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {KURSNIVEAUS.map((niv) => {
                const active = niveau === niv;
                return (
                  <button
                    key={niv}
                    type="button"
                    onClick={() => setNiveau(niv)}
                    className={cn(
                      "rounded-lg border px-3 py-2 text-xs font-medium transition cursor-pointer",
                      active
                        ? "border-violet-500 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                        : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    {niv}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Tags */}
          <div>
            <label
              htmlFor="material-tags"
              className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]"
            >
              Tags (optional, max. 8)
            </label>
            <div className="flex gap-2">
              <input
                id="material-tags"
                type="text"
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === ",") {
                    e.preventDefault();
                    addTag(tagInput);
                  }
                }}
                placeholder="Tag hinzufügen (z. B. #Abitur2027)…"
                className="flex-1 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3.5 py-2 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
              />
              <Button
                type="button"
                variant="secondary"
                onClick={() => addTag(tagInput)}
              >
                <Plus className="h-4 w-4" />
                Hinzufügen
              </Button>
            </div>

            {tags.length > 0 && (
              <div className="mt-2.5 flex flex-wrap gap-1.5">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 rounded-full border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-700 dark:text-violet-300"
                  >
                    {tag}
                    <button
                      type="button"
                      onClick={() => removeTag(tag)}
                      aria-label={`${tag} entfernen`}
                      className="rounded-full p-0.5 hover:bg-violet-500/30 cursor-pointer"
                    >
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
            )}

            <div className="mt-3 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] text-[var(--text-muted)]">Vorschläge:</span>
              {SUGGESTED_TAGS.filter((t) => !tags.includes(t)).map((sTag) => (
                <button
                  key={sTag}
                  type="button"
                  onClick={() => addTag(sTag)}
                  className="rounded-full border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2 py-0.5 text-[11px] text-[var(--text-muted)] transition hover:border-violet-500/40 hover:text-[var(--text-primary)] cursor-pointer"
                >
                  + {sTag}
                </button>
              ))}
            </div>
          </div>
        </section>

        {/* Copyright Checkbox & Submit */}
        <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={copyrightConfirmed}
              onChange={(e) => setCopyrightConfirmed(e.target.checked)}
              className="mt-1 h-4 w-4 rounded border-[var(--border-strong)] accent-violet-600"
            />
            <span className="text-xs leading-relaxed text-[var(--text-secondary)]">
              <strong className="inline-flex items-center gap-1 text-[var(--text-primary)]">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
                Urheberrechts-Bestätigung:
              </strong>{" "}
              Ich bestätige, dass ich dieses Lernmaterial selbst erstellt habe und keine
              Urheberrechte Dritter (z. B. gescannte Schulbuchseiten, geschützte
              Verlagsarbeitsblätter oder fremde Abbildungen ohne Lizenz) verletzt werden.
            </span>
          </label>

          {formError && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-400">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          <div className="mt-5 flex flex-col items-center justify-between gap-3 border-t border-[var(--border-subtle)] pt-5 sm:flex-row">
            <p className="text-xs text-[var(--text-muted)]">
              Nach dem Upload sofort durchsuchbar &amp; im Browser vorschaufähig.
            </p>
            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full sm:w-auto"
            >
              <UploadCloud className="h-4 w-4" />
              {isSubmitting ? "Wird hochgeladen…" : "Lernzettel veröffentlichen"}
            </Button>
          </div>
        </section>
      </form>
    </div>
  );
}
