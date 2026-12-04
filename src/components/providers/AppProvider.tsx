"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { computeUserGamification, ComputedGamification } from "@/lib/filters";
import { deleteUploadedBlob, getUploadedBlob, saveUploadedBlob } from "@/lib/indexeddb";
import { generateMaterialDownloadBlob } from "@/lib/file-generators";
import { getSupabaseClient, isSupabaseConfigured } from "@/lib/supabase";
import {
  checkSignupAvailabilityInSupabase,
  checkUsernameAvailableInSupabase,
  computeInitials,
  createCommentInSupabase,
  createReportInSupabase,
  deleteCommentFromSupabase,
  deleteMaterialFromSupabase,
  deleteReportInSupabase,
  fetchSupabaseInitialData,
  fetchUserAccountBundle,
  incrementDownloadInSupabase,
  resolveReportInSupabase,
  toggleBookmarkInSupabase,
  toggleUpvoteInSupabase,
  updateProfileInSupabase,
  uploadMaterialToSupabase,
} from "@/lib/supabase-data";
import {
  applyThemeToDocument,
  CustomThemeConfig,
  DEFAULT_THEME_CONFIG,
  isValidHexColor,
  LEGACY_ACCENT_KEY,
  LEGACY_THEME_KEY,
  THEME_STORAGE_KEY,
  ThemeMode,
} from "@/lib/theme";
import {
  Bundesland,
  Klassenstufe,
  MaterialComment,
  MaterialReport,
  ReportReason,
  Schulform,
  StudyMaterial,
  UserProfile,
} from "@/types";
import { CheckCircle2, Info, AlertCircle, X } from "lucide-react";

const LEGACY_KEYS = [
  "lernhub_materials_v1",
  "lernhub_comments_v1",
  "lernhub_upvoted_v1",
  "lernhub_bookmarks_v1",
  "lernhub_reports_v1",
  "lernhub_user_v1",
  "lernhub_auth_init_v1",
];

const STORAGE_KEYS = {
  materials: "lernhub_materials_v2",
  comments: "lernhub_comments_v2",
  upvoted: "lernhub_upvoted_v2",
  bookmarks: "lernhub_bookmarks_v2",
  reports: "lernhub_reports_v2",
  user: "lernhub_user_v2",
  localAccounts: "lernhub_local_accounts_v1",
};

interface LocalAccountRecord {
  email: string;
  name: string;
  password: string;
  profile: UserProfile;
}

function loadLocalAccounts(): LocalAccountRecord[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.localAccounts);
    const parsed = raw ? (JSON.parse(raw) as LocalAccountRecord[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveLocalAccounts(accounts: LocalAccountRecord[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.localAccounts, JSON.stringify(accounts));
  } catch {
    // ignore
  }
}

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant?: "success" | "info" | "error";
}

export interface AddMaterialInput {
  material: Omit<
    StudyMaterial,
    | "id"
    | "upvotes"
    | "downloads"
    | "createdAt"
    | "authorId"
    | "authorName"
    | "authorInitials"
    | "authorSchoolInfo"
  >;
  file?: File;
  textPreview?: string;
}

export interface AuthActionResult {
  error?: string;
  needsEmailConfirmation?: boolean;
}

interface PersistedState {
  themeConfig: CustomThemeConfig;
  materials: StudyMaterial[];
  comments: MaterialComment[];
  upvotedIds: string[];
  bookmarkedIds: string[];
  reports: MaterialReport[];
  user: UserProfile | null;
}

const DEFAULT_PERSISTED_STATE: PersistedState = {
  themeConfig: DEFAULT_THEME_CONFIG,
  materials: [],
  comments: [],
  upvotedIds: [],
  bookmarkedIds: [],
  reports: [],
  user: null,
};

let clientStateSnapshot: PersistedState | null = null;
const storeListeners = new Set<() => void>();

function loadThemeConfigFromStorage(): CustomThemeConfig {
  try {
    const savedConfig = localStorage.getItem(THEME_STORAGE_KEY);
    if (savedConfig) {
      const parsed = JSON.parse(savedConfig) as Partial<CustomThemeConfig>;
      return {
        mode: parsed.mode === "light" ? "light" : "dark",
        primaryColor: isValidHexColor(parsed.primaryColor ?? "")
          ? parsed.primaryColor!.toLowerCase()
          : DEFAULT_THEME_CONFIG.primaryColor,
        secondaryColor: isValidHexColor(parsed.secondaryColor ?? "")
          ? parsed.secondaryColor!.toLowerCase()
          : DEFAULT_THEME_CONFIG.secondaryColor,
        backgroundColor:
          parsed.backgroundColor && isValidHexColor(parsed.backgroundColor)
            ? parsed.backgroundColor.toLowerCase()
            : null,
        cardColor:
          parsed.cardColor && isValidHexColor(parsed.cardColor)
            ? parsed.cardColor.toLowerCase()
            : null,
      };
    }

    const legacyMode = localStorage.getItem(LEGACY_THEME_KEY);
    if (legacyMode === "light" || legacyMode === "dark") {
      const legacyAccent = localStorage.getItem(LEGACY_ACCENT_KEY);
      const accentMap: Record<string, { primary: string; secondary: string }> = {
        ocean: { primary: "#0ea5e9", secondary: "#2563eb" },
        emerald: { primary: "#10b981", secondary: "#0d9488" },
        amber: { primary: "#f59e0b", secondary: "#ea580c" },
        rose: { primary: "#f43f5e", secondary: "#db2777" },
      };
      const mapped = legacyAccent ? accentMap[legacyAccent] : undefined;
      return {
        mode: legacyMode,
        primaryColor: mapped?.primary ?? DEFAULT_THEME_CONFIG.primaryColor,
        secondaryColor: mapped?.secondary ?? DEFAULT_THEME_CONFIG.secondaryColor,
        backgroundColor: null,
        cardColor: null,
      };
    }
  } catch {
    // ignore storage parse failures
  }
  return DEFAULT_THEME_CONFIG;
}

