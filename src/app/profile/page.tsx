"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/providers/AppProvider";
import { AuthPanel } from "@/components/auth/AuthModal";
import { Button } from "@/components/ui/button";
import { MaterialCard } from "@/components/materials/MaterialCard";
import { MaterialGridSkeleton, Skeleton } from "@/components/ui/skeleton";
import { BUNDESLAENDER, KLASSENSTUFEN, SCHULFORMEN } from "@/lib/constants";
import { cn, formatNumberDE } from "@/lib/utils";
import { Bundesland, Klassenstufe, Schulform } from "@/types";
import {
  Award,
  Bookmark,
  Download,
  GraduationCap,
  Layers,
  LogOut,
  MessageSquareHeart,
  Pencil,
  Sparkles,
  Trash2,
  Upload,
  ArrowBigUp,
  Lock,
  CheckCircle2,
  MapPin,
  Shield,
} from "lucide-react";

function BadgeIcon({ iconName, className }: { iconName: string; className?: string }) {
  switch (iconName) {
    case "Upload":
      return <Upload className={className} />;
    case "GraduationCap":
      return <GraduationCap className={className} />;
    case "Download":
      return <Download className={className} />;
    case "Layers":
      return <Layers className={className} />;
    case "MessageSquareHeart":
      return <MessageSquareHeart className={className} />;
    default:
      return <Award className={className} />;
  }
}

