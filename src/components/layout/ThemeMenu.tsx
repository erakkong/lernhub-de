"use client";

import React, { useEffect, useRef, useState } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { isValidHexColor, THEME_PRESETS } from "@/lib/theme";
import { cn } from "@/lib/utils";
import { Moon, Palette, RotateCcw, Sun } from "lucide-react";

interface ColorControlRowProps {
  label: string;
  description: string;
  value: string;
  isCustom?: boolean;
  onChange: (hex: string) => void;
  onClear?: () => void;
}

function ColorControlRow({
  label,
  description,
  value,
  isCustom,
  onChange,
  onClear,
}: ColorControlRowProps) {
  const [editingHex, setEditingHex] = useState<string | null>(null);
  const displayedHex = editingHex ?? value;

  const handleHexChange = (raw: string) => {
    setEditingHex(raw);
    if (isValidHexColor(raw)) {
      onChange(raw.toLowerCase());
    }
  };

  return (
    <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)]/80 px-3 py-2">
      <div className="min-w-0">
        <div className="flex items-center gap-1.5">
          <span className="text-xs font-semibold text-[var(--text-primary)]">
            {label}
          </span>
          {isCustom && onClear && (
            <button
              type="button"
              onClick={onClear}
              className="text-[10px] font-medium text-[var(--accent)] hover:underline cursor-pointer"
            >
              Auto
            </button>
          )}
        </div>
        <p className="truncate text-[10px] text-[var(--text-muted)]">{description}</p>
      </div>

      <div className="flex shrink-0 items-center gap-1.5">
        <input
          type="text"
          value={displayedHex}
          onFocus={() => setEditingHex(value)}
          onChange={(e) => handleHexChange(e.target.value)}
          onBlur={() => setEditingHex(null)}
          aria-label={`${label} Hex-Wert`}
          maxLength={7}
          className="w-[70px] rounded-md border border-[var(--border-subtle)] bg-[var(--bg-card)] px-1.5 py-1 text-center font-mono text-[11px] text-[var(--text-primary)] focus:border-[var(--accent)] focus:outline-none"
        />
        <label
          className="relative flex h-7 w-7 cursor-pointer items-center justify-center overflow-hidden rounded-lg border border-[var(--border-strong)] shadow-sm"
          style={{ backgroundColor: value }}
          title={`${label} auswählen`}
        >
          <input
            type="color"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            aria-label={`${label} auswählen`}
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

export function ThemeMenu() {
  const {
    theme,
    themeConfig,
    toggleTheme,
    setThemeMode,
    updateThemeConfig,
    resetThemeConfig,
  } = useApp();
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

  const resolvedBg =
    themeConfig.backgroundColor ?? (theme === "dark" ? "#0f1117" : "#f8fafc");
  const resolvedCard =
    themeConfig.cardColor ?? (theme === "dark" ? "#181b23" : "#ffffff");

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
          <Moon className="h-4 w-4 text-[var(--accent)]" />
        )}
      </button>

      {/* Theme Customizer Popover Trigger */}
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-expanded={open}
        aria-label="Theme & Farben anpassen"
        title="Theme & Farben anpassen"
        className="flex h-9 items-center gap-1.5 rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-card)] px-2.5 text-xs font-medium text-[var(--text-secondary)] transition hover:border-[var(--border-strong)] hover:text-[var(--text-primary)] cursor-pointer"
      >
        <Palette className="h-4 w-4 text-[var(--accent)]" />
        <span className="hidden lg:inline">Theme</span>
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Theme-Einstellungen"
          className="absolute right-0 top-11 z-50 w-[310px] max-w-[92vw] rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-4 shadow-2xl shadow-black/35"
        >
          <div className="mb-3 flex items-center justify-between">
            <span className="text-xs font-bold uppercase tracking-wider text-[var(--text-primary)]">
              Design &amp; Farben
            </span>
            <button
              type="button"
              onClick={resetThemeConfig}
              className="inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-medium text-[var(--text-muted)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
            >
              <RotateCcw className="h-3 w-3" />
              Standard
            </button>
          </div>

          {/* Dark / Light Mode */}
          <div className="mb-3.5 grid grid-cols-2 gap-1.5 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-base)] p-1">
            <button
              type="button"
              onClick={() => setThemeMode("dark")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer",
                theme === "dark" && !themeConfig.backgroundColor
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Moon className="h-3.5 w-3.5 text-[var(--accent)]" />
              Dark Mode
            </button>
            <button
              type="button"
              onClick={() => setThemeMode("light")}
              className={cn(
                "flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-medium transition cursor-pointer",
                theme === "light" && !themeConfig.backgroundColor
                  ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
                  : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
              )}
            >
              <Sun className="h-3.5 w-3.5 text-amber-500" />
              Light Mode
            </button>
          </div>

          {/* Free Color Pickers */}
          <div className="space-y-2">
            <ColorControlRow
              label="Primärfarbe"
              description="Buttons, Links & Fokus"
              value={themeConfig.primaryColor}
              onChange={(hex) => updateThemeConfig({ primaryColor: hex })}
            />
            <ColorControlRow
              label="Sekundärfarbe"
              description="Verläufe & Akzente"
              value={themeConfig.secondaryColor}
              onChange={(hex) => updateThemeConfig({ secondaryColor: hex })}
            />
            <ColorControlRow
              label="Hintergrund"
              description="Seiten-Hintergrund"
              value={resolvedBg}
              isCustom={Boolean(themeConfig.backgroundColor)}
              onChange={(hex) => updateThemeConfig({ backgroundColor: hex })}
              onClear={() => updateThemeConfig({ backgroundColor: null })}
            />
            <ColorControlRow
              label="Karten-Fläche"
              description="Cards & Boxen"
              value={resolvedCard}
              isCustom={Boolean(themeConfig.cardColor)}
              onChange={(hex) => updateThemeConfig({ cardColor: hex })}
              onClear={() => updateThemeConfig({ cardColor: null })}
            />
          </div>

          {/* Quick Presets */}
          <div className="mt-3.5 border-t border-[var(--border-subtle)] pt-3">
            <p className="mb-2 text-[11px] font-medium text-[var(--text-muted)]">
              Schnell-Vorlagen:
            </p>
            <div className="flex flex-wrap gap-1.5">
              {THEME_PRESETS.map((preset) => {
                const isActive =
                  themeConfig.primaryColor === preset.primaryColor &&
                  themeConfig.secondaryColor === preset.secondaryColor;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() =>
                      updateThemeConfig({
                        primaryColor: preset.primaryColor,
                        secondaryColor: preset.secondaryColor,
                      })
                    }
                    title={preset.label}
                    className={cn(
                      "inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[11px] font-medium transition cursor-pointer",
                      isActive
                        ? "border-[var(--accent)] bg-[var(--accent-soft)] text-[var(--text-primary)]"
                        : "border-[var(--border-subtle)] bg-[var(--bg-base)] text-[var(--text-secondary)] hover:border-[var(--border-strong)]"
                    )}
                  >
                    <span className="flex items-center -space-x-1">
                      <span
                        className="h-3 w-3 rounded-full ring-1 ring-black/20"
                        style={{ backgroundColor: preset.primaryColor }}
                      />
                      <span
                        className="h-3 w-3 rounded-full ring-1 ring-black/20"
                        style={{ backgroundColor: preset.secondaryColor }}
                      />
                    </span>
                    <span>{preset.label.split(" ")[0]}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <p className="mt-3 text-[11px] text-[var(--text-muted)]">
            Änderungen werden sofort lokal im Browser gespeichert.
          </p>
        </div>
      )}
    </div>
  );
}
