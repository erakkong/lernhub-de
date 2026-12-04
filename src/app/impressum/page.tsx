import Link from "next/link";
import { ArrowLeft, Scale } from "lucide-react";

export default function ImpressumPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6 lg:px-8">
      <Link
        href="/"
        className="mb-6 inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-muted)] transition hover:text-violet-400"
      >
        <ArrowLeft className="h-4 w-4" />
        Zurück zur Startseite
      </Link>

      <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 sm:p-8">
        <div className="mb-6 flex items-center gap-3 border-b border-[var(--border-subtle)] pb-4">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-violet-500/15 text-violet-400">
            <Scale className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Impressum
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Platzhalter-Angaben gemäß § 5 DDG &amp; § 18 Abs. 2 MStV
            </p>
          </div>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="mb-1.5 text-base font-semibold text-[var(--text-primary)]">
              Anbieter &amp; Verantwortlicher (Muster-Platzhalter)
            </h2>
            <p>
              LernHub DE – Bildungsinitiative (Prototyp)
              <br />
              Musterstraße 42
              <br />
              10115 Berlin
              <br />
              Deutschland
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-semibold text-[var(--text-primary)]">
              Kontakt
            </h2>
            <p>
              E-Mail: kontakt@lernhub-de.example
              <br />
              Urheberrechts-Meldungen (Notice &amp; Takedown): abuse@lernhub-de.example
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-semibold text-[var(--text-primary)]">
              Hinweis zu Nutzerinhalten &amp; Urheberrecht
            </h2>
            <p>
              Alle auf LernHub DE bereitgestellten Lernzettel werden von
              Nutzerinnen und Nutzern eigenverantwortlich erstellt und geteilt.
              Das Hochladen geschützter Verlagsinhalte (z. B. gescannte
              Schulbuchseiten oder Lösungshefte) ist ausdrücklich untersagt.
              Über die Melde-Funktion auf jeder Materialseite können verdächtige
              Inhalte sofort gemeldet werden.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
