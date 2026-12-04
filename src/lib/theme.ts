export type ThemeMode = "dark" | "light";

export interface CustomThemeConfig {
  mode: ThemeMode;
  primaryColor: string;
  secondaryColor: string;
  backgroundColor: string | null;
  cardColor: string | null;
}

export const THEME_STORAGE_KEY = "lernhub_theme_config_v1";
export const LEGACY_THEME_KEY = "lernhub_theme_v1";
export const LEGACY_ACCENT_KEY = "lernhub_accent_v1";

export const DEFAULT_THEME_CONFIG: CustomThemeConfig = {
  mode: "dark",
  primaryColor: "#8b5cf6",
  secondaryColor: "#6366f1",
  backgroundColor: null,
  cardColor: null,
};

export interface ThemePreset {
  id: string;
  label: string;
  primaryColor: string;
  secondaryColor: string;
}

export const THEME_PRESETS: ThemePreset[] = [
  {
    id: "violet",
    label: "Violett & Indigo",
    primaryColor: "#8b5cf6",
    secondaryColor: "#6366f1",
  },
  {
    id: "ocean",
    label: "Ozeanblau",
    primaryColor: "#0ea5e9",
    secondaryColor: "#2563eb",
  },
  {
    id: "emerald",
    label: "Smaragd",
    primaryColor: "#10b981",
    secondaryColor: "#0d9488",
  },
  {
    id: "amber",
    label: "Bernstein",
    primaryColor: "#f59e0b",
    secondaryColor: "#ea580c",
  },
  {
    id: "rose",
    label: "Rosé",
    primaryColor: "#f43f5e",
    secondaryColor: "#db2777",
  },
];

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