function loadPersistedStateFromStorage(): PersistedState {
  if (typeof window === "undefined") {
    return DEFAULT_PERSISTED_STATE;
  }

  try {
    for (const key of LEGACY_KEYS) {
      localStorage.removeItem(key);
    }

    const themeConfig = loadThemeConfigFromStorage();

    if (isSupabaseConfigured) {
      return {
        ...DEFAULT_PERSISTED_STATE,
        themeConfig,
      };
    }

    const savedMaterials = localStorage.getItem(STORAGE_KEYS.materials);
    const materials: StudyMaterial[] = savedMaterials
      ? (JSON.parse(savedMaterials) as StudyMaterial[])
      : [];

    const savedComments = localStorage.getItem(STORAGE_KEYS.comments);
    const comments: MaterialComment[] = savedComments
      ? (JSON.parse(savedComments) as MaterialComment[])
      : [];

    const savedUpvoted = localStorage.getItem(STORAGE_KEYS.upvoted);
    const upvotedIds: string[] = savedUpvoted
      ? (JSON.parse(savedUpvoted) as string[])
      : [];

    const savedBookmarks = localStorage.getItem(STORAGE_KEYS.bookmarks);
    const bookmarkedIds: string[] = savedBookmarks
      ? (JSON.parse(savedBookmarks) as string[])
      : [];

    const savedReports = localStorage.getItem(STORAGE_KEYS.reports);
    const reports: MaterialReport[] = savedReports
      ? (JSON.parse(savedReports) as MaterialReport[])
      : [];

    const savedUser = localStorage.getItem(STORAGE_KEYS.user);
    const user: UserProfile | null = savedUser
      ? (JSON.parse(savedUser) as UserProfile)
      : null;

    return {
      themeConfig,
      materials: Array.isArray(materials) ? materials : [],
      comments: Array.isArray(comments) ? comments : [],
      upvotedIds: Array.isArray(upvotedIds) ? upvotedIds : [],
      bookmarkedIds: Array.isArray(bookmarkedIds) ? bookmarkedIds : [],
      reports: Array.isArray(reports) ? reports : [],
      user,
    };
  } catch (err) {
    console.warn("LocalStorage konnte nicht vollständig geladen werden:", err);
    return DEFAULT_PERSISTED_STATE;
  }
}

function getClientSnapshot(): PersistedState {
  if (!clientStateSnapshot) {
    clientStateSnapshot = loadPersistedStateFromStorage();
  }
  return clientStateSnapshot;
}

function getServerSnapshot(): PersistedState {
  return DEFAULT_PERSISTED_STATE;
}

function subscribeStore(listener: () => void): () => void {
  storeListeners.add(listener);
  return () => {
    storeListeners.delete(listener);
  };
}

function updateStore(updater: (prev: PersistedState) => PersistedState): PersistedState {
  const prev = getClientSnapshot();
  const next = updater(prev);
  clientStateSnapshot = next;

  try {
    localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(next.themeConfig));
    if (!isSupabaseConfigured) {
      localStorage.setItem(STORAGE_KEYS.materials, JSON.stringify(next.materials));
      localStorage.setItem(STORAGE_KEYS.comments, JSON.stringify(next.comments));
      localStorage.setItem(STORAGE_KEYS.upvoted, JSON.stringify(next.upvotedIds));
      localStorage.setItem(STORAGE_KEYS.bookmarks, JSON.stringify(next.bookmarkedIds));
      localStorage.setItem(STORAGE_KEYS.reports, JSON.stringify(next.reports));
      if (next.user) {
        localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(next.user));
      } else {
        localStorage.removeItem(STORAGE_KEYS.user);
      }
    }
  } catch (err) {
    console.warn("LocalStorage konnte nicht aktualisiert werden:", err);
  }

  storeListeners.forEach((listener) => listener());
  return next;
}

const emptySubscribe = () => () => {};

