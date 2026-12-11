
export const THEME_MODE_VALUES = ["light", "dark", "system"] as const;
export type ThemeMode = (typeof THEME_MODE_VALUES)[number];
export type ResolvedThemeMode = "light" | "dark";

export interface ThemePresetOption {
  label: string;
  value: string;
  primary: { light: string; dark: string };
}

export const THEME_PRESET_OPTIONS = [
  { label: "Default", value: "default", primary: { light: "oklch(0.205 0 0)", dark: "oklch(0.922 0 0)" } },
  { label: "Brutalist", value: "brutalist", primary: { light: "oklch(0.6489 0.237 26.9728)", dark: "oklch(0.7044 0.1872 23.1858)" } },
  { label: "Soft Pop", value: "soft-pop", primary: { light: "oklch(0.5106 0.2301 276.9656)", dark: "oklch(0.6801 0.1583 276.9349)" } },
  { label: "Tangerine", value: "tangerine", primary: { light: "oklch(0.64 0.17 36.44)", dark: "oklch(0.64 0.17 36.44)" } },
] as const satisfies readonly ThemePresetOption[];

export const THEME_PRESET_VALUES = THEME_PRESET_OPTIONS.map(function (p) { return p.value; });
export type BuiltinThemePresetId = (typeof THEME_PRESET_VALUES)[number];
export type ThemePresetId = BuiltinThemePresetId | (string & {});
/** Upstream compat alias (Studio Admin import name). */
export type ThemePreset = BuiltinThemePresetId;

export const customThemeIds: Set<string> = new Set<string>();
export function registerCustomThemeId(id: string): void { customThemeIds.add(id); }
export function unregisterCustomThemeId(id: string): void { customThemeIds.delete(id); }
export function isCustomThemeId(id: string): boolean { return customThemeIds.has(id); }
export function clearCustomThemeIds(): void { customThemeIds.clear(); }

export const THEME_TOKEN_NAMES = [
  "background", "foreground",
  "card", "card-foreground",
  "popover", "popover-foreground",
  "primary", "primary-foreground",
  "secondary", "secondary-foreground",
  "muted", "muted-foreground",
  "accent", "accent-foreground",
  "destructive",
  "border", "input", "ring",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
  "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground",
  "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
  "success", "success-foreground",
  "warning", "warning-foreground",
  "info", "info-foreground",
  "error", "focus", "selected",
  "radius",
  "shadow-2xs", "shadow-xs", "shadow-sm", "shadow", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl",
  "font-sans", "font-heading", "font-mono",
  "pending", "chart-grid", "chart-axis",
  "chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5",
  "text-scale", "leading", "tracking",
  "motion-duration", "motion-easing", "disabled-opacity",
  "font-weight-normal", "font-weight-medium", "font-weight-semibold", "font-weight-bold",
] as const;
export type ThemeTokenName = (typeof THEME_TOKEN_NAMES)[number];
export type ThemeTokenMap = Partial<Record<ThemeTokenName, string>>;

export interface ThemeDefinition {
  schemaVersion: 1;
  id: string;
  name: string;
  tokens: {
    light: ThemeTokenMap;
    dark: ThemeTokenMap;
    shared: ThemeTokenMap;
  };
}

