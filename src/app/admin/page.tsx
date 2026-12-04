"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { REPORT_REASONS } from "@/lib/constants";
import {
  cn,
  formatBytes,
  formatNumberDE,
  formatRelativeDate,
} from "@/lib/utils";
import {
  Shield,
  ShieldAlert,
  FileText,
  MessageSquare,
  Flag,
  Trash2,
  CheckCircle2,
  Search,
  ExternalLink,
  Download,
  LogIn,
} from "lucide-react";

export default function AdminPage() {
  const {
    isHydrated,
    user,
    materials,
    comments,
    reports,
    openAuthModal,
    deleteMaterial,
    deleteComment,
    resolveReport,
    deleteReport,
  } = useApp();

  const [tab, setTab] = useState<"reports" | "materials" | "comments">("reports");
  const [searchQuery, setSearchQuery] = useState("");
  const [confirmMaterialId, setConfirmMaterialId] = useState<string | null>(null);

  const openReportsCount = useMemo(
    () => reports.filter((r) => r.status !== "resolved").length,
    [reports]
  );

  const totalDownloads = useMemo(
    () => materials.reduce((sum, m) => sum + m.downloads, 0),
    [materials]
  );

  const filteredMaterials = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return materials;
    return materials.filter((m) =>
      `${m.title} ${m.authorName} ${m.fach} ${m.bundesland} ${m.fileName}`
        .toLowerCase()
        .includes(q)
    );
  }, [materials, searchQuery]);

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-24 w-full rounded-2xl" />
        <Skeleton className="h-72 w-full rounded-2xl" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-8">
          <Shield className="mx-auto mb-3 h-10 w-10 text-rose-400" />
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            Admin-Anmeldung erforderlich
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Melde dich mit deinem Admin-Konto an, um das Moderations-Dashboard zu öffnen.
          </p>
          <Button type="button" className="mt-5" onClick={openAuthModal}>
            <LogIn className="h-4 w-4" />
            Jetzt anmelden
          </Button>
        </div>
      </div>
    );
  }

  if (user.role !== "admin") {
    return (
      <div className="mx-auto max-w-xl px-4 py-16 text-center">
        <div className="rounded-2xl border border-rose-500/30 bg-[var(--bg-card)] p-8">
          <ShieldAlert className="mx-auto mb-3 h-10 w-10 text-rose-400" />
          <h1 className="text-xl font-bold text-[var(--text-primary)]">
            Kein Administrator-Zugriff
          </h1>
          <p className="mt-2 text-sm text-[var(--text-muted)]">
            Dein Konto ({user.email}) besitzt aktuell die Standard-Rolle{" "}
            <code className="rounded bg-[var(--bg-muted)] px-1.5 py-0.5 text-xs">
              student
            </code>
            . Admin-Rechte werden direkt in der Supabase-Datenbank vergeben.
          </p>
          <div className="mt-5">
            <Link href="/explore">
              <Button variant="outline">Zurück zum Katalog</Button>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 rounded-2xl border border-rose-500/25 bg-[var(--bg-card)] p-5 sm:flex-row sm:items-center sm:p-6">
        <div className="flex items-center gap-3.5">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-rose-500/15 text-rose-400">
            <Shield className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-[var(--text-primary)] sm:text-2xl">
              Admin-Moderation
            </h1>
            <p className="text-xs text-[var(--text-muted)] sm:text-sm">
              Angemeldet als <strong>{user.name}</strong> ({user.email}) • Volle Lösch- und Prüfungsrechte
            </p>
          </div>
        </div>
        <Link href="/explore">
          <Button variant="outline" size="sm">
            Zum Katalog
          </Button>
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Lernzettel gesamt</span>
            <FileText className="h-4 w-4 text-[var(--accent)]" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {formatNumberDE(materials.length)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Offene Meldungen</span>
            <Flag className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-400">
            {formatNumberDE(openReportsCount)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Kommentare</span>
            <MessageSquare className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {formatNumberDE(comments.length)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Downloads gesamt</span>
            <Download className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {formatNumberDE(totalDownloads)}
          </p>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[var(--border-subtle)] pb-3">
        <button
          type="button"
          onClick={() => setTab("reports")}
          className={cn(
            "rounded-lg px-3.5 py-2 text-sm font-medium transition cursor-pointer",
            tab === "reports"
              ? "bg-rose-600 text-white"
              : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Meldungen ({reports.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("materials")}
          className={cn(
            "rounded-lg px-3.5 py-2 text-sm font-medium transition cursor-pointer",
            tab === "materials"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Alle Dateien ({materials.length})
        </button>
        <button
          type="button"
          onClick={() => setTab("comments")}
          className={cn(
            "rounded-lg px-3.5 py-2 text-sm font-medium transition cursor-pointer",
            tab === "comments"
              ? "bg-[var(--accent)] text-[var(--accent-foreground)]"
              : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
          )}
        >
          Kommentare ({comments.length})
        </button>
      </div>

      {/* Reports Tab */}
      {tab === "reports" && (
        <div className="space-y-3">
          {reports.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 p-10 text-center">
              <CheckCircle2 className="mx-auto mb-2 h-8 w-8 text-emerald-400" />
              <p className="text-sm font-semibold text-[var(--text-primary)]">
                Keine Meldungen vorhanden
              </p>
              <p className="mt-1 text-xs text-[var(--text-muted)]">
                Aktuell gibt es keine gemeldeten Lernzettel zu prüfen.
              </p>
            </div>
          ) : (
            reports.map((report) => {
              const targetMaterial = materials.find((m) => m.id === report.materialId);
              const reasonLabel =
                REPORT_REASONS.find((r) => r.value === report.reason)?.label ??
                report.reason;
              const isResolved = report.status === "resolved";

              return (
                <div
                  key={report.id}
                  className={cn(
                    "flex flex-col justify-between gap-4 rounded-xl border p-4 sm:flex-row sm:items-center",
                    isResolved
                      ? "border-[var(--border-subtle)] bg-[var(--bg-card)]/60 opacity-75"
                      : "border-rose-500/35 bg-[var(--bg-card)]"
                  )}
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={cn(
                          "rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase",
                          isResolved
                            ? "bg-emerald-500/15 text-emerald-400"
                            : "bg-rose-500/15 text-rose-400"
                        )}
                      >
                        {isResolved ? "Erledigt" : "Offen"}
                      </span>
                      <span className="text-xs font-semibold text-[var(--text-primary)]">
                        {reasonLabel}
                      </span>
                      <span className="text-xs text-[var(--text-muted)]">
                        • {formatRelativeDate(report.createdAt)}
                      </span>
                    </div>

                    <p className="text-sm font-medium text-[var(--text-primary)]">
                      {targetMaterial ? (
                        <Link
                          href={`/material/${targetMaterial.id}`}
                          className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                        >
                          {targetMaterial.title}
                          <ExternalLink className="h-3.5 w-3.5" />
                        </Link>
                      ) : (
                        <span className="text-[var(--text-muted)]">
                          Material bereits gelöscht ({report.materialId})
                        </span>
                      )}
                    </p>

                    {report.details && (
                      <p className="text-xs text-[var(--text-secondary)]">
                        Hinweis: „{report.details}“
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap shrink-0 items-center gap-2">
                    {!isResolved && (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => resolveReport(report.id)}
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                        Erledigt
                      </Button>
                    )}
                    {targetMaterial && (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        onClick={() => deleteMaterial(targetMaterial.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Material löschen
                      </Button>
                    )}
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => deleteReport(report.id)}
                    >
                      Eintrag entfernen
                    </Button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* All Materials Tab */}
      {tab === "materials" && (
        <div className="space-y-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Nach Titel, Autor, Fach oder Dateiname suchen…"
              className="h-10 w-full rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] pl-10 pr-4 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-[var(--accent)] focus:outline-none"
            />
          </div>

          {filteredMaterials.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-muted)]">
              Keine passenden Lernzettel gefunden.
            </p>
          ) : (
            <div className="space-y-2.5">
              {filteredMaterials.map((mat) => (
                <div
                  key={mat.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0">
                    <Link
                      href={`/material/${mat.id}`}
                      className="truncate text-sm font-semibold text-[var(--text-primary)] hover:text-[var(--accent)]"
                    >
                      {mat.title}
                    </Link>
                    <p className="mt-1 text-xs text-[var(--text-muted)]">
                      {mat.authorName} • {mat.fach} • {mat.bundesland} • {mat.fileName} (
                      {formatBytes(mat.fileSizeBytes)}) • {mat.downloads} Downloads
                    </p>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {confirmMaterialId === mat.id ? (
                      <>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmMaterialId(null)}
                        >
                          Abbrechen
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={async () => {
                            await deleteMaterial(mat.id);
                            setConfirmMaterialId(null);
                          }}
                        >
                          Endgültig löschen
                        </Button>
                      </>
                    ) : (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="border-rose-500/35 text-rose-500 hover:bg-rose-500/10 dark:text-rose-400"
                        onClick={() => setConfirmMaterialId(mat.id)}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Löschen
                      </Button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Comments Tab */}
      {tab === "comments" && (
        <div className="space-y-3">
          {comments.length === 0 ? (
            <p className="py-10 text-center text-sm text-[var(--text-muted)]">
              Noch keine Kommentare vorhanden.
            </p>
          ) : (
            comments.map((comment) => {
              const mat = materials.find((m) => m.id === comment.materialId);
              return (
                <div
                  key={comment.id}
                  className="flex flex-col justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 sm:flex-row sm:items-center"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="text-xs text-[var(--text-muted)]">
                      <strong className="text-[var(--text-primary)]">
                        {comment.authorName}
                      </strong>{" "}
                      • {formatRelativeDate(comment.createdAt)}
                      {mat && (
                        <>
                          {" "}
                          zu{" "}
                          <Link
                            href={`/material/${mat.id}`}
                            className="text-[var(--accent)] hover:underline"
                          >
                            {mat.title}
                          </Link>
                        </>
                      )}
                    </p>
                    <p className="text-sm text-[var(--text-secondary)]">
                      {comment.content}
                    </p>
                  </div>

                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => deleteComment(comment.id)}
                    className="shrink-0 border-rose-500/35 text-rose-500 hover:bg-rose-500/10 dark:text-rose-400"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Entfernen
                  </Button>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
