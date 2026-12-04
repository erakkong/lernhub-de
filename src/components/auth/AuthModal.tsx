"use client";

import React, { useState } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { BUNDESLAENDER, KLASSENSTUFEN, SCHULFORMEN } from "@/lib/constants";
import { Bundesland, Klassenstufe, Schulform } from "@/types";
import { Sparkles, Mail, Lock, User as UserIcon, X, LogIn } from "lucide-react";

interface AuthPanelProps {
  onSuccess?: () => void;
  compact?: boolean;
}

export function AuthPanel({ onSuccess, compact = false }: AuthPanelProps) {
  const { loginWithEmail, loginWithProvider } = useApp();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [bundesland, setBundesland] = useState<Bundesland>("Nordrhein-Westfalen");
  const [schulform, setSchulform] = useState<Schulform>("Gymnasium");
  const [klassenstufe, setKlassenstufe] = useState<Klassenstufe>("12. Klasse (J1 / Q1)");
  const [error, setError] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    if (!email.trim() || !email.includes("@")) {
      setError("Bitte gib eine gültige E-Mail-Adresse ein.");
      return;
    }
    if (password.length < 6) {
      setError("Das Passwort muss mindestens 6 Zeichen lang sein.");
      return;
    }
    if (mode === "register" && name.trim().length < 2) {
      setError("Bitte gib deinen Namen oder Spitznamen an.");
      return;
    }

    loginWithEmail({
      email: email.trim(),
      name: mode === "register" ? name.trim() : undefined,
      bundesland,
      schulform,
      klassenstufe,
      isRegister: mode === "register",
    });
    onSuccess?.();
  };

  return (
    <div className={compact ? "" : "mx-auto max-w-md"}>
      {/* Mode Switch */}
      <div className="mb-5 grid grid-cols-2 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-muted)] p-1">
        <button
          type="button"
          onClick={() => {
            setMode("login");
            setError("");
          }}
          className={`rounded-lg py-2 text-sm font-medium transition cursor-pointer ${
            mode === "login"
              ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Anmelden
        </button>
        <button
          type="button"
          onClick={() => {
            setMode("register");
            setError("");
          }}
          className={`rounded-lg py-2 text-sm font-medium transition cursor-pointer ${
            mode === "register"
              ? "bg-[var(--bg-card)] text-[var(--text-primary)] shadow-sm"
              : "text-[var(--text-muted)] hover:text-[var(--text-primary)]"
          }`}
        >
          Registrieren
        </button>
      </div>

      {/* Quick OAuth & Demo Login */}
      <div className="space-y-2.5">
        <Button
          type="button"
          variant="secondary"
          className="w-full justify-center border-violet-500/30 bg-violet-500/10 text-violet-700 hover:bg-violet-500/20 dark:text-violet-300"
          onClick={() => {
            loginWithProvider("demo");
            onSuccess?.();
          }}
        >
          <Sparkles className="h-4 w-4 text-violet-400" />
          Schnell-Login als Demo (Maya Weber)
        </Button>

        <div className="grid grid-cols-2 gap-2.5">
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              loginWithProvider("google");
              onSuccess?.();
            }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M21.35 11.1h-9.17v2.73h6.51c-.33 3.81-3.5 5.44-6.5 5.44C8.36 19.27 5 16.25 5 12c0-4.1 3.2-7.27 7.2-7.27c3.09 0 4.9 1.97 4.9 1.97L19 4.72S16.56 2 12.1 2C6.42 2 2.03 6.8 2.03 12c0 5.05 4.13 10 10.22 10c5.35 0 9.25-3.67 9.25-9.09c0-1.15-.15-1.81-.15-1.81Z"
              />
            </svg>
            Google
          </Button>
          <Button
            type="button"
            variant="outline"
            onClick={() => {
              loginWithProvider("discord");
              onSuccess?.();
            }}
          >
            <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
              <path
                fill="currentColor"
                d="M19.27 5.33C17.94 4.71 16.5 4.26 15 4a.09.09 0 0 0-.07.03c-.18.33-.39.76-.53 1.09a16.09 16.09 0 0 0-4.8 0c-.14-.34-.35-.76-.54-1.09c-.01-.02-.04-.03-.07-.03c-1.5.26-2.93.71-4.27 1.33c-.01 0-.02.01-.03.02c-2.72 4.07-3.47 8.03-3.1 11.95c0 .02.01.04.03.05c1.8 1.32 3.53 2.12 5.24 2.65c.03.01.06 0 .07-.02c.4-.55.76-1.13 1.07-1.74c.02-.04 0-.08-.04-.09c-.57-.22-1.11-.48-1.64-.78c-.04-.02-.04-.08-.01-.11c.11-.08.22-.17.33-.25c.02-.02.05-.02.07-.01c3.44 1.57 7.15 1.57 10.55 0c.02-.01.05-.01.07.01c.11.09.22.17.33.26c.04.03.04.09-.01.11c-.52.31-1.07.56-1.64.78c-.04.01-.05.06-.04.09c.32.61.68 1.19 1.07 1.74c.03.01.06.02.09.01c1.72-.53 3.45-1.33 5.25-2.65c.02-.01.03-.03.03-.05c.44-4.53-.73-8.46-3.1-11.95c-.01-.01-.02-.02-.04-.02ZM8.52 14.91c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.84 2.12-1.89 2.12Zm6.97 0c-1.03 0-1.89-.95-1.89-2.12s.84-2.12 1.89-2.12c1.06 0 1.9.96 1.89 2.12c0 1.17-.83 2.12-1.89 2.12Z"
              />
            </svg>
            Discord
          </Button>
        </div>
      </div>

      <div className="my-5 flex items-center gap-3">
        <div className="h-px flex-1 bg-[var(--border-subtle)]" />
        <span className="text-xs uppercase tracking-wider text-[var(--text-muted)]">
          oder per E-Mail
        </span>
        <div className="h-px flex-1 bg-[var(--border-subtle)]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-3.5">
        {mode === "register" && (
          <div>
            <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
              Name / Benutzername
            </label>
            <div className="relative">
              <UserIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="z. B. Leonie Becker"
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
              />
            </div>
          </div>
        )}

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            E-Mail-Adresse
          </label>
          <div className="relative">
            <Mail className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@schule.de"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--text-secondary)]">
            Passwort
          </label>
          <div className="relative">
            <Lock className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--text-muted)]" />
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Mindestens 6 Zeichen"
              className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] py-2 pl-9 pr-3 text-sm text-[var(--text-primary)] placeholder:text-[var(--text-muted)] focus:border-violet-500 focus:outline-none"
            />
          </div>
        </div>

        {mode === "register" && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div>
              <label className="mb-1 block text-xs font-medium text-[var(--text-secondary)]">
                Bundesland
              </label>
              <select
                value={bundesland}
                onChange={(e) => setBundesland(e.target.value as Bundesland)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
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
                value={schulform}
                onChange={(e) => setSchulform(e.target.value as Schulform)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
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
                value={klassenstufe}
                onChange={(e) => setKlassenstufe(e.target.value as Klassenstufe)}
                className="w-full rounded-lg border border-[var(--border-subtle)] bg-[var(--bg-base)] px-2.5 py-2 text-xs text-[var(--text-primary)] focus:border-violet-500 focus:outline-none"
              >
                {KLASSENSTUFEN.map((ks) => (
                  <option key={ks} value={ks}>
                    {ks}
                  </option>
                ))}
              </select>
            </div>
          </div>
        )}

        {error && (
          <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-400">
            {error}
          </p>
        )}

        <Button type="submit" className="w-full">
          <LogIn className="h-4 w-4" />
          {mode === "login" ? "Mit E-Mail anmelden" : "Kostenlos registrieren"}
        </Button>
      </form>
    </div>
  );
}

export function AuthModal() {
  const { isAuthModalOpen, closeAuthModal } = useApp();

  if (!isAuthModalOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="auth-modal-title"
        className="relative w-full max-w-md rounded-2xl border border-[var(--border-subtle)] bg-[var(--bg-card)] p-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={closeAuthModal}
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)]"
          aria-label="Dialog schließen"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mb-5">
          <h2
            id="auth-modal-title"
            className="text-lg font-bold text-[var(--text-primary)]"
          >
            Bei LernHub DE anmelden
          </h2>
          <p className="mt-1 text-xs text-[var(--text-muted)]">
            Sammle XP & Badges, speichere deine Merkliste und teile eigene Lernzettel.
          </p>
        </div>

        <AuthPanel compact onSuccess={closeAuthModal} />
      </div>
    </div>
  );
}
