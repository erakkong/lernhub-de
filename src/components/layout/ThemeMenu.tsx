"use client";

import React, { useEffect, useRef, useState } from "react";
import { AccentTheme, useApp } from "@/components/providers/AppProvider";
import { cn } from "@/lib/utils";
import { Check, Moon, Palette, Sun } from "lucide-react";

const ACCENT_OPTIONS: {
  id: AccentTheme;
  label: string;
  swatch: string;
}[] = [
  { id: "violet", label: "Violett", swatch: "#8b5cf6" },
  { id: "ocean", label: "Ozeanblau", swatch: "#0ea5e9" },
  { id: "emerald", label: "Smaragd", swatch: "#10b981" },
  { id: "amber", label: "Bernstein", swatch: "#f59e0b" },
  { id: "rose", label: "Rosé", swatch: "#f43f5e" },
];

export function ThemeMenu() {
  const { theme, accent, toggleTheme, setThemeMode, setAccent } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    function handleOutsideClick(e: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(e.target as Node)
      ) {
        setOpen(false);
      }
    }
    function handleKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }

    if (open) {
      document.addEventListener("mousedown", handleOutsideClick);
      document.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative flex items-center gap-1.5">
      {/* Quick Dark/Light Toggle */}
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={
          theme === "dark" ? "Zum Light Mode wechseln" : "Zum Dark Mode wechseln"
        }
        title={theme === "dark" ? "Light Mode aktivieren" : "Dark Mode aktivieren"}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        {theme === "dark" ? (
          <Sun className="h-4 w-4 text-amber-400" />
        ) : (
          <Moon className="h-4 w-4 text-violet-600" />
        )}
      </button>

      {/* Theme Palette Popover Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Theme & Farben anpassen"
        title="Theme & Farben anpassen"
        className="flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        <Palette className="h-4 w-4 text-violet-600 dark:text-violet-400" />
        <span className="hidden lg:inline">Theme</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Theme-Einstellungen"
          className="absolute right-0 top-11 z-50 w-64 rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-2xl shadow-black/30"
        >
          <div className="mb-3">
            <p className="text-xs font-semibold text-[var(--text-primary)]">
              Erscheinungsbild
            </p>
            <div className="mt-2 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1">
              <button
                type="button"
                onClick={() => setThemeMode("dark")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer",
                  theme === "dark"
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Moon className="h-3.5 w-3.5 text-violet-400" />
                Dark
              </button>
              <button
                type="button"
                onClick={() => setThemeMode("light")}
                className={cn(
                  "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer",
                  theme === "light"
                    ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
                    : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
                )}
              >
                <Sun className="h-3.5 w-3.5 text-amber-500" />
                Light
              </button>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-semibold text-[var(--text-primary)]">
              Farb-Theme
            </p>
            <div className="space-y-1">
              {ACCENT_OPTIONS.map((option) => {
                const active = accent === option.id;
                return (
                  <button
                    key={option.id}
                    type="button"
                    onClick={() => {
                      setAccent(option.id);
                      setOpen(false);
                    }}
                    className={cn(
                      "flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-xs font-medium transition cursor-pointer",
                      active
                        ? "bg-[var(--accent-soft)] text-[var(--text-primary)]"
                        : "text-[var(--text-secondary)] hover:bg-[var(--bg-muted)]"
                    )}
                  >
                    <span className="flex items-center gap-2.5">
                      <span
                        className="h-3.5 w-3.5 rounded-full ring-2 ring-white/15"
                        style={{ backgroundColor: option.swatch }}
                      />
                      {option.label}
                    </span>
                    {active && <Check className="h-3.5 w-3.5 text-[var(--accent)]" />}
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 border-t border-[var(--border-subtle)] pt-2.5 text-[11px] text-[var(--text-muted)]">
            Wird automatisch lokal im Browser gespeichert.
          </p>
        </div>
      )}
    </div>
  );
}