function translateSupabaseAuthError(message: string): string {
  const lower = message.toLowerCase();
  if (lower.includes("invalid login credentials")) {
    return "E-Mail oder Passwort ist falsch.";
  }
  if (lower.includes("email not confirmed")) {
    return "Bitte bestätige zuerst deine E-Mail-Adresse über den Link in deinem Postfach.";
  }
  if (lower.includes("user already registered")) {
    return "Für diese E-Mail existiert bereits ein Konto. Bitte melde dich an.";
  }
  if (lower.includes("password should be at least")) {
    return "Das Passwort muss mindestens 6 Zeichen lang sein.";
  }
  if (lower.includes("rate limit")) {
    return "Zu viele Versuche in kurzer Zeit. Bitte warte einen kurzen Moment.";
  }
  return message;
}

interface AppContextValue {
  isHydrated: boolean;
  isBackendConnected: boolean;
  theme: ThemeMode;
  themeConfig: CustomThemeConfig;
  toggleTheme: () => void;
  setThemeMode: (mode: ThemeMode) => void;
  updateThemeConfig: (updates: Partial<CustomThemeConfig>) => void;
  resetThemeConfig: () => void;
  materials: StudyMaterial[];
  comments: MaterialComment[];
  upvotedIds: string[];
  bookmarkedIds: string[];
  reports: MaterialReport[];
  user: UserProfile | null;
  gamification: ComputedGamification;
  isAuthModalOpen: boolean;
  openAuthModal: () => void;
  closeAuthModal: () => void;
  loginWithEmail: (payload: {
    email: string;
    password?: string;
    name?: string;
    bundesland?: Bundesland;
    schulform?: Schulform;
    klassenstufe?: Klassenstufe;
    isRegister?: boolean;
  }) => Promise<AuthActionResult>;
  logout: () => Promise<void>;
  updateProfile: (
    updates: Partial<
      Pick<UserProfile, "name" | "bundesland" | "schulform" | "klassenstufe" | "bio">
    >
  ) => Promise<boolean>;
  toggleUpvote: (materialId: string) => Promise<void>;
  toggleBookmark: (materialId: string) => Promise<void>;
  downloadMaterial: (material: StudyMaterial) => Promise<void>;
  addMaterial: (input: AddMaterialInput) => Promise<StudyMaterial>;
  deleteMaterial: (materialId: string) => Promise<void>;
  addComment: (payload: {
    materialId: string;
    content: string;
    type: MaterialComment["type"];
  }) => Promise<void>;
  deleteComment: (commentId: string) => Promise<void>;
  submitReport: (payload: {
    materialId: string;
    reason: ReportReason;
    details: string;
  }) => Promise<void>;
  resolveReport: (reportId: string) => Promise<void>;
  deleteReport: (reportId: string) => Promise<void>;
  showToast: (toast: Omit<ToastMessage, "id">) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const baseHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const store = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const [supabaseReady, setSupabaseReady] = useState(!isSupabaseConfigured);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const isHydrated = baseHydrated && supabaseReady;

  useEffect(() => {
    applyThemeToDocument(store.themeConfig);
  }, [store.themeConfig]);