export default function ProfilePage() {
  const {
    isHydrated,
    user,
    materials,
    bookmarkedIds,
    gamification,
    logout,
    updateProfile,
    deleteMaterial,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"uploads" | "bookmarks" | "badges">(
    "uploads"
  );
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editBundesland, setEditBundesland] = useState<Bundesland>("Bayern");
  const [editSchulform, setEditSchulform] = useState<Schulform>("Gymnasium");
  const [editKlasse, setEditKlasse] = useState<Klassenstufe>("Abitur");
  const [editBio, setEditBio] = useState("");
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const userUploads = useMemo(
    () => (user ? materials.filter((m) => m.authorId === user.id) : []),
    [materials, user]
  );

  const bookmarkedMaterials = useMemo(
    () => materials.filter((m) => bookmarkedIds.includes(m.id)),
    [materials, bookmarkedIds]
  );

  const startEditing = () => {
    if (!user) return;
    setEditName(user.name);
    setEditBundesland(user.bundesland);
    setEditSchulform(user.schulform);
    setEditKlasse(user.klassenstufe);
    setEditBio(user.bio ?? "");
    setEditing(true);
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await updateProfile({
      name: editName,
      bundesland: editBundesland,
      schulform: editSchulform,
      klassenstufe: editKlasse,
      bio: editBio,
    });
    if (ok) {
      setEditing(false);
    }
  };

  if (!isHydrated) {
    return (
      <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-44 w-full rounded-2xl" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
        <MaterialGridSkeleton count={3} />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-12 sm:px-6">
        <div className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-xl sm:p-8">
          <div className="mb-6 text-center">
            <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-500/15 text-violet-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h1 className="text-2xl font-bold text-[var(--text-primary)]">
              Dein LernHub DE Profil
            </h1>
            <p className="mt-1.5 text-sm text-[var(--text-muted)]">
              Melde dich an oder registriere dich kostenlos, um deine Merkliste,
              Uploads, XP und Badges zu verwalten.
            </p>
          </div>
          <AuthPanel />
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-6xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Profile Header + XP Card */}
      <section className="rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-5 sm:p-7">
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-start">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[var(--accent)] to-[var(--secondary)] text-xl font-bold text-[var(--accent-foreground)] shadow-lg shadow-black/20">
              {user.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="text-2xl font-bold text-[var(--text-primary)]">
                  {user.name}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full border border-violet-500/35 bg-violet-500/15 px-2.5 py-0.5 text-xs font-semibold text-violet-700 dark:text-violet-300">
                  <Sparkles className="h-3 w-3" />
                  Level {gamification.level} • {gamification.levelTitle}
                </span>
                {user.role === "admin" && (
                  <Link
                    href="/admin"
                    className="inline-flex items-center gap-1 rounded-full border border-rose-500/35 bg-rose-500/15 px-2.5 py-0.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-500/25 dark:text-rose-300"
                  >
                    <Shield className="h-3 w-3" />
                    Admin-Account
                  </Link>
                )}
              </div>

              <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[var(--text-secondary)]">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-violet-400" />
                  {user.bundesland}
                </span>
                <span className="inline-flex items-center gap-1">
                  <GraduationCap className="h-3.5 w-3.5 text-indigo-400" />
                  {user.schulform} • {user.klassenstufe}
                </span>
                <span className="text-[var(--text-muted)]">{user.email}</span>
              </div>

              {user.bio && (
                <p className="mt-2 max-w-2xl text-sm text-[var(--text-muted)]">
                  {user.bio}
                </p>
              )}
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {user.role === "admin" && (
              <Link href="/admin">
                <Button type="button" variant="outline" size="sm" className="border-rose-500/35 text-rose-500 dark:text-rose-400">
                  <Shield className="h-3.5 w-3.5" />
                  Admin-Panel
                </Button>
              </Link>
            )}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => (editing ? setEditing(false) : startEditing())}
            >
              <Pencil className="h-3.5 w-3.5" />
              {editing ? "Abbrechen" : "Profil bearbeiten"}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={logout}>
              <LogOut className="h-3.5 w-3.5" />
              Abmelden
            </Button>
          </div>
        </div>

        {/* Inline Edit Form */}
        {editing && (
          <form
            onSubmit={handleSaveProfile}
            className="mt-6 space-y-4 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-4"
          >
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Bundesland
                </label>
                <select
                  value={editBundesland}
                  onChange={(e) => setEditBundesland(e.target.value as Bundesland)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
                >
                  {BUNDESLAENDER.map((bl) => (
                    <option key={bl} value={bl}>
                      {bl}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Schulform
                </label>
                <select
                  value={editSchulform}
                  onChange={(e) => setEditSchulform(e.target.value as Schulform)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
                >
                  {SCHULFORMEN.map((sf) => (
                    <option key={sf} value={sf}>
                      {sf}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                  Klassenstufe
                </label>
                <select
                  value={editKlasse}
                  onChange={(e) => setEditKlasse(e.target.value as Klassenstufe)}
                  className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
                >
                  {KLASSENSTUFEN.map((ks) => (
                    <option key={ks} value={ks}>
                      {ks}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Kurzbio / Schwerpunkte
              </label>
              <input
                type="text"
                value={editBio}
                onChange={(e) => setEditBio(e.target.value)}
                placeholder="z. B. Leistungskurse Mathe & Bio, Abi 2027"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-3 py-2 text-sm text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              />
            </div>
            <div className="flex justify-end">
              <Button type="submit" size="sm">
                Änderungen speichern
              </Button>
            </div>
          </form>
        )}

        {/* XP Progress Bar */}
        <div className="mt-6 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]/70 p-4">
          <div className="mb-2 flex items-center justify-between text-xs">
            <span className="font-semibold text-[var(--text-primary)]">
              Community-XP: {formatNumberDE(gamification.xp)} XP
            </span>
            <span className="text-[var(--text-muted)]">
              Nächstes Level bei {formatNumberDE(gamification.nextLevelXp)} XP
            </span>
          </div>
          <div className="h-2.5 w-full overflow-hidden rounded-full bg-[var(--bg-muted)]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[var(--accent)] to-[var(--secondary)] transition-all duration-500"
              style={{ width: `${gamification.levelProgressPercent}%` }}
            />
          </div>
          <p className="mt-2 text-[11px] text-[var(--text-muted)]">
            +50 XP pro Upload • +10 XP pro erhaltenem Upvote • +2 XP pro Download • Bonus-XP für Badges
          </p>
        </div>
      </section>

      {/* Stats Grid */}
      <section className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Eigene Uploads</span>
            <Upload className="h-4 w-4 text-violet-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {formatNumberDE(gamification.uploadsCount)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Merkliste</span>
            <Bookmark className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {formatNumberDE(bookmarkedMaterials.length)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Erhaltene Upvotes</span>
            <ArrowBigUp className="h-4 w-4 text-sky-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {formatNumberDE(gamification.totalUpvotesReceived)}
          </p>
        </div>

        <div className="rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4">
          <div className="flex items-center justify-between text-xs text-[var(--text-muted)]">
            <span>Gesamte Downloads</span>
            <Download className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 text-2xl font-bold text-[var(--text-primary)]">
            {formatNumberDE(gamification.totalDownloadsReceived)}
          </p>
        </div>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border-subtle)] pb-3">
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("uploads")}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-medium transition cursor-pointer",
              activeTab === "uploads"
                ? "bg-violet-600 text-white"
                : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Meine Uploads ({userUploads.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("bookmarks")}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-medium transition cursor-pointer",
              activeTab === "bookmarks"
                ? "bg-violet-600 text-white"
                : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Merkliste ({bookmarkedMaterials.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("badges")}
            className={cn(
              "rounded-lg px-3.5 py-2 text-sm font-medium transition cursor-pointer",
              activeTab === "badges"
                ? "bg-violet-600 text-white"
                : "bg-[var(--bg-card)] text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
            )}
          >
            Badges ({gamification.earnedBadges.length}/
            {gamification.earnedBadges.length + gamification.lockedBadges.length})
          </button>
        </div>

        <Link href="/upload">
          <Button size="sm">
            <Upload className="h-3.5 w-3.5" />
            Neuen Lernzettel teilen
          </Button>
        </Link>
      </div>

      {/* Tab Content */}
      {activeTab === "uploads" && (
        <div>
          {userUploads.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 p-12 text-center">
              <Upload className="mx-auto mb-3 h-8 w-8 text-violet-400" />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Noch keine eigenen Lernzettel hochgeladen
              </h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Teile deinen ersten Lernzettel und sichere dir direkt +50 XP sowie das Badge „Erster Upload“!
              </p>
              <Link href="/upload" className="mt-5 inline-block">
                <Button>Ersten Lernzettel hochladen</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {userUploads.map((mat) => (
                <div key={mat.id} className="flex flex-col gap-2">
                  <MaterialCard material={mat} />
                  <div className="flex items-center justify-end gap-2">
                    {confirmDeleteId === mat.id ? (
                      <>
                        <span className="text-xs text-[var(--text-muted)]">
                          Wirklich löschen?
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          onClick={() => setConfirmDeleteId(null)}
                        >
                          Abbrechen
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          size="sm"
                          onClick={async () => {
                            await deleteMaterial(mat.id);
                            setConfirmDeleteId(null);
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          Ja, löschen
                        </Button>
                      </>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(mat.id)}
                        className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs text-[var(--text-muted)] transition hover:bg-rose-500/10 hover:text-rose-400 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Datei löschen
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "bookmarks" && (
        <div>
          {bookmarkedMaterials.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[var(--border-strong)] bg-[var(--bg-card)]/60 p-12 text-center">
              <Bookmark className="mx-auto mb-3 h-8 w-8 text-amber-400" />
              <h3 className="text-base font-semibold text-[var(--text-primary)]">
                Deine Merkliste ist noch leer
              </h3>
              <p className="mt-1 text-sm text-[var(--text-muted)]">
                Klicke bei einem Lernzettel auf das Lesezeichen-Symbol, um ihn für später zu speichern.
              </p>
              <Link href="/explore" className="mt-5 inline-block">
                <Button variant="outline">Katalog durchsuchen</Button>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
              {bookmarkedMaterials.map((mat) => (
                <MaterialCard key={mat.id} material={mat} />
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "badges" && (
        <div className="space-y-6">
          <div>
            <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-violet-400">
              Freigeschaltete Badges ({gamification.earnedBadges.length})
            </h2>
            {gamification.earnedBadges.length === 0 ? (
              <p className="text-sm text-[var(--text-muted)]">
                Lade deinen ersten Lernzettel hoch oder hilf anderen in den Kommentaren, um Badges freizuschalten!
              </p>
            ) : (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gamification.earnedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-start gap-3.5 rounded-xl border border-violet-500/40 bg-gradient-to-br from-violet-500/10 to-[var(--bg-card)] p-4"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-violet-600/20 text-violet-700 dark:text-violet-300">
                      <BadgeIcon iconName={badge.icon} className="h-5 w-5" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <h3 className="text-sm font-bold text-[var(--text-primary)]">
                          {badge.title}
                        </h3>
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                      </div>
                      <p className="mt-1 text-xs text-[var(--text-secondary)]">
                        {badge.description}
                      </p>
                      <span className="mt-2 inline-block rounded bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-300">
                        +{badge.xpBonus} XP Bonus
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {gamification.lockedBadges.length > 0 && (
            <div>
              <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-[var(--text-muted)]">
                Noch erreichbar ({gamification.lockedBadges.length})
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {gamification.lockedBadges.map((badge) => (
                  <div
                    key={badge.id}
                    className="flex items-start gap-3.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)]/60 p-4 opacity-75"
                  >
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[var(--bg-muted)] text-[var(--text-muted)]">
                      <Lock className="h-5 w-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-[var(--text-primary)]">
                        {badge.title}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--text-muted)]">
                        {badge.description}
                      </p>
                      <p className="mt-2 text-[11px] font-medium text-violet-400">
                        Ziel: {badge.conditionText} (+{badge.xpBonus} XP)
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
