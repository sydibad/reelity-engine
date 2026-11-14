"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

// ---------------------------------------------------------------------------
// Theme config
// ---------------------------------------------------------------------------

export interface ThemeConfig {
  accent: string;        // hex color
  sidebarDensity: "compact" | "default" | "spacious";
  fontSize: "small" | "default" | "large";
  borderRadius: "sharp" | "subtle" | "rounded";
  showNoise: boolean;
  /** Strength of the ambient colour behind the glass. */
  ambient: "off" | "subtle" | "strong";
}

export const DEFAULT_THEME: ThemeConfig = {
  accent: "#ff4d2e",
  sidebarDensity: "default",
  fontSize: "default",
  borderRadius: "subtle",
  showNoise: true,
  ambient: "subtle",
};

export const ACCENT_PRESETS: Array<{ name: string; hex: string }> = [
  { name: "Reelity Red", hex: "#ff4d2e" },
  { name: "Electric Blue", hex: "#3b82f6" },
  { name: "Emerald", hex: "#10b981" },
  { name: "Violet", hex: "#8b5cf6" },
  { name: "Amber", hex: "#f59e0b" },
  { name: "Rose", hex: "#f43f5e" },
  { name: "Cyan", hex: "#06b6d4" },
  { name: "Lime", hex: "#84cc16" },
  { name: "Fuchsia", hex: "#d946ef" },
  { name: "Slate", hex: "#64748b" },
];

const STORAGE_KEY = "reelity-theme";

// ---------------------------------------------------------------------------
// Color math: derive dim, hover, and selection colors from the accent
// ---------------------------------------------------------------------------

function hexToRgb(hex: string): [number, number, number] {
  const h = hex.replace("#", "");
  return [
    parseInt(h.slice(0, 2), 16),
    parseInt(h.slice(2, 4), 16),
    parseInt(h.slice(4, 6), 16),
  ];
}

function rgbToHex(r: number, g: number, b: number) {
  return (
    "#" +
    [r, g, b].map((x) => Math.round(Math.max(0, Math.min(255, x))).toString(16).padStart(2, "0")).join("")
  );
}

function darken(hex: string, pct: number) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r * (1 - pct), g * (1 - pct), b * (1 - pct));
}

function lighten(hex: string, pct: number) {
  const [r, g, b] = hexToRgb(hex);
  return rgbToHex(r + (255 - r) * pct, g + (255 - g) * pct, b + (255 - b) * pct);
}

// ---------------------------------------------------------------------------
// CSS variable injection
// ---------------------------------------------------------------------------

function applyTheme(cfg: ThemeConfig) {
  const root = document.documentElement;
  const [r, g, b] = hexToRgb(cfg.accent);

  root.style.setProperty("--color-accent", cfg.accent);
  root.style.setProperty("--color-accent-dim", darken(cfg.accent, 0.45));
  root.style.setProperty("--color-accent-hover", lighten(cfg.accent, 0.15));
  root.style.setProperty("--color-accent-rgb", `${r}, ${g}, ${b}`);

  // Font size
  const fs = { small: "13px", default: "14px", large: "15px" }[cfg.fontSize];
  root.style.setProperty("--base-font-size", fs);

  // Border radius — drives the whole glass scale, not just `--radius`, so the
  // Customize control still has a visible effect on every surface. "sharp"
  // intentionally keeps the glass *material* (fill, edge, shadow, blur) and
  // only squares the corners; it does not revert to the old flat look.
  const scale = {
    sharp: { xs: "2px", sm: "3px", md: "4px", lg: "6px", xl: "8px" },
    subtle: { xs: "6px", sm: "10px", md: "14px", lg: "18px", xl: "24px" },
    rounded: { xs: "10px", sm: "14px", md: "20px", lg: "26px", xl: "34px" },
  }[cfg.borderRadius];
  root.style.setProperty("--radius", scale.sm);
  root.style.setProperty("--glass-radius", scale.lg);
  root.style.setProperty("--radius-xs", scale.xs);
  root.style.setProperty("--radius-sm", scale.sm);
  root.style.setProperty("--radius-md", scale.md);
  root.style.setProperty("--radius-lg", scale.lg);
  root.style.setProperty("--radius-xl", scale.xl);

  // Ambient glow strength. Multiplies the aurora's alpha, so "off" removes the
  // colour wash entirely and leaves the flat backdrop.
  const amb = { off: "0", subtle: "1", strong: "1.7" }[cfg.ambient];
  root.style.setProperty("--ambient-opacity", amb);

  // Noise overlay
  const noise = document.querySelector(".noise-overlay") as HTMLElement | null;
  if (noise) noise.style.display = cfg.showNoise ? "" : "none";
}

// ---------------------------------------------------------------------------
// Context
// ---------------------------------------------------------------------------

interface ThemeCtx {
  theme: ThemeConfig;
  setTheme: (t: ThemeConfig) => void;
  update: <K extends keyof ThemeConfig>(key: K, val: ThemeConfig[K]) => void;
  reset: () => void;
}

const Ctx = createContext<ThemeCtx>({
  theme: DEFAULT_THEME,
  setTheme: () => {},
  update: () => {},
  reset: () => {},
});

export function useTheme() {
  return useContext(Ctx);
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [theme, setThemeState] = useState<ThemeConfig>(DEFAULT_THEME);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as Partial<ThemeConfig>;
        const merged = { ...DEFAULT_THEME, ...parsed };
        setThemeState(merged);
        applyTheme(merged);
      }
    } catch {
      /* first visit */
    }
    setMounted(true);
  }, []);

  const setTheme = useCallback((t: ThemeConfig) => {
    setThemeState(t);
    applyTheme(t);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(t));
    } catch {
      /* private mode */
    }
  }, []);

  const update = useCallback(
    <K extends keyof ThemeConfig>(key: K, val: ThemeConfig[K]) => {
      setTheme({ ...theme, [key]: val });
    },
    [theme, setTheme]
  );

  const reset = useCallback(() => setTheme(DEFAULT_THEME), [setTheme]);

  // SSR: apply after mount
  useEffect(() => {
    if (mounted) applyTheme(theme);
  }, [mounted, theme]);

  return <Ctx.Provider value={{ theme, setTheme, update, reset }}>{children}</Ctx.Provider>;
}
