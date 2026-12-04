import Link from "next/link";
import { BookOpenCheck, ShieldCheck } from "lucide-react";
import { PLATFORM_NAME } from "@/lib/constants";

export function Footer() {
  return (
    <footer className="mt-auto border-t border-[var(--border-subtle)] bg-[var(--bg-elevated)]/60">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-600/15 text-violet-400">
              <BookOpenCheck className="h-4 w-4" />
            </span>
            <span className="text-sm font-bold text-[var(--text-primary)]">
              {PLATFORM_NAME}
            </span>
            <span className="rounded-full border border-[var(--border-subtle)] px-2 py-0.5 text-[11px] text-[var(--text-muted)]">
              100 % kostenlos
            </span>
          </div>
          <p className="max-w-md text-xs text-[var(--text-muted)]">
            Von Schülerinnen und Schülern für ganz Deutschland. Lade ausschließlich
            selbst erstellte Lernzettel ohne Urheberrechtsverletzungen hoch.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[var(--text-secondary)]">
          <Link href="/explore" className="transition hover:text-violet-400">
            Katalog entdecken
          </Link>
          <Link href="/upload" className="transition hover:text-violet-400">
            Lernzettel hochladen
          </Link>
          <Link href="/profile" className="transition hover:text-violet-400">
            Mein Profil
          </Link>
          <Link href="/impressum" className="transition hover:text-violet-400">
            Impressum
          </Link>
          <Link href="/datenschutz" className="transition hover:text-violet-400">
            Datenschutz
          </Link>
        </div>
      </div>
      <div className="border-t border-[var(--border-subtle)]/60 px-4 py-3 text-center text-[11px] text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5 text-emerald-400" />
          Community-moderiert • Alle 16 Bundesländer • © 2026 {PLATFORM_NAME}
        </span>
      </div>
    </footer>
  );
}