export function normalizeHex(value: string, fallback: string): string {
  const trimmed = value.trim();
  if (isValidHexColor(trimmed)) return trimmed.toLowerCase();
  return fallback;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

export function isLightHex(hex: string): boolean {
  if (!isValidHexColor(hex)) return false;
  const { r, g, b } = hexToRgb(hex);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6;
}

export function mixHex(hexA: string, hexB: string, weightA: number): string {
  if (!isValidHexColor(hexA) || !isValidHexColor(hexB)) return hexA;
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const w = Math.max(0, Math.min(1, weightA));
  const r = Math.round(a.r * w + b.r * (1 - w));
  const g = Math.round(a.g * w + b.g * (1 - w));
  const bl = Math.round(a.b * w + b.b * (1 - w));
  return `#${((1 << 24) + (r << 16) + (g << 8) + bl).toString(16).slice(1)}`;
}

export function hexWithAlpha(hex: string, alpha: number): string {
  if (!isValidHexColor(hex)) return `rgba(139, 92, 246, ${alpha})`;
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function applyThemeToDocument(config: CustomThemeConfig): void {
  if (typeof document === "undefined") return;

  const root = document.documentElement;
  const primary = normalizeHex(config.primaryColor, DEFAULT_THEME_CONFIG.primaryColor);
  const secondary = normalizeHex(
    config.secondaryColor,
    DEFAULT_THEME_CONFIG.secondaryColor
  );

  const customBg =
    config.backgroundColor && isValidHexColor(config.backgroundColor)
      ? config.backgroundColor.toLowerCase()
      : null;
  const customCard =
    config.cardColor && isValidHexColor(config.cardColor)
      ? config.cardColor.toLowerCase()
      : null;

  const effectiveIsDark = customBg ? !isLightHex(customBg) : config.mode === "dark";
  root.classList.toggle("dark", effectiveIsDark);

  const style = root.style;

  // Primary Color & derived shades
  const primaryContrast = isLightHex(primary) ? "#0f172a" : "#ffffff";
  style.setProperty("--accent", primary);
  style.setProperty(
    "--accent-hover",
    effectiveIsDark ? mixHex(primary, "#ffffff", 0.82) : mixHex(primary, "#000000", 0.85)
  );
  style.setProperty("--accent-soft", hexWithAlpha(primary, effectiveIsDark ? 0.15 : 0.11));
  style.setProperty("--accent-foreground", primaryContrast);

  style.setProperty("--color-violet-200", mixHex(primary, "#ffffff", 0.35));
  style.setProperty("--color-violet-300", mixHex(primary, "#ffffff", 0.58));
  style.setProperty("--color-violet-400", mixHex(primary, "#ffffff", 0.78));
  style.setProperty("--color-violet-500", primary);
  style.setProperty("--color-violet-600", primary);
  style.setProperty("--color-violet-700", mixHex(primary, "#000000", 0.75));
  style.setProperty("--color-purple-300", mixHex(primary, "#ffffff", 0.58));
  style.setProperty("--color-purple-600", primary);

  // Secondary Color & derived shades
  style.setProperty("--secondary", secondary);
  style.setProperty(
    "--secondary-soft",
    hexWithAlpha(secondary, effectiveIsDark ? 0.16 : 0.11)
  );
  style.setProperty("--color-indigo-300", mixHex(secondary, "#ffffff", 0.55));
  style.setProperty("--color-indigo-400", mixHex(secondary, "#ffffff", 0.78));
  style.setProperty("--color-indigo-500", secondary);
  style.setProperty("--color-indigo-600", secondary);
  style.setProperty("--color-indigo-700", mixHex(secondary, "#000000", 0.75));

  // Optional Custom Background Color
  if (customBg) {
    const bgLight = isLightHex(customBg);
    style.setProperty("--bg-base", customBg);
    style.setProperty(
      "--bg-elevated",
      bgLight ? mixHex(customBg, "#ffffff", 0.5) : mixHex(customBg, "#ffffff", 0.94)
    );
    style.setProperty(
      "--bg-muted",
      bgLight ? mixHex(customBg, "#0f172a", 0.93) : mixHex(customBg, "#ffffff", 0.9)
    );
    style.setProperty(
      "--border-subtle",
      bgLight ? mixHex(customBg, "#0f172a", 0.86) : mixHex(customBg, "#ffffff", 0.85)
    );
    style.setProperty(
      "--border-strong",
      bgLight ? mixHex(customBg, "#0f172a", 0.76) : mixHex(customBg, "#ffffff", 0.76)
    );
    style.setProperty("--text-primary", bgLight ? "#0f172a" : "#f1f5f9");
    style.setProperty("--text-secondary", bgLight ? "#334155" : "#cbd5e1");
    style.setProperty("--text-muted", bgLight ? "#64748b" : "#94a3b8");

    if (!customCard) {
      style.setProperty(
        "--bg-card",
        bgLight ? mixHex(customBg, "#ffffff", 0.35) : mixHex(customBg, "#ffffff", 0.94)
      );
    }
  } else {
    style.removeProperty("--bg-base");
    style.removeProperty("--bg-elevated");
    style.removeProperty("--bg-muted");
    style.removeProperty("--border-subtle");
    style.removeProperty("--border-strong");
    style.removeProperty("--text-primary");
    style.removeProperty("--text-secondary");
    style.removeProperty("--text-muted");
    if (!customCard) {
      style.removeProperty("--bg-card");
    }
  }

  // Optional Custom Card Surface Color
  if (customCard) {
    style.setProperty("--bg-card", customCard);
  } else if (!customBg) {
    style.removeProperty("--bg-card");
  }
}

/**
 * Generates an inline script string executed before hydration in <head>
 * so custom colors and dark/light mode load without visual flash.
 */
export function getThemeInitInlineScript(): string {
  return `(function(){try{var raw=localStorage.getItem("${THEME_STORAGE_KEY}");if(!raw){var lt=localStorage.getItem("${LEGACY_THEME_KEY}");if(lt==="light"||lt==="dark"){raw=JSON.stringify({mode:lt,primaryColor:"#8b5cf6",secondaryColor:"#6366f1",backgroundColor:null,cardColor:null})}}if(!raw)return;var c=JSON.parse(raw);var r=document.documentElement;var s=r.style;function isL(h){if(!/^#[0-9a-fA-F]{6}$/.test(h||""))return false;var n=parseInt(h.slice(1),16);return (0.299*((n>>16)&255)+0.587*((n>>8)&255)+0.114*(n&255))/255>0.6}function mx(a,b,w){var na=parseInt(a.slice(1),16),nb=parseInt(b.slice(1),16);var rr=Math.round(((na>>16)&255)*w+((nb>>16)&255)*(1-w));var gg=Math.round(((na>>8)&255)*w+((nb>>8)&255)*(1-w));var bb=Math.round((na&255)*w+(nb&255)*(1-w));return "#"+((1<<24)+(rr<<16)+(gg<<8)+bb).toString(16).slice(1)}function al(h,o){var n=parseInt(h.slice(1),16);return "rgba("+((n>>16)&255)+","+((n>>8)&255)+","+(n&255)+","+o+")"}var bg=/^#[0-9a-fA-F]{6}$/.test(c.backgroundColor||"")?c.backgroundColor:null;var cd=/^#[0-9a-fA-F]{6}$/.test(c.cardColor||"")?c.cardColor:null;var dk=bg?!isL(bg):c.mode!=="light";r.classList.toggle("dark",dk);var p=/^#[0-9a-fA-F]{6}$/.test(c.primaryColor||"")?c.primaryColor:"#8b5cf6";var sc=/^#[0-9a-fA-F]{6}$/.test(c.secondaryColor||"")?c.secondaryColor:"#6366f1";s.setProperty("--accent",p);s.setProperty("--accent-hover",dk?mx(p,"#ffffff",0.82):mx(p,"#000000",0.85));s.setProperty("--accent-soft",al(p,dk?0.15:0.11));s.setProperty("--accent-foreground",isL(p)?"#0f172a":"#ffffff");s.setProperty("--color-violet-200",mx(p,"#ffffff",0.35));s.setProperty("--color-violet-300",mx(p,"#ffffff",0.58));s.setProperty("--color-violet-400",mx(p,"#ffffff",0.78));s.setProperty("--color-violet-500",p);s.setProperty("--color-violet-600",p);s.setProperty("--color-violet-700",mx(p,"#000000",0.75));s.setProperty("--color-purple-300",mx(p,"#ffffff",0.58));s.setProperty("--color-purple-600",p);s.setProperty("--secondary",sc);s.setProperty("--secondary-soft",al(sc,dk?0.16:0.11));s.setProperty("--color-indigo-300",mx(sc,"#ffffff",0.55));s.setProperty("--color-indigo-400",mx(sc,"#ffffff",0.78));s.setProperty("--color-indigo-500",sc);s.setProperty("--color-indigo-600",sc);s.setProperty("--color-indigo-700",mx(sc,"#000000",0.75));if(bg){var bl=isL(bg);s.setProperty("--bg-base",bg);s.setProperty("--bg-elevated",bl?mx(bg,"#ffffff",0.5):mx(bg,"#ffffff",0.94));s.setProperty("--bg-muted",bl?mx(bg,"#0f172a",0.93):mx(bg,"#ffffff",0.9));s.setProperty("--border-subtle",bl?mx(bg,"#0f172a",0.86):mx(bg,"#ffffff",0.85));s.setProperty("--border-strong",bl?mx(bg,"#0f172a",0.76):mx(bg,"#ffffff",0.76));s.setProperty("--text-primary",bl?"#0f172a":"#f1f5f9");s.setProperty("--text-secondary",bl?"#334155":"#cbd5e1");s.setProperty("--text-muted",bl?"#64748b":"#94a3b8");if(!cd){s.setProperty("--bg-card",bl?mx(bg,"#ffffff",0.35):mx(bg,"#ffffff",0.94))}}if(cd){s.setProperty("--bg-card",cd)}}catch(e){}})();`;
}
