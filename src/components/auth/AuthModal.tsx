"use client";

import React, { useState } from "react";
import { useApp } from "@/components/providers/AppProvider";
import { Button } from "@/components/ui/button";
import { BUNDESLAENDER, KLASSENSTUFEN, SCHULFORMEN } from "@/lib/constants";
import { Bundesland, Klassenstufe, Schulform } from "@/types";
import { Mail, Lock, User as UserIcon, X, LogIn, CheckCircle2 } from "lucide-react";

interface AuthPanelProps {
  onSuccess?: () => void;
  compact?: boolean;
}

export function AuthPanel({ onSuccess, compact = false }: AuthPanelProps) {
  const { loginWithEmail } = useApp();
  const [mode, setMode] = useState<"login" | "register">("register");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [bundesland, setBundesland] = useState<Bundesland>("Nordrhein-Westfalen");
  const [schulform, setSchulform] = useState<Schulform>("Gymnasium");
  const [klassenstufe, setKlassenstufe] = useState<Klassenstufe>("12. Klasse (J1 / Q1)");
  const [error, setError] = useState("");
  const [confirmationMessage, setConfirmationMessage] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setConfirmationMessage("");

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

    setIsSubmitting(true);
    try {
      const result = await loginWithEmail({
        email: email.trim(),
        password,
        name: mode === "register" ? name.trim() : undefined,
        bundesland,
        schulform,
        klassenstufe,
        isRegister: mode === "register",
      });

      if (result.error) {
        setError(result.error);
        return;
      }

      if (result.needsEmailConfirmation) {
        setConfirmationMessage(
          `Wir haben dir eine Bestätigungs-E-Mail an ${email.trim()} gesendet. Klicke auf den Link in deinem Postfach und melde dich danach an.`
        );
        return;
      }

      onSuccess?.();
    } finally {
      setIsSubmitting(false);
    }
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
            setConfirmationMessage("");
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
            setConfirmationMessage("");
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

        {confirmationMessage && (
          <div className="flex items-start gap-2 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-2.5 text-xs text-emerald-400">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{confirmationMessage}</span>
          </div>
        )}

        <Button type="submit" disabled={isSubmitting} className="w-full">
          <LogIn className="h-4 w-4" />
          {isSubmitting
            ? "Wird verarbeitet…"
            : mode === "login"
              ? "Anmelden"
              : "Kostenlos registrieren"}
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
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[var(--text-muted)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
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
            Sammle XP &amp; Badges, speichere deine Merkliste und teile eigene Lernzettel.
          </p>
        </div>

        <AuthPanel compact onSuccess={closeAuthModal} />
      </div>
    </div>
  );
}
