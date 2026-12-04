"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { CompactFilterBar } from "@/components/materials/FilterControls";
import { EmptyState } from "@/components/materials/EmptyState";
import { MaterialGridSkeleton } from "@/components/ui/skeleton";
import { DEFAULT_FILTERS, FAECHER } from "@/lib/constants";
import { filterAndSortMaterials } from "@/lib/filters";
import { formatNumberDE } from "@/lib/utils";
import { MaterialFilters } from "@/types";
import {
  Search,
  Upload,
  Sparkles,
  ArrowRight,
  Compass,
  FileCheck2,
  Users,
  Download,
  X,
} from "lucide-react";

const QUICK_SEARCH_TERMS = [
  "Stochastik",
  "Der Sandmann",
  "Genetik",
  "SQL",
  "Weimarer Republik",
  "Brønsted",
];

const FEATURED_SUBJECTS = FAECHER.slice(0, 8);

export default function HomePage() {
  const { materials, isHydrated } = useApp();
  const [filters, setFilters] = useState<MaterialFilters>(DEFAULT_FILTERS);

  const filteredMaterials = useMemo(
    () => filterAndSortMaterials(materials, filters),
    [materials, filters]
  );

  const totalDownloads = useMemo(
    () => materials.reduce((acc, item) => acc + item.downloads, 0),
    [materials]
  );

  return (
    <div className="flex flex-col">
      {/* Hero Section */}
      <section className="hero-grid-bg relative border-b border-[var(--border-subtle)] px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8">
        <div className="mx-auto max-w-5xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3.5 py-1 text-xs font-medium text-violet-700 dark:text-violet-300">
            <Sparkles className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
            Kostenlos für alle 16 Bundesländer • Klasse 5 bis Abitur
          </div>

          <h1 className="mx-auto max-w-3xl text-3xl font-extrabold tracking-tight text-[var(--text-primary)] sm:text-5xl sm:leading-[1.12]">
            Lernzettel teilen.{" "}
            <span className="bg-gradient-to-r from-violet-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:via-purple-300 dark:to-indigo-400">
              Gemeinsam besser lernen.
            </span>
          </h1>

          <p className="mx-auto mt-4 max-w-2xl text-sm leading-relaxed text-[var(--text-secondary)] sm:text-base">
            Finde geprüfte Zusammenfassungen, Formelsammlungen, Sketchnotes und
            Anki-Decks passend zu deinem Bundesland, deiner Schulform und deinem
            Kursniveau – komplett kostenlos.
          </p>

          {/* Central Live Search Bar + Primary CTA */}
          <div className="mx-auto mt-8 flex max-w-3xl flex-col gap-3 sm:flex-row">
            <div className="relative flex-1">
              <Search className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="search"
                value={filters.query}
                onChange={(e) =>
                  setFilters((prev) => ({ ...prev, query: e.target.value }))
                }
                placeholder="Suche nach Themen, z. B. Stochastik, Der Sandmann, Genetik…"
                aria-label="Live-Suche nach Lernzetteln"
                className="h-12 w-full rounded-xl border border-[var(--border-strong)] bg-[var(--bg-card)] pl-11 pr-10 text-sm text-[var(--text-primary)] shadow-lg shadow-black/15 placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none focus:ring-2 focus:ring-violet-500/25 sm:text-base"
              />
              {filters.query && (
                <button
                  type="button"
                  onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
                  aria-label="Suche leeren"
                  className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-[var(--text-muted)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              )}
            </div>

            <Link href="/upload" className="shrink-0">
              <Button size="lg" className="h-12 w-full px-6 shadow-lg shadow-violet-600/25 sm:w-auto">
                <Upload className="h-4 w-4" />
                Lernzettel hochladen
              </Button>
            </Link>
          </div>

          {/* Quick Search Pills */}
          <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
            <span className="text-xs text-[var(--text-muted)]">Beliebt:</span>
            {QUICK_SEARCH_TERMS.map((term) => {
              const active = filters.query.toLowerCase() === term.toLowerCase();
              return (
                <button
                  key={term}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      query: active ? "" : term,
                    }))
                  }
                  className={`rounded-full border px-2.5 py-1 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border-violet-500/50 bg-violet-500/20 text-violet-700 dark:text-violet-300"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)]/80 text-[var(--text-secondary)] hover:border-violet-500/40 hover:text-[var(--text-primary)]"
                  }`}
                >
                  {term}
                </button>
              );
            })}
          </div>

          {/* Compact Trust & Stats Strip */}
          <div className="mx-auto mt-9 grid max-w-2xl grid-cols-3 gap-3 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/75 px-4 py-3.5 backdrop-blur-sm">
            <div className="flex flex-col items-center justify-center sm:flex-row sm:gap-2.5">
              <FileCheck2 className="mb-1 h-4 w-4 text-violet-400 sm:mb-0" />
              <div className="text-center sm:text-left">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {materials.length} Materialien
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">PDF, MD, Bild & Anki</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center border-x border-[var(--border-subtle)] px-2 sm:flex-row sm:gap-2.5">
              <Download className="mb-1 h-4 w-4 text-emerald-400 sm:mb-0" />
              <div className="text-center sm:text-left">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  {totalDownloads > 0 ? `${formatNumberDE(totalDownloads)}+` : "0"}
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">Downloads gesamt</p>
              </div>
            </div>
            <div className="flex flex-col items-center justify-center sm:flex-row sm:gap-2.5">
              <Users className="mb-1 h-4 w-4 text-sky-400 sm:mb-0" />
              <div className="text-center sm:text-left">
                <p className="text-sm font-bold text-[var(--text-primary)]">
                  16 Bundesländer
                </p>
                <p className="text-[11px] text-[var(--text-muted)]">Alle Schulformen</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Live Discover Feed */}
      <section className="mx-auto w-full max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
        {/* Subject quick strip */}
        <div className="mb-5 flex items-center justify-between gap-4">
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, fach: "Alle" }))}
              className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                filters.fach === "Alle"
                  ? "border-violet-500/50 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                  : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
              }`}
            >
              Alle Fächer
            </button>
            {FEATURED_SUBJECTS.map((fach) => {
              const active = filters.fach === fach;
              return (
                <button
                  key={fach}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      fach: active ? "Alle" : fach,
                    }))
                  }
                  className={`shrink-0 rounded-lg border px-3 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border-violet-500/50 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                      : "border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {fach}
                </button>
              );
            })}
          </div>

          <Link
            href="/explore"
            className="hidden shrink-0 items-center gap-1.5 text-xs font-semibold text-violet-600 transition hover:text-violet-500 dark:text-violet-400 dark:hover:text-violet-300 md:inline-flex"
          >
            <Compass className="h-3.5 w-3.5" />
            Zum Vollkatalog
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>

        {/* Sticky/Compact Multi-Filter Bar */}
        <div className="mb-6">
          <CompactFilterBar filters={filters} onChange={setFilters} />
        </div>

        {/* Results Header */}
        <div className="mb-4 flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-[var(--text-primary)] sm:text-xl">
              Entdecken-Feed
            </h2>
            <p className="text-xs text-[var(--text-muted)]">
              {isHydrated
                ? `${filteredMaterials.length} ${
                    filteredMaterials.length === 1 ? "Lernzettel" : "Lernzettel"
                  } gefunden`
                : "Lade Lernmaterialien…"}
            </p>
          </div>
          <Link href="/explore" className="md:hidden">
            <Button variant="ghost" size="sm">
              Alle Filter
              <ArrowRight className="h-3.5 w-3.5" />
            </Button>
          </Link>
        </div>

        {/* Grid / Loading / Empty State */}
        {!isHydrated ? (
          <MaterialGridSkeleton count={6} />
        ) : materials.length === 0 ? (
          <EmptyState
            title="Noch keine Lernzettel hochgeladen – lade den ersten hoch!"
            description="Die Plattform startet komplett leer. Teile jetzt deine erste eigene Zusammenfassung, Klausurvorbereitung oder dein Anki-Deck."
          />
        ) : filteredMaterials.length === 0 ? (
          <EmptyState onResetFilters={() => setFilters(DEFAULT_FILTERS)} />
        ) : (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
            {filteredMaterials.map((material) => (
              <MaterialCard key={material.id} material={material} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
