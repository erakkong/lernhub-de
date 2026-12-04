"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { PLATFORM_NAME } from "@/lib/constants";
import { cn } from "@/lib/utils";
import { ThemeMenu } from "@/components/layout/ThemeMenu";
import {
  BookOpenCheck,
  Compass,
  Upload,
  User,
  Menu,
  X,
  Sparkles,
  LogOut,
  Shield,
} from "lucide-react";

const NAV_LINKS = [
  { href: "/", label: "Start", icon: BookOpenCheck },
  { href: "/explore", label: "Entdecken", icon: Compass },
  { href: "/upload", label: "Hochladen", icon: Upload },
  { href: "/profile", label: "Profil", icon: User },
];

export function Navbar() {
  const pathname = usePathname();
  const { user, gamification, openAuthModal, logout } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[var(--border-subtle)] bg-[var(--bg-base)]/85 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        {/* Brand */}
        <Link
          href="/"
          className="flex items-center gap-2.5 text-[var(--text-primary)] transition hover:opacity-90"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-[var(--accent)] to-[var(--secondary)] text-[var(--accent-foreground)] shadow-md shadow-black/20">
            <BookOpenCheck className="h-5 w-5" />
          </span>
          <div className="flex flex-col leading-none">
            <span className="text-base font-bold tracking-tight">{PLATFORM_NAME}</span>
            <span className="hidden text-[10px] font-medium text-[var(--text-muted)] sm:inline">
              Lernzettel-Netzwerk
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden items-center gap-1 md:flex" aria-label="Hauptnavigation">
          {NAV_LINKS.map((link) => {
            const Icon = link.icon;
            const isActive =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);

            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition",
                  isActive
                    ? "bg-[var(--accent-soft)] text-violet-700 dark:text-violet-400"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Icon className="h-4 w-4" />
                {link.label}
              </Link>
            );
          })}
          {user?.role === "admin" && (
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-1.5 rounded-lg px-3 py-2 text-sm font-medium transition",
                pathname.startsWith("/admin")
                  ? "bg-rose-500/15 text-rose-500 dark:text-rose-400"
                  : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Shield className="h-4 w-4" />
              Admin
            </Link>
          )}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-2">
          <ThemeMenu />

          <Link href="/upload" className="hidden sm:inline-flex">
            <Button size="sm" className="gap-1.5">
              <Upload className="h-3.5 w-3.5" />
              Material teilen
            </Button>
          </Link>

          {user ? (
            <div className="hidden items-center gap-1.5 sm:flex">
              <Link
                href="/profile"
                className="flex items-center gap-2 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 py-1.5 text-xs transition hover:border-violet-500/40"
              >
                <span className="flex h-6 w-6 items-center justify-center rounded-full bg-violet-600/20 font-bold text-violet-700 dark:text-violet-400">
                  {user.initials}
                </span>
                <span className="max-w-[96px] truncate font-medium text-[var(--text-primary)]">
                  {user.name.split(" ")[0]}
                </span>
                {user.role === "admin" && (
                  <span className="rounded bg-rose-500/15 px-1.5 py-0.5 text-[10px] font-bold text-rose-600 dark:text-rose-400">
                    Admin
                  </span>
                )}
                <span className="inline-flex items-center gap-0.5 rounded bg-violet-500/15 px-1.5 py-0.5 text-[10px] font-semibold text-violet-700 dark:text-violet-400">
                  <Sparkles className="h-2.5 w-2.5" />
                  {gamification.xp} XP
                </span>
              </Link>
              <button
                type="button"
                onClick={logout}
                title="Abmelden"
                aria-label="Abmelden"
                className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-muted)] transition hover:border-rose-500/40 hover:text-rose-400 cursor-pointer"
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <Button
              type="button"
              variant="outline"
              size="sm"
              className="hidden sm:inline-flex"
              onClick={openAuthModal}
            >
              Anmelden
            </Button>
          )}

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? "Menü schließen" : "Menü öffnen"}
            className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-primary)] md:hidden cursor-pointer"
          >
            {mobileOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="border-t border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-1">
            {NAV_LINKS.map((link) => {
              const Icon = link.icon;
              const isActive =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);

              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className={cn(
                    "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium",
                    isActive
                      ? "bg-[var(--accent-soft)] text-violet-400"
                      : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {link.label}
                </Link>
              );
            })}
            {user?.role === "admin" && (
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className={cn(
                  "flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-sm font-medium",
                  pathname.startsWith("/admin")
                    ? "bg-rose-500/15 text-rose-500 dark:text-rose-400"
                    : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                )}
              >
                <Shield className="h-4 w-4" />
                Admin-Moderation
              </Link>
            )}
          </nav>

          <div className="mt-3 border-t border-[var(--border-subtle)] pt-3">
            {user ? (
              <div className="flex items-center justify-between gap-2">
                <Link
                  href="/profile"
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2.5 text-sm"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-violet-600/20 font-bold text-violet-400">
                    {user.initials}
                  </span>
                  <div>
                    <p className="font-semibold text-[var(--text-primary)]">{user.name}</p>
                    <p className="text-xs text-violet-400">
                      Level {gamification.level} • {gamification.xp} XP
                    </p>
                  </div>
                </Link>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() => {
                    logout();
                    setMobileOpen(false);
                  }}
                >
                  Abmelden
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                className="w-full"
                onClick={() => {
                  setMobileOpen(false);
                  openAuthModal();
                }}
              >
                Anmelden / Registrieren
              </Button>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
