"use client";

import React, { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { FilterSidebar } from "@/components/materials/FilterControls";
import { EmptyState } from "@/components/materials/EmptyState";
import { MaterialGridSkeleton } from "@/components/ui/skeleton";
import {
  BUNDESLAENDER,
  DEFAULT_FILTERS,
  FAECHER,
} from "@/lib/constants";
import { countActiveFilters, filterAndSortMaterials } from "@/lib/filters";
import { Bundesland, Fach, MaterialFilters } from "@/types";
import { Search, SlidersHorizontal, Upload, X } from "lucide-react";

function ExploreInner({ initialFilters }: { initialFilters: MaterialFilters }) {
  const { materials, isHydrated } = useApp();
  const [filters, setFilters] = useState<MaterialFilters>(initialFilters);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const filteredMaterials = useMemo(
    () => filterAndSortMaterials(materials, filters),
    [materials, filters]
  );

  const activeFilterCount = countActiveFilters(filters);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 border-b border-[var(--border-subtle)] pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-[var(--text-primary)] sm:text-3xl">
            Lernmaterial-Katalog
          </h1>
          <p className="mt-1 text-sm text-[var(--text-muted)]">
            Durchsuche alle hochgeladenen Lernzettel, Klausurvorbereitungen und
            Anki-Decks nach Bundesland, Schulform, Klasse und Fach.
          </p>
        </div>
        <Link href="/upload" className="shrink-0">
          <Button>
            <Upload className="h-4 w-4" />
            Material teilen
          </Button>
        </Link>
      </div>

      {/* Search + Mobile Filter Trigger */}
      <div className="mb-6 flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
          <input
            type="search"
            value={filters.query}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, query: e.target.value }))
            }
            placeholder="Katalog durchsuchen (z. B. #Abitur2027, Stochastik, Erzähltechnik…)"
            aria-label="Katalog durchsuchen"
            className="h-11 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-10 pr-9 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
          />
          {filters.query && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
              aria-label="Suche zurücksetzen"
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-[var(--text-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <Button
          type="button"
          variant="outline"
          className="h-11 lg:hidden"
          onClick={() => setMobileFiltersOpen((prev) => !prev)}
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filter
          {activeFilterCount > 0 && (
            <span className="rounded-full bg-violet-500/20 px-1.5 py-0.5 text-[11px] font-semibold text-violet-400">
              {activeFilterCount}
            </span>
          )}
        </Button>
      </div>

      {/* Mobile Collapsible Filter Sidebar */}
      {mobileFiltersOpen && (
        <div className="mb-6 lg:hidden">
          <FilterSidebar
            filters={filters}
            onChange={setFilters}
            totalCount={filteredMaterials.length}
          />
        </div>
      )}

      {/* Main Split Layout: Sticky Sidebar + Cards */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24">
            <FilterSidebar
              filters={filters}
              onChange={setFilters}
              totalCount={filteredMaterials.length}
            />
          </div>
        </div>

        <div className="lg:col-span-9">
          {!isHydrated ? (
            <MaterialGridSkeleton count={6} />
          ) : materials.length === 0 ? (
            <EmptyState
              title="Noch keine Lernzettel hochgeladen – lade den ersten hoch!"
              description="Aktuell sind noch keine Materialien im Katalog vorhanden. Teile jetzt den ersten Lernzettel."
            />
          ) : filteredMaterials.length === 0 ? (
            <EmptyState onResetFilters={() => setFilters(DEFAULT_FILTERS)} />
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
              {filteredMaterials.map((material) => (
                <MaterialCard key={material.id} material={material} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function ExploreContent() {
  const searchParams = useSearchParams();
  const q = searchParams.get("q") ?? "";
  const fachParam = searchParams.get("fach");
  const blParam = searchParams.get("bundesland");

  const initialFilters: MaterialFilters = {
    ...DEFAULT_FILTERS,
    query: q,
    fach:
      fachParam && FAECHER.includes(fachParam as Fach)
        ? (fachParam as Fach)
        : "Alle",
    bundesland:
      blParam && BUNDESLAENDER.includes(blParam as Bundesland)
        ? (blParam as Bundesland)
        : "Alle",
  };

  return <ExploreInner key={searchParams.toString()} initialFilters={initialFilters} />;
}

export default function ExplorePage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
          <MaterialGridSkeleton count={6} />
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
