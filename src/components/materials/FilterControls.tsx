"use client";

import React from "react";
import {
  BUNDESLAENDER,
  DEFAULT_FILTERS,
  FAECHER,
  KLASSENSTUFEN,
  KURSNIVEAUS,
  SCHULFORMEN,
  SORT_OPTIONS,
} from "@/lib/constants";
import { countActiveFilters } from "@/lib/filters";
import {
  Bundesland,
  Fach,
  Klassenstufe,
  Kursniveau,
  MaterialFilters,
  Schulform,
  SortOption,
} from "@/types";
import { SlidersHorizontal, RotateCcw, X, ArrowUpDown } from "lucide-react";

interface FilterSidebarProps {
  filters: MaterialFilters;
  onChange: (next: MaterialFilters) => void;
  totalCount: number;
}

export function FilterSidebar({
  filters,
  onChange,
  totalCount,
}: FilterSidebarProps) {
  const activeCount = countActiveFilters(filters);

  const updateField = <K extends keyof MaterialFilters>(
    key: K,
    value: MaterialFilters[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <aside className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:p-5">
      <div className="mb-4 flex items-center justify-between gap-2 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="h-4 w-4 text-violet-400" />
          <h2 className="text-sm font-semibold text-[var(--text-primary)]">
            Filter
          </h2>
          {activeCount > 0 && (
            <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[11px] font-semibold text-violet-400">
              {activeCount}
            </span>
          )}
        </div>
        {(activeCount > 0 || filters.query) && (
          <button
            type="button"
            onClick={() => onChange(DEFAULT_FILTERS)}
            className="inline-flex items-center gap-1 text-xs font-medium text-[var(--text-muted)] transition hover:text-violet-400 cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Zurücksetzen
          </button>
        )}
      </div>

      <div className="space-y-4">
        {/* Sortierung */}
        <div>
          <label className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)]">
            <ArrowUpDown className="h-3.5 w-3.5 text-violet-400" />
            Sortierung
          </label>
          <select
            value={filters.sort}
            onChange={(e) => updateField("sort", e.target.value as SortOption)}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        {/* Fach */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Fach
          </label>
          <select
            value={filters.fach}
            onChange={(e) => updateField("fach", e.target.value as Fach | "Alle")}
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
          >
            <option value="Alle">Alle Fächer</option>
            {FAECHER.map((fach) => (
              <option key={fach} value={fach}>
                {fach}
              </option>
            ))}
          </select>
        </div>

        {/* Bundesland */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Bundesland
          </label>
          <select
            value={filters.bundesland}
            onChange={(e) =>
              updateField("bundesland", e.target.value as Bundesland | "Alle")
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
          >
            <option value="Alle">Alle Bundesländer</option>
            {BUNDESLAENDER.map((bl) => (
              <option key={bl} value={bl}>
                {bl}
              </option>
            ))}
          </select>
        </div>

        {/* Schulform */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Schulform
          </label>
          <select
            value={filters.schulform}
            onChange={(e) =>
              updateField("schulform", e.target.value as Schulform | "Alle")
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
          >
            <option value="Alle">Alle Schulformen</option>
            {SCHULFORMEN.map((sf) => (
              <option key={sf} value={sf}>
                {sf}
              </option>
            ))}
          </select>
        </div>

        {/* Klassenstufe */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Klassenstufe
          </label>
          <select
            value={filters.klassenstufe}
            onChange={(e) =>
              updateField("klassenstufe", e.target.value as Klassenstufe | "Alle")
            }
            className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
          >
            <option value="Alle">Alle Klassenstufen</option>
            {KLASSENSTUFEN.map((ks) => (
              <option key={ks} value={ks}>
                {ks}
              </option>
            ))}
          </select>
        </div>

        {/* Niveau */}
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Kursniveau
          </label>
          <div className="flex flex-wrap gap-1.5">
            {(["Alle", ...KURSNIVEAUS] as const).map((niv) => {
              const active = filters.niveau === niv;
              return (
                <button
                  key={niv}
                  type="button"
                  onClick={() => updateField("niveau", niv)}
                  className={`rounded-lg border px-2.5 py-1.5 text-xs font-medium transition cursor-pointer ${
                    active
                      ? "border-violet-500/60 bg-violet-500/15 text-violet-700 dark:text-violet-300"
                      : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-muted)] hover:border-[var(--border-strong)] hover:text-[var(--text-primary)]"
                  }`}
                >
                  {niv === "Leistungsfach / LK"
                    ? "LK"
                    : niv === "Basisfach / GK"
                      ? "GK"
                      : niv}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <div className="mt-5 border-t border-[var(--border-subtle)] pt-3 text-xs text-[var(--text-muted)]">
        {totalCount} {totalCount === 1 ? "Ergebnis" : "Ergebnisse"} angezeigt
      </div>
    </aside>
  );
}

export function CompactFilterBar({
  filters,
  onChange,
}: {
  filters: MaterialFilters;
  onChange: (next: MaterialFilters) => void;
}) {
  const activeCount = countActiveFilters(filters);

  const updateField = <K extends keyof MaterialFilters>(
    key: K,
    value: MaterialFilters[K]
  ) => {
    onChange({ ...filters, [key]: value });
  };

  return (
    <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/90 p-3 backdrop-blur-md sm:p-4">
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3 lg:grid-cols-6">
        <select
          aria-label="Bundesland filtern"
          value={filters.bundesland}
          onChange={(e) =>
            updateField("bundesland", e.target.value as Bundesland | "Alle")
          }
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none sm:text-sm"
        >
          <option value="Alle">Bundesland: Alle</option>
          {BUNDESLAENDER.map((bl) => (
            <option key={bl} value={bl}>
              {bl}
            </option>
          ))}
        </select>

        <select
          aria-label="Schulform filtern"
          value={filters.schulform}
          onChange={(e) =>
            updateField("schulform", e.target.value as Schulform | "Alle")
          }
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none sm:text-sm"
        >
          <option value="Alle">Schulform: Alle</option>
          {SCHULFORMEN.map((sf) => (
            <option key={sf} value={sf}>
              {sf}
            </option>
          ))}
        </select>

        <select
          aria-label="Klassenstufe filtern"
          value={filters.klassenstufe}
          onChange={(e) =>
            updateField("klassenstufe", e.target.value as Klassenstufe | "Alle")
          }
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none sm:text-sm"
        >
          <option value="Alle">Klasse: Alle</option>
          {KLASSENSTUFEN.map((ks) => (
            <option key={ks} value={ks}>
              {ks}
            </option>
          ))}
        </select>

        <select
          aria-label="Fach filtern"
          value={filters.fach}
          onChange={(e) => updateField("fach", e.target.value as Fach | "Alle")}
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none sm:text-sm"
        >
          <option value="Alle">Fach: Alle</option>
          {FAECHER.map((f) => (
            <option key={f} value={f}>
              {f}
            </option>
          ))}
        </select>

        <select
          aria-label="Niveau filtern"
          value={filters.niveau}
          onChange={(e) =>
            updateField("niveau", e.target.value as Kursniveau | "Alle")
          }
          className="rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none sm:text-sm"
        >
          <option value="Alle">Niveau: Alle</option>
          {KURSNIVEAUS.map((n) => (
            <option key={n} value={n}>
              {n}
            </option>
          ))}
        </select>

        <select
          aria-label="Sortierung wählen"
          value={filters.sort}
          onChange={(e) => updateField("sort", e.target.value as SortOption)}
          className="rounded-lg border border-violet-500/35 bg-[var(--bg-base)] px-2.5 py-2 text-xs font-medium text-[var(--text-primary)] focus:border-violet-500 focus:outline-none sm:text-sm"
        >
          {SORT_OPTIONS.map((opt) => (
            <option key={opt.value} value={opt.value}>
              Sort: {opt.label}
            </option>
          ))}
        </select>
      </div>

      {activeCount > 0 && (
        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[var(--border-subtle)] pt-2.5">
          <span className="text-[11px] font-medium text-[var(--text-muted)]">
            Aktive Filter:
          </span>
          {(
            [
              ["bundesland", filters.bundesland],
              ["schulform", filters.schulform],
              ["klassenstufe", filters.klassenstufe],
              ["fach", filters.fach],
              ["niveau", filters.niveau],
            ] as const
          ).map(([key, val]) =>
            val !== "Alle" ? (
              <button
                key={key}
                type="button"
                onClick={() => updateField(key, "Alle")}
                className="inline-flex items-center gap-1 rounded-full border border-violet-500/30 bg-violet-500/15 px-2.5 py-0.5 text-xs font-medium text-violet-700 transition hover:bg-violet-500/25 dark:text-violet-300 cursor-pointer"
              >
                {val}
                <X className="h-3 w-3" />
              </button>
            ) : null
          )}
          <button
            type="button"
            onClick={() => onChange({ ...DEFAULT_FILTERS, query: filters.query })}
            className="ml-auto inline-flex items-center gap-1 text-xs text-[var(--text-muted)] transition hover:text-[var(--text-primary)] cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Alle zurücksetzen
          </button>
        </div>
      )}
    </div>
  );
}
