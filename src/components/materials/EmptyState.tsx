import Link from "next/link";
import { Button } from "@/components/ui/button";
import { SearchX, Upload, RotateCcw } from "lucide-react";

interface EmptyStateProps {
  title?: string;
  description?: string;
  onResetFilters?: () => void;
}

export function EmptyState({
  title = "Keine Lernzettel für diese Filter gefunden – lade den ersten hoch!",
  description = "Passe deine Suchbegriffe oder Filter an oder teile selbst eine hilfreiche Zusammenfassung für genau dieses Thema.",
  onResetFilters,
}: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 px-6 py-16 text-center">
      <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-violet-500/25 bg-violet-500/10 text-violet-400">
        <SearchX className="h-7 w-7" />
      </div>
      <h3 className="max-w-md text-base font-semibold text-[var(--text-primary)] sm:text-lg">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm text-[var(--text-muted)]">{description}</p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        {onResetFilters && (
          <Button type="button" variant="outline" onClick={onResetFilters}>
            <RotateCcw className="h-4 w-4" />
            Filter zurücksetzen
          </Button>
        )}
        <Link href="/upload">
          <Button>
            <Upload className="h-4 w-4" />
            Lernzettel hochladen
          </Button>
        </Link>
      </div>
    </div>
  );
}