export const COLOR_TOKENS: readonly string[] = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
  "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground",
  "accent", "accent-foreground", "destructive", "border", "input", "ring",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
  "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground",
  "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
  "success", "success-foreground", "warning", "warning-foreground", "info", "info-foreground",
  "error", "focus", "selected", "pending", "chart-grid", "chart-axis",
  "chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5",
];
export const SHADOW_TOKENS: readonly string[] = ["shadow-2xs", "shadow-xs", "shadow-sm", "shadow", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl"];
export const FONT_TOKENS: readonly string[] = ["font-sans", "font-heading", "font-mono"];
export const NUMERIC_TOKENS: readonly string[] = ["text-scale", "leading", "tracking", "motion-duration", "motion-easing", "disabled-opacity", "font-weight-normal", "font-weight-medium", "font-weight-semibold", "font-weight-bold"];

export const DEFAULT_TOKENS_LIGHT: Record<string, string> = {
  background: "oklch(1 0 0)", foreground: "oklch(0.145 0 0)",
  card: "oklch(1 0 0)", "card-foreground": "oklch(0.145 0 0)",
  popover: "oklch(1 0 0)", "popover-foreground": "oklch(0.145 0 0)",
  primary: "oklch(0.205 0 0)", "primary-foreground": "oklch(0.985 0 0)",
  secondary: "oklch(0.97 0 0)", "secondary-foreground": "oklch(0.205 0 0)",
  muted: "oklch(0.97 0 0)", "muted-foreground": "oklch(0.556 0 0)",
  accent: "oklch(0.97 0 0)", "accent-foreground": "oklch(0.205 0 0)",
  destructive: "oklch(0.577 0.245 27.325)",
  border: "oklch(0.922 0 0)", input: "oklch(0.922 0 0)", ring: "oklch(0.708 0 0)",
  "chart-1": "oklch(0.87 0 0)", "chart-2": "oklch(0.556 0 0)", "chart-3": "oklch(0.439 0 0)", "chart-4": "oklch(0.371 0 0)", "chart-5": "oklch(0.269 0 0)",
  sidebar: "oklch(0.985 0 0)", "sidebar-foreground": "oklch(0.145 0 0)",
  "sidebar-primary": "oklch(0.205 0 0)", "sidebar-primary-foreground": "oklch(0.985 0 0)",
  "sidebar-accent": "oklch(0.97 0 0)", "sidebar-accent-foreground": "oklch(0.205 0 0)",
  "sidebar-border": "oklch(0.922 0 0)", "sidebar-ring": "oklch(0.708 0 0)",
  success: "oklch(0.45 0.13 163.293)", "success-foreground": "oklch(0.985 0 0)",
  warning: "oklch(0.828 0.189 84.429)", "warning-foreground": "oklch(0.21 0.034 264.665)",
  info: "oklch(0.45 0.14 241.966)", "info-foreground": "oklch(0.985 0 0)",
  pending: "oklch(0.45 0.14 241.966)",
  "chart-grid": "oklch(0.922 0 0)", "chart-axis": "oklch(0.556 0 0)",
  "chart-seq-1": "oklch(0.85 0.08 240)", "chart-seq-2": "oklch(0.72 0.12 240)", "chart-seq-3": "oklch(0.6 0.15 240)", "chart-seq-4": "oklch(0.48 0.17 240)", "chart-seq-5": "oklch(0.36 0.18 240)",
  radius: "0.625rem",
  "text-scale": "1", leading: "1.5", tracking: "0em",
  "motion-duration": "200ms", "motion-easing": "ease", "disabled-opacity": "0.5",
  "font-weight-normal": "400", "font-weight-medium": "500", "font-weight-semibold": "600", "font-weight-bold": "700",
};

export const DEFAULT_TOKENS_DARK: Record<string, string> = {
  background: "oklch(0.145 0 0)", foreground: "oklch(0.985 0 0)",
  card: "oklch(0.205 0 0)", "card-foreground": "oklch(0.985 0 0)",
  popover: "oklch(0.205 0 0)", "popover-foreground": "oklch(0.985 0 0)",
  primary: "oklch(0.922 0 0)", "primary-foreground": "oklch(0.205 0 0)",
  secondary: "oklch(0.269 0 0)", "secondary-foreground": "oklch(0.985 0 0)",
  muted: "oklch(0.269 0 0)", "muted-foreground": "oklch(0.708 0 0)",
  accent: "oklch(0.269 0 0)", "accent-foreground": "oklch(0.985 0 0)",
  destructive: "oklch(0.704 0.191 22.216)",
  border: "oklch(1 0 0 / 10%)", input: "oklch(1 0 0 / 15%)", ring: "oklch(0.556 0 0)",
  "chart-1": "oklch(0.87 0 0)", "chart-2": "oklch(0.556 0 0)", "chart-3": "oklch(0.439 0 0)", "chart-4": "oklch(0.371 0 0)", "chart-5": "oklch(0.269 0 0)",
  sidebar: "oklch(0.205 0 0)", "sidebar-foreground": "oklch(0.985 0 0)",
  "sidebar-primary": "oklch(0.488 0.243 264.376)", "sidebar-primary-foreground": "oklch(0.985 0 0)",
  "sidebar-accent": "oklch(0.269 0 0)", "sidebar-accent-foreground": "oklch(0.985 0 0)",
  "sidebar-border": "oklch(1 0 0 / 10%)", "sidebar-ring": "oklch(0.556 0 0)",
  success: "oklch(0.696 0.17 162.48)", "success-foreground": "oklch(0.145 0 0)",
  warning: "oklch(0.769 0.188 70.08)", "warning-foreground": "oklch(0.21 0.034 264.665)",
  info: "oklch(0.68 0.17 237.323)", "info-foreground": "oklch(0.145 0 0)",
  pending: "oklch(0.68 0.17 237.323)",
  "chart-grid": "oklch(1 0 0 / 10%)", "chart-axis": "oklch(0.708 0 0)",
  "chart-seq-1": "oklch(0.88 0.06 240)", "chart-seq-2": "oklch(0.78 0.1 240)", "chart-seq-3": "oklch(0.68 0.13 240)", "chart-seq-4": "oklch(0.58 0.15 240)", "chart-seq-5": "oklch(0.48 0.16 240)",
  radius: "0.625rem",
  "text-scale": "1", leading: "1.5", tracking: "0em",
  "motion-duration": "200ms", "motion-easing": "ease", "disabled-opacity": "0.5",
  "font-weight-normal": "400", "font-weight-medium": "500", "font-weight-semibold": "600", "font-weight-bold": "700",
};
