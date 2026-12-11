import type { ThemeTokenMap } from "./tokens";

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

// Token names, defaults and value validation live in ./tokens (the foundation layer).
// Re-exported here for compatibility with existing imports from contracts/themes.
export {
  COLOR_TOKENS, FONT_TOKENS, SHADOW_TOKENS, NUMERIC_TOKENS,
  THEME_TOKEN_NAMES, DEFAULT_TOKENS_LIGHT, DEFAULT_TOKENS_DARK,
  TOKEN_SCHEMA_VERSION, TOKENS_BY_ROLE,
  createTokenValueValidation,
  findCircularTokenReferences, validateTokenOverrides,
  type ThemeTokenMap, type ThemeTokenName,
} from "./tokens";

export interface ThemeDefinition {
  schemaVersion: 1;
  id: string;
  name: string;
  /** Optional parent theme id. Resolution merges ancestor tokens root-to-leaf;
   *  the exported/resolved form never carries this field. */
  extends?: string;
  tokens: {
    light: ThemeTokenMap;
    dark: ThemeTokenMap;
    shared: ThemeTokenMap;
  };
}