  // Load initial database + auth session from Supabase when configured
  useEffect(() => {
    const supabase = getSupabaseClient();
    if (!isSupabaseConfigured || !supabase) {
      return;
    }

    let active = true;

    fetchSupabaseInitialData()
      .then((data) => {
        if (!active) return;
        updateStore((prev) => ({
          ...prev,
          materials: data.materials,
          comments: data.comments,
          user: data.user,
          upvotedIds: data.upvotedIds,
          bookmarkedIds: data.bookmarkedIds,
          reports: data.reports,
        }));
      })
      .catch((err) => {
        console.warn("Supabase-Daten konnten nicht geladen werden:", err);
      })
      .finally(() => {
        if (active) setSupabaseReady(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange(async (_event, session) => {
      if (!active) return;
      if (!session?.user) {
        updateStore((prev) => ({
          ...prev,
          user: null,
          upvotedIds: [],
          bookmarkedIds: [],
          reports: [],
        }));
        return;
      }

      try {
        const bundle = await fetchUserAccountBundle(session.user);
        if (!active) return;
        updateStore((prev) => ({
          ...prev,
          user: bundle.user,
          upvotedIds: bundle.upvotedIds,
          bookmarkedIds: bundle.bookmarkedIds,
          reports: bundle.reports,
        }));
      } catch (err) {
        console.warn("Profil konnte nicht aktualisiert werden:", err);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  const showToast = useCallback((toast: Omit<ToastMessage, "id">) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { ...toast, id }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }, []);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const updateThemeConfig = useCallback((updates: Partial<CustomThemeConfig>) => {
    const html = document.documentElement;
    html.classList.add("theme-switching");
    const nextState = updateStore((prev) => ({
      ...prev,
      themeConfig: { ...prev.themeConfig, ...updates },
    }));
    applyThemeToDocument(nextState.themeConfig);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        html.classList.remove("theme-switching");
      });
    });
  }, []);

  const setThemeMode = useCallback(
    (mode: ThemeMode) => {
      updateThemeConfig({ mode, backgroundColor: null, cardColor: null });
    },
    [updateThemeConfig]
  );

  const toggleTheme = useCallback(() => {
    const current = getClientSnapshot().themeConfig;
    const isCurrentlyDark = current.backgroundColor
      ? document.documentElement.classList.contains("dark")
      : current.mode === "dark";
    setThemeMode(isCurrentlyDark ? "light" : "dark");
  }, [setThemeMode]);

  const resetThemeConfig = useCallback(() => {
    const html = document.documentElement;
    html.classList.add("theme-switching");
    updateStore((prev) => ({
      ...prev,
      themeConfig: DEFAULT_THEME_CONFIG,
    }));
    applyThemeToDocument(DEFAULT_THEME_CONFIG);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        html.classList.remove("theme-switching");
      });
    });
    showToast({
      title: "Theme zurückgesetzt",
      description: "Standard-Farben wurden wiederhergestellt.",
      variant: "info",
    });
  }, [showToast]);

  const loginWithEmail = useCallback(
    async ({
      email,
      password = "",
      name,
      bundesland = "Nordrhein-Westfalen",
      schulform = "Gymnasium",
      klassenstufe = "12. Klasse (J1 / Q1)",
      isRegister = false,
    }: {
      email: string;
      password?: string;
      name?: string;
      bundesland?: Bundesland;
      schulform?: Schulform;
      klassenstufe?: Klassenstufe;
      isRegister?: boolean;
    }): Promise<AuthActionResult> => {
      const supabase = getSupabaseClient();

      if (isSupabaseConfigured && supabase) {
        if (isRegister) {
          const cleanName =
            name?.trim() ||
            email
              .split("@")[0]
              .replace(/[._-]/g, " ")
              .replace(/\b\w/g, (c) => c.toUpperCase());

          const { emailTaken, nameTaken } = await checkSignupAvailabilityInSupabase(
            email,
            cleanName
          );
          if (emailTaken) {
            return { error: "Diese E-Mail-Adresse wurde schon verwendet." };
          }
          if (nameTaken) {
            return { error: "Dieser Name / Benutzername ist bereits vergeben." };
          }

          const { data, error } = await supabase.auth.signUp({
            email: email.trim(),
            password,
            options: {
              emailRedirectTo:
                typeof window !== "undefined"
                  ? `${window.location.origin}/profile`
                  : undefined,
              data: {
                name: cleanName,
                bundesland,
                schulform,
                klassenstufe,
              },
            },
          });

          if (error) {
            const msg = error.message.toLowerCase();
            if (msg.includes("already registered") || msg.includes("already exists")) {
              return { error: "Diese E-Mail-Adresse wurde schon verwendet." };
            }
            if (msg.includes("unique") || msg.includes("profiles_unique_name_lower")) {
              return { error: "Dieser Name / Benutzername ist bereits vergeben." };
            }
            return { error: translateSupabaseAuthError(error.message) };
          }

          // Supabase returns empty identities when email already exists and confirm-email is enabled
          if (data.user?.identities && data.user.identities.length === 0) {
            return { error: "Diese E-Mail-Adresse wurde schon verwendet." };
          }

          if (data.user && !data.session) {
            showToast({
              title: "Bestätigungs-E-Mail gesendet",
              description: "Bitte klicke auf den Link in deinem Postfach.",
              variant: "info",
            });
            return { needsEmailConfirmation: true };
          }

          if (data.user) {
            const bundle = await fetchUserAccountBundle(data.user);
            updateStore((prev) => ({
              ...prev,
              user: bundle.user,
              upvotedIds: bundle.upvotedIds,
              bookmarkedIds: bundle.bookmarkedIds,
              reports: bundle.reports,
            }));
          }

          setIsAuthModalOpen(false);
          showToast({
            title: "Konto erstellt & angemeldet",
            description: `Willkommen bei LernHub DE, ${cleanName}!`,
            variant: "success",
          });
          return {};
        } else {
          const { data, error } = await supabase.auth.signInWithPassword({
            email: email.trim(),
            password,
          });

          if (error) {
            return { error: translateSupabaseAuthError(error.message) };
          }

          if (data.user) {
            const bundle = await fetchUserAccountBundle(data.user);
            updateStore((prev) => ({
              ...prev,
              user: bundle.user,
              upvotedIds: bundle.upvotedIds,
              bookmarkedIds: bundle.bookmarkedIds,
              reports: bundle.reports,
            }));
            setIsAuthModalOpen(false);
            showToast({
              title: "Willkommen zurück!",
              description: `Angemeldet als ${bundle.user.name}.`,
              variant: "success",
            });
          }
          return {};
        }
      }

      // Local fallback mode when Supabase env vars are not configured
      const cleanEmail = email.trim().toLowerCase();
      const accounts = loadLocalAccounts();
      const adminEmailEnv = process.env.NEXT_PUBLIC_ADMIN_EMAIL?.trim().toLowerCase();

      if (isRegister) {
        if (accounts.some((a) => a.email.toLowerCase() === cleanEmail)) {
          return { error: "Diese E-Mail-Adresse wurde schon verwendet." };
        }

        const displayName =
          name?.trim() ||
          email
            .split("@")[0]
            .replace(/[._-]/g, " ")
            .replace(/\b\w/g, (c) => c.toUpperCase());

        if (
          accounts.some(
            (a) => a.name.trim().toLowerCase() === displayName.toLowerCase()
          )
        ) {
          return { error: "Dieser Name / Benutzername ist bereits vergeben." };
        }

        const nextUser: UserProfile = {
          id: `user-${cleanEmail.replace(/[^a-z0-9]/g, "-")}`,
          name: displayName,
          email: email.trim(),
          initials: computeInitials(displayName),
          role: adminEmailEnv && cleanEmail === adminEmailEnv ? "admin" : "student",
          bundesland,
          schulform,
          klassenstufe,
          authProvider: "email",
          joinedAt: new Date().toISOString(),
          bio: "Mitglied bei LernHub DE",
        };

        saveLocalAccounts([
          ...accounts,
          { email: cleanEmail, name: displayName, password, profile: nextUser },
        ]);

        updateStore((prev) => ({ ...prev, user: nextUser }));
        setIsAuthModalOpen(false);
        showToast({
          title: "Konto erstellt & angemeldet",
          description: `Angemeldet als ${nextUser.name}.`,
          variant: "success",
        });
        return {};
      } else {
        const matched = accounts.find((a) => a.email.toLowerCase() === cleanEmail);
        if (!matched) {
          return {
            error:
              "Kein Konto mit dieser E-Mail-Adresse gefunden. Bitte registriere dich zuerst.",
          };
        }
        if (matched.password !== password) {
          return { error: "E-Mail oder Passwort ist falsch." };
        }

        const loggedUser: UserProfile = {
          ...matched.profile,
          role:
            adminEmailEnv && cleanEmail === adminEmailEnv
              ? "admin"
              : matched.profile.role ?? "student",
        };

        updateStore((prev) => ({ ...prev, user: loggedUser }));
        setIsAuthModalOpen(false);
        showToast({
          title: "Willkommen zurück!",
          description: `Angemeldet als ${loggedUser.name}.`,
          variant: "success",
        });
        return {};
      }
    },
    [showToast]
  );

  const logout = useCallback(async () => {
    const supabase = getSupabaseClient();
    if (isSupabaseConfigured && supabase) {
      await supabase.auth.signOut();
    }
    updateStore((prev) => ({
      ...prev,
      user: null,
      upvotedIds: isSupabaseConfigured ? [] : prev.upvotedIds,
      bookmarkedIds: isSupabaseConfigured ? [] : prev.bookmarkedIds,
      reports: isSupabaseConfigured ? [] : prev.reports,
    }));
    showToast({
      title: "Abgemeldet",
      description: "Du kannst dich jederzeit wieder anmelden.",
      variant: "info",
    });
  }, [showToast]);

  const updateProfile = useCallback(
    async (
      updates: Partial<
        Pick<UserProfile, "name" | "bundesland" | "schulform" | "klassenstufe" | "bio">
      >
    ): Promise<boolean> => {
      const current = getClientSnapshot().user;
      if (!current) return false;

      const nextName = updates.name?.trim() || current.name;
      const nextInitials = computeInitials(nextName);

      if (isSupabaseConfigured) {
        if (nextName.toLowerCase() !== current.name.trim().toLowerCase()) {
          const available = await checkUsernameAvailableInSupabase(nextName, current.id);
          if (!available) {
            showToast({
              title: "Name bereits vergeben",
              description: "Dieser Name / Benutzername ist bereits vergeben.",
              variant: "error",
            });
            return false;
          }
        }

        try {
          await updateProfileInSupabase(current.id, {
            ...updates,
            name: nextName,
            initials: nextInitials,
          });
        } catch (err) {
          showToast({
            title: "Fehler beim Speichern",
            description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
            variant: "error",
          });
          return false;
        }
      } else {
        const accounts = loadLocalAccounts();
        const duplicate = accounts.some(
          (a) =>
            a.email.toLowerCase() !== current.email.toLowerCase() &&
            a.name.trim().toLowerCase() === nextName.toLowerCase()
        );
        if (duplicate) {
          showToast({
            title: "Name bereits vergeben",
            description: "Dieser Name / Benutzername ist bereits vergeben.",
            variant: "error",
          });
          return false;
        }

        const updatedProfile: UserProfile = {
          ...current,
          ...updates,
          name: nextName,
          initials: nextInitials,
        };
        saveLocalAccounts(
          accounts.map((a) =>
            a.email.toLowerCase() === current.email.toLowerCase()
              ? { ...a, name: nextName, profile: updatedProfile }
              : a
          )
        );
      }

      updateStore((prev) => {
        if (!prev.user) return prev;
        return {
          ...prev,
          user: {
            ...prev.user,
            ...updates,
            name: nextName,
            initials: nextInitials,
          },
        };
      });

      showToast({
        title: "Profil aktualisiert",
        description: "Deine Änderungen wurden gespeichert.",
        variant: "success",
      });
      return true;
    },
    [showToast]
  );

  const toggleUpvote = useCallback(
    async (materialId: string) => {
      const current = getClientSnapshot();

      if (isSupabaseConfigured) {
        if (!current.user) {
          showToast({
            title: "Anmeldung erforderlich",
            description: "Bitte melde dich an, um Lernzettel zu bewerten.",
            variant: "info",
          });
          setIsAuthModalOpen(true);
          return;
        }
        try {
          const result = await toggleUpvoteInSupabase(materialId);
          updateStore((prev) => ({
            ...prev,
            upvotedIds: result.upvoted
              ? [...new Set([...prev.upvotedIds, materialId])]
              : prev.upvotedIds.filter((id) => id !== materialId),
            materials: prev.materials.map((m) =>
              m.id === materialId ? { ...m, upvotes: result.newCount } : m
            ),
          }));
          if (result.upvoted) {
            showToast({
              title: "Als hilfreich markiert",
              description: "Dein Upvote unterstützt die Autorin / den Autor.",
              variant: "success",
            });
          }
        } catch (err) {
          showToast({
            title: "Upvote fehlgeschlagen",
            description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
            variant: "error",
          });
        }
        return;
      }

      const alreadyUpvoted = current.upvotedIds.includes(materialId);

      updateStore((prev) => ({
        ...prev,
        upvotedIds: alreadyUpvoted
          ? prev.upvotedIds.filter((id) => id !== materialId)
          : [...prev.upvotedIds, materialId],
        materials: prev.materials.map((m) =>
          m.id === materialId
            ? { ...m, upvotes: Math.max(0, m.upvotes + (alreadyUpvoted ? -1 : 1)) }
            : m
        ),
      }));

      if (!alreadyUpvoted) {
        showToast({
          title: "Als hilfreich markiert",
          description: "Dein Upvote unterstützt die Autorin / den Autor.",
          variant: "success",
        });
      }
    },
    [showToast]
  );

  const toggleBookmark = useCallback(
    async (materialId: string) => {
      const current = getClientSnapshot();
      const exists = current.bookmarkedIds.includes(materialId);

      if (isSupabaseConfigured) {
        if (!current.user) {
          showToast({
            title: "Anmeldung erforderlich",
            description: "Melde dich an, um Materialien in deiner Merkliste zu speichern.",
            variant: "info",
          });
          setIsAuthModalOpen(true);
          return;
        }
        try {
          await toggleBookmarkInSupabase(current.user.id, materialId, exists);
        } catch (err) {
          showToast({
            title: "Speichern fehlgeschlagen",
            description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
            variant: "error",
          });
          return;
        }
      }

      updateStore((prev) => ({
        ...prev,
        bookmarkedIds: exists
          ? prev.bookmarkedIds.filter((id) => id !== materialId)
          : [...prev.bookmarkedIds, materialId],
      }));

      showToast({
        title: exists ? "Aus Merkliste entfernt" : "In Merkliste gespeichert",
        description: exists
          ? "Der Lernzettel wurde aus deiner Merkliste entfernt."
          : "Du findest das Material jederzeit unter Profil → Merkliste.",
        variant: exists ? "info" : "success",
      });
    },
    [showToast]
  );

  const downloadMaterial = useCallback(
    async (material: StudyMaterial) => {
      let blob: Blob | null = null;
      if (material.storageUrl) {
        const res = await fetch(material.storageUrl);
        if (res.ok) {
          blob = await res.blob();
        }
      }
      if (!blob && material.hasUploadedBlob) {
        const stored = await getUploadedBlob(material.id);
        if (stored?.blob) {
          blob = stored.blob;
        }
      }
      if (!blob) {
        blob = await generateMaterialDownloadBlob(material);
      }

      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = material.fileName;
      document.body.appendChild(anchor);
      anchor.click();
      document.body.removeChild(anchor);
      setTimeout(() => URL.revokeObjectURL(url), 1500);

      let updatedDownloads = material.downloads + 1;
      if (isSupabaseConfigured) {
        const serverCount = await incrementDownloadInSupabase(material.id);
        if (serverCount !== null) {
          updatedDownloads = serverCount;
        }
      }

      updateStore((prev) => ({
        ...prev,
        materials: prev.materials.map((m) =>
          m.id === material.id ? { ...m, downloads: updatedDownloads } : m
        ),
      }));

      showToast({
        title: "Download gestartet",
        description: `${material.fileName} wird heruntergeladen.`,
        variant: "success",
      });
    },
    [showToast]
  );

  const addMaterial = useCallback(
    async ({ material, file, textPreview }: AddMaterialInput): Promise<StudyMaterial> => {
      const activeUser = getClientSnapshot().user;
      if (!activeUser) {
        throw new Error("Anmeldung erforderlich");
      }

      if (isSupabaseConfigured) {
        const created = await uploadMaterialToSupabase({
          material,
          file,
          textPreview,
          user: activeUser,
        });

        updateStore((prev) => ({
          ...prev,
          materials: [created, ...prev.materials],
        }));

        showToast({
          title: "Upload erfolgreich! +50 XP",
          description: `„${created.title}“ ist jetzt für alle sichtbar.`,
          variant: "success",
        });

        return created;
      }

      const id = `mat-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;

      let hasUploadedBlob = false;
      if (file) {
        await saveUploadedBlob({
          id,
          blob: file,
          textPreview,
          mimeType: file.type || "application/octet-stream",
          fileName: file.name,
        });
        hasUploadedBlob = true;
      }

      const newEntry: StudyMaterial = {
        ...material,
        id,
        authorId: activeUser.id,
        authorName: activeUser.name,
        authorInitials: activeUser.initials,
        authorSchoolInfo: `${activeUser.schulform} • ${activeUser.bundesland}`,
        upvotes: 1,
        downloads: 0,
        createdAt: new Date().toISOString(),
        hasUploadedBlob,
        markdownContent:
          material.fileType === "md" && textPreview
            ? textPreview
            : material.markdownContent,
      };

      updateStore((prev) => ({
        ...prev,
        materials: [newEntry, ...prev.materials],
        upvotedIds: [...prev.upvotedIds, id],
      }));

      showToast({
        title: "Upload erfolgreich! +50 XP",
        description: `„${newEntry.title}“ ist jetzt für alle sichtbar.`,
        variant: "success",
      });

      return newEntry;
    },
    [showToast]
  );

  const deleteMaterial = useCallback(
    async (materialId: string) => {
      const snapshot = getClientSnapshot();
      const target = snapshot.materials.find((m) => m.id === materialId);
      const currentUser = snapshot.user;

      if (
        target &&
        currentUser &&
        target.authorId !== currentUser.id &&
        currentUser.role !== "admin"
      ) {
        showToast({
          title: "Keine Berechtigung",
          description: "Du kannst nur deine eigenen Dateien löschen.",
          variant: "error",
        });
        return;
      }

      try {
        if (isSupabaseConfigured && target) {
          await deleteMaterialFromSupabase(target);
        } else {
          await deleteUploadedBlob(materialId);
        }
      } catch (err) {
        showToast({
          title: "Löschen fehlgeschlagen",
          description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
          variant: "error",
        });
        return;
      }

      updateStore((prev) => ({
        ...prev,
        materials: prev.materials.filter((m) => m.id !== materialId),
        bookmarkedIds: prev.bookmarkedIds.filter((id) => id !== materialId),
        comments: prev.comments.filter((c) => c.materialId !== materialId),
        reports: prev.reports.filter((r) => r.materialId !== materialId),
      }));

      showToast({
        title: "Lernzettel gelöscht",
        description: "Die Datei und alle zugehörigen Daten wurden entfernt.",
        variant: "info",
      });
    },
    [showToast]
  );

  const deleteComment = useCallback(
    async (commentId: string) => {
      try {
        if (isSupabaseConfigured) {
          await deleteCommentFromSupabase(commentId);
        }
      } catch (err) {
        showToast({
          title: "Kommentar konnte nicht gelöscht werden",
          description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
          variant: "error",
        });
        return;
      }

      updateStore((prev) => ({
        ...prev,
        comments: prev.comments.filter((c) => c.id !== commentId),
      }));

      showToast({
        title: "Kommentar gelöscht",
        variant: "info",
      });
    },
    [showToast]
  );

  const resolveReport = useCallback(
    async (reportId: string) => {
      try {
        if (isSupabaseConfigured) {
          await resolveReportInSupabase(reportId);
        }
      } catch (err) {
        showToast({
          title: "Aktion fehlgeschlagen",
          description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
          variant: "error",
        });
        return;
      }

      updateStore((prev) => ({
        ...prev,
        reports: prev.reports.map((r) =>
          r.id === reportId ? { ...r, status: "resolved" } : r
        ),
      }));

      showToast({
        title: "Meldung als erledigt markiert",
        variant: "success",
      });
    },
    [showToast]
  );

  const deleteReport = useCallback(
    async (reportId: string) => {
      try {
        if (isSupabaseConfigured) {
          await deleteReportInSupabase(reportId);
        }
      } catch (err) {
        showToast({
          title: "Löschen fehlgeschlagen",
          description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
          variant: "error",
        });
        return;
      }

      updateStore((prev) => ({
        ...prev,
        reports: prev.reports.filter((r) => r.id !== reportId),
      }));

      showToast({
        title: "Meldung entfernt",
        variant: "info",
      });
    },
    [showToast]
  );

  const addComment = useCallback(
    async ({
      materialId,
      content,
      type,
    }: {
      materialId: string;
      content: string;
      type: MaterialComment["type"];
    }) => {
      const currentUser = getClientSnapshot().user;

      if (isSupabaseConfigured) {
        if (!currentUser) {
          showToast({
            title: "Anmeldung erforderlich",
            description: "Melde dich an, um Kommentare oder Korrekturen zu schreiben.",
            variant: "info",
          });
          setIsAuthModalOpen(true);
          return;
        }
        try {
          const created = await createCommentInSupabase({
            materialId,
            content,
            type,
            user: currentUser,
          });
          updateStore((prev) => ({
            ...prev,
            comments: [created, ...prev.comments],
          }));
          showToast({
            title: "Kommentar veröffentlicht",
            description: "Vielen Dank für deinen Beitrag zur Community!",
            variant: "success",
          });
        } catch (err) {
          showToast({
            title: "Kommentar fehlgeschlagen",
            description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
            variant: "error",
          });
        }
        return;
      }

      const activeUser = currentUser ?? {
        id: "guest-student",
        name: "Gast-Schüler*in",
        initials: "GS",
      };

      const newComment: MaterialComment = {
        id: `com-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        materialId,
        authorId: activeUser.id,
        authorName: activeUser.name,
        authorInitials: activeUser.initials,
        type,
        content: content.trim(),
        createdAt: new Date().toISOString(),
      };

      updateStore((prev) => ({
        ...prev,
        comments: [newComment, ...prev.comments],
      }));

      showToast({
        title: "Kommentar veröffentlicht",
        description: "Vielen Dank für deinen Beitrag zur Community!",
        variant: "success",
      });
    },
    [showToast]
  );

  const submitReport = useCallback(
    async ({
      materialId,
      reason,
      details,
    }: {
      materialId: string;
      reason: ReportReason;
      details: string;
    }) => {
      const activeUser = getClientSnapshot().user;

      if (isSupabaseConfigured) {
        try {
          await createReportInSupabase({
            materialId,
            reason,
            details,
            reporterId: activeUser?.id,
          });
        } catch (err) {
          showToast({
            title: "Meldung fehlgeschlagen",
            description: err instanceof Error ? err.message : "Bitte erneut versuchen.",
            variant: "error",
          });
          return;
        }
      }

      const newReport: MaterialReport = {
        id: `rep-${Date.now()}`,
        materialId,
        reason,
        details: details.trim(),
        createdAt: new Date().toISOString(),
        reporterId: activeUser?.id,
        status: "open",
      };

      updateStore((prev) => ({
        ...prev,
        reports: [newReport, ...prev.reports],
      }));

      showToast({
        title: "Meldung eingegangen",
        description: "Unser Moderationsteam prüft den gemeldeten Inhalt zeitnah.",
        variant: "info",
      });
    },
    [showToast]
  );

  const gamification = useMemo(
    () =>
      computeUserGamification(
        store.user,
        store.materials,
        store.comments,
        store.bookmarkedIds,
        store.upvotedIds
      ),
    [
      store.bookmarkedIds,
      store.comments,
      store.materials,
      store.upvotedIds,
      store.user,
    ]
  );

  const value: AppContextValue = {
    isHydrated,
    isBackendConnected: isSupabaseConfigured,
    theme: store.themeConfig.mode,
    themeConfig: store.themeConfig,
    toggleTheme,
    setThemeMode,
    updateThemeConfig,
    resetThemeConfig,
    materials: store.materials,
    comments: store.comments,
    upvotedIds: store.upvotedIds,
    bookmarkedIds: store.bookmarkedIds,
    reports: store.reports,
    user: store.user,
    gamification,
    isAuthModalOpen,
    openAuthModal: () => setIsAuthModalOpen(true),
    closeAuthModal: () => setIsAuthModalOpen(false),
    loginWithEmail,
    logout,
    updateProfile,
    toggleUpvote,
    toggleBookmark,
    downloadMaterial,
    addMaterial,
    deleteMaterial,
    addComment,
    deleteComment,
    submitReport,
    resolveReport,
    deleteReport,
    showToast,
  };

  return (
    <AppContext.Provider value={value}>
      {children}

      {/* Toast Container */}
      <div
        aria-live="polite"
        className="fixed bottom-4 right-4 z-[100] flex max-w-sm flex-col gap-2.5 sm:bottom-6 sm:right-6"
      >
        {toasts.map((toast) => {
          const isSuccess = toast.variant === "success";
          const isError = toast.variant === "error";
          return (
            <div
              key={toast.id}
              className="flex items-start gap-3 rounded-xl border border-[var(--border-subtle)] bg-[var(--bg-card)] px-4 py-3 shadow-2xl shadow-black/30 backdrop-blur-md transition-all"
            >
              {isSuccess ? (
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
              ) : isError ? (
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-400" />
              ) : (
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-[var(--text-primary)]">
                  {toast.title}
                </p>
                {toast.description && (
                  <p className="mt-0.5 text-xs text-[var(--text-muted)]">
                    {toast.description}
                  </p>
                )}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(toast.id)}
                className="rounded-md p-1 text-[var(--text-muted)] transition hover:bg-[var(--bg-muted)] hover:text-[var(--text-primary)] cursor-pointer"
                aria-label="Benachrichtigung schließen"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          );
        })}
      </div>
    </AppContext.Provider>
  );
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error("useApp muss innerhalb von AppProvider verwendet werden.");
  }
  return ctx;
}
