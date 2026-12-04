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
};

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

    // Migrate legacy theme/accent keys if present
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
  } catch (err) {
    console.warn("LocalStorage konnte nicht aktualisiert werden:", err);
  }

  storeListeners.forEach((listener) => listener());
  return next;
}

const emptySubscribe = () => () => {};

interface AppContextValue {
  isHydrated: boolean;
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
    name?: string;
    bundesland?: Bundesland;
    schulform?: Schulform;
    klassenstufe?: Klassenstufe;
    isRegister?: boolean;
  }) => void;
  logout: () => void;
  updateProfile: (
    updates: Partial<
      Pick<UserProfile, "name" | "bundesland" | "schulform" | "klassenstufe" | "bio">
    >
  ) => void;
  toggleUpvote: (materialId: string) => void;
  toggleBookmark: (materialId: string) => void;
  downloadMaterial: (material: StudyMaterial) => Promise<void>;
  addMaterial: (input: AddMaterialInput) => Promise<StudyMaterial>;
  deleteMaterial: (materialId: string) => Promise<void>;
  addComment: (payload: {
    materialId: string;
    content: string;
    type: MaterialComment["type"];
  }) => void;
  submitReport: (payload: {
    materialId: string;
    reason: ReportReason;
    details: string;
  }) => void;
  showToast: (toast: Omit<ToastMessage, "id">) => void;
}

const AppContext = createContext<AppContextValue | undefined>(undefined);

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "LH";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const isHydrated = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const store = useSyncExternalStore(
    subscribeStore,
    getClientSnapshot,
    getServerSnapshot
  );

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    applyThemeToDocument(store.themeConfig);
  }, [store.themeConfig]);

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
    ({
      email,
      name,
      bundesland = "Nordrhein-Westfalen",
      schulform = "Gymnasium",
      klassenstufe = "12. Klasse (J1 / Q1)",
      isRegister = false,
    }: {
      email: string;
      name?: string;
      bundesland?: Bundesland;
      schulform?: Schulform;
      klassenstufe?: Klassenstufe;
      isRegister?: boolean;
    }) => {
      const displayName =
        name?.trim() ||
        email
          .split("@")[0]
          .replace(/[._-]/g, " ")
          .replace(/\b\w/g, (c) => c.toUpperCase());

      const nextUser: UserProfile = {
        id: `user-${email.toLowerCase().replace(/[^a-z0-9]/g, "-")}`,
        name: displayName,
        email,
        initials: getInitials(displayName),
        bundesland,
        schulform,
        klassenstufe,
        authProvider: "email",
        joinedAt: new Date().toISOString(),
        bio: isRegister
          ? "Mitglied bei LernHub DE"
          : "Angemeldet bei LernHub DE",
      };

      updateStore((prev) => ({ ...prev, user: nextUser }));
      setIsAuthModalOpen(false);
      showToast({
        title: isRegister ? "Konto erstellt & angemeldet" : "Willkommen zurück!",
        description: `Angemeldet als ${nextUser.name}.`,
        variant: "success",
      });
    },
    [showToast]
  );

  const logout = useCallback(() => {
    updateStore((prev) => ({ ...prev, user: null }));
    showToast({
      title: "Abgemeldet",
      description: "Du kannst dich jederzeit wieder anmelden.",
      variant: "info",
    });
  }, [showToast]);

  const updateProfile = useCallback(
    (
      updates: Partial<
        Pick<UserProfile, "name" | "bundesland" | "schulform" | "klassenstufe" | "bio">
      >
    ) => {
      updateStore((prev) => {
        if (!prev.user) return prev;
        const nextName = updates.name?.trim() || prev.user.name;
        return {
          ...prev,
          user: {
            ...prev.user,
            ...updates,
            name: nextName,
            initials: getInitials(nextName),
          },
        };
      });
      showToast({
        title: "Profil aktualisiert",
        description: "Deine Änderungen wurden gespeichert.",
        variant: "success",
      });
    },
    [showToast]
  );

  const toggleUpvote = useCallback(
    (materialId: string) => {
      const current = getClientSnapshot();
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
    (materialId: string) => {
      const current = getClientSnapshot();
      const exists = current.bookmarkedIds.includes(materialId);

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
      if (material.hasUploadedBlob) {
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

      updateStore((prev) => ({
        ...prev,
        materials: prev.materials.map((m) =>
          m.id === material.id ? { ...m, downloads: m.downloads + 1 } : m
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
      await deleteUploadedBlob(materialId);
      updateStore((prev) => ({
        ...prev,
        materials: prev.materials.filter((m) => m.id !== materialId),
        bookmarkedIds: prev.bookmarkedIds.filter((id) => id !== materialId),
      }));

      showToast({
        title: "Lernzettel gelöscht",
        description: "Das Material wurde aus deinem Profil entfernt.",
        variant: "info",
      });
    },
    [showToast]
  );

  const addComment = useCallback(
    ({
      materialId,
      content,
      type,
    }: {
      materialId: string;
      content: string;
      type: MaterialComment["type"];
    }) => {
      const activeUser = getClientSnapshot().user ?? {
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
    ({
      materialId,
      reason,
      details,
    }: {
      materialId: string;
      reason: ReportReason;
      details: string;
    }) => {
      const activeUser = getClientSnapshot().user;
      const newReport: MaterialReport = {
        id: `rep-${Date.now()}`,
        materialId,
        reason,
        details: details.trim(),
        createdAt: new Date().toISOString(),
        reporterId: activeUser?.id,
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
    submitReport,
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
