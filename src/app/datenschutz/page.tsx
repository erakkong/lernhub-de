import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";

export default function DatenschutzPage() {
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
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 text-emerald-400">
            <ShieldCheck className="h-5 w-5" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Datenschutzerklärung
            </h1>
            <p className="text-xs text-[var(--text-muted)]">
              Platzhalter-Hinweise gemäß DSGVO (Stand: 2026)
            </p>
          </div>
        </div>

        <div className="space-y-5 text-sm leading-relaxed text-[var(--text-secondary)]">
          <section>
            <h2 className="mb-1.5 text-base font-semibold text-[var(--text-primary)]">
              1. Grundsatz der Datensparsamkeit
            </h2>
            <p>
              Der Schutz personenbezogener Daten – insbesondere von
              Schülerinnen und Schülern – hat bei LernHub DE höchste Priorität.
              Das Suchen, Ansehen und Herunterladen von Lernzetteln ist ohne
              Registrierung und ohne Tracking-Cookies möglich.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-semibold text-[var(--text-primary)]">
              2. Lokale Speicherung (Prototyp-Modus)
            </h2>
            <p>
              Im aktuellen Prototyp-Modus werden deine Profildaten, Merkliste,
              Upvotes, Kommentare und hochgeladenen Dateien ausschließlich lokal
              in deinem Browser (<code>localStorage</code> und{" "}
              <code>IndexedDB</code>) gespeichert. Es findet keine Übertragung
              an Werbenetzwerke oder Drittanbieter statt.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-semibold text-[var(--text-primary)]">
              3. Optionale Backend-Nutzung (Supabase)
            </h2>
            <p>
              Bei Anbindung an eine Produktiv-Datenbank (Supabase PostgreSQL,
              Auth &amp; Storage in EU-Rechenzentren) werden ausschließlich die
              für die Authentifizierung und Zuordnung von Lernmaterialien
              erforderlichen Daten gemäß Art. 6 Abs. 1 lit. b DSGVO verarbeitet.
            </p>
          </section>

          <section>
            <h2 className="mb-1.5 text-base font-semibold text-[var(--text-primary)]">
              4. Deine Rechte (Auskunft, Berichtigung, Löschung)
            </h2>
            <p>
              Du hast jederzeit das Recht auf Auskunft, Berichtigung und
              Löschung deiner gespeicherten Daten (Art. 15–17 DSGVO). Im
              Browser-Modus kannst du zudem jederzeit deine eigenen Uploads im
              Profil entfernen oder den Browser-Speicher leeren.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}
