
import { FONT_IDS, type FontId } from "./fonts";
import { DENSITY_VALUES, LAYOUT_MODE_VALUES, MOTION_VALUES, type ContentLayout, type DensityId, type LayoutId, type MotionPreference, type NavbarStyle, type SidebarCollapsible, type SidebarVariant } from "./layout";
import { THEME_MODE_VALUES, THEME_PRESET_VALUES, customThemeIds, type ThemeMode, type ThemePresetId } from "./themes";

export type { ThemeMode, ThemePresetId, ResolvedThemeMode } from "./themes";
export type { FontId } from "./fonts";
export { FONT_DEFINITIONS, FONT_IDS, getFontDefinition, isFontId } from "./fonts";
export { THEME_MODE_VALUES, THEME_PRESET_VALUES, THEME_PRESET_OPTIONS } from "./themes";
export { SIDEBAR_VARIANT_VALUES, SIDEBAR_COLLAPSIBLE_VALUES, CONTENT_LAYOUT_VALUES, NAVBAR_STYLE_VALUES, LAYOUT_MODE_VALUES, DENSITY_VALUES, MOTION_VALUES } from "./layout";
export type { ContentLayout, LayoutId, LayoutMode, MotionPreference, NavbarStyle, SidebarCollapsible, SidebarVariant, DensityId } from "./layout";

export type PreferencePersistence = "none" | "client-cookie" | "server-cookie" | "localStorage";

export interface PreferenceDefinition<Values extends readonly string[], Persistence extends PreferencePersistence = PreferencePersistence> {
  values: Values;
  defaultValue: Values[number];
  persistence: Persistence;
  attribute: string;
}

const FONT_VALUES = FONT_IDS as unknown as readonly FontId[];

export const PREFERENCE_REGISTRY = {
  theme_mode: {
    values: THEME_MODE_VALUES,
    defaultValue: "light",
    persistence: "client-cookie",
    attribute: "data-theme-mode",
  },
  theme_preset: {
    values: THEME_PRESET_VALUES,
    defaultValue: "default",
    persistence: "client-cookie",
    attribute: "data-theme-preset",
  },
  font: {
    values: FONT_VALUES,
    defaultValue: "geist",
    persistence: "client-cookie",
    attribute: "data-font",
  },
  density: {
    values: DENSITY_VALUES,
    defaultValue: "normal",
    persistence: "client-cookie",
    attribute: "data-density",
  },
  layout: {
    values: LAYOUT_MODE_VALUES,
    defaultValue: "classic",
    persistence: "client-cookie",
    attribute: "data-layout",
  },
  motion: {
    values: MOTION_VALUES,
    defaultValue: "system",
    persistence: "client-cookie",
    attribute: "data-motion",
  },
  content_layout: {
    values: ["centered", "full-width"] as const,
    defaultValue: "centered",
    persistence: "client-cookie",
    attribute: "data-content-layout",
  },
  navbar_style: {
    values: ["sticky", "scroll"] as const,
    defaultValue: "sticky",
    persistence: "client-cookie",
    attribute: "data-navbar-style",
  },
  sidebar_variant: {
    values: ["sidebar", "inset", "floating"] as const,
    defaultValue: "sidebar",
    persistence: "client-cookie",
    attribute: "data-sidebar-variant",
  },
  sidebar_collapsible: {
    values: ["icon", "offcanvas"] as const,
    defaultValue: "icon",
    persistence: "client-cookie",
    attribute: "data-sidebar-collapsible",
  },
} as const satisfies { [K in string]: PreferenceDefinition<readonly string[], PreferencePersistence> };

export type PreferenceKey = keyof typeof PREFERENCE_REGISTRY;

export interface PreferenceValueMap {
  theme_mode: ThemeMode;
  theme_preset: ThemePresetId;
  font: FontId;
  density: DensityId;
  layout: LayoutId;
  motion: MotionPreference;
  content_layout: ContentLayout;
  navbar_style: NavbarStyle;
  sidebar_variant: SidebarVariant;
  sidebar_collapsible: SidebarCollapsible;
}

export type StoredPreferences = Partial<PreferenceValueMap> & { schemaVersion?: number };

export const APPEARANCE_SCHEMA_VERSION = 1;

export interface AppearancePreferences {
  schemaVersion: 1;
  themeId: string;
  mode: ThemeMode;
  typographyId: FontId;
  layoutId: LayoutId;
  densityId: DensityId;
  motion: MotionPreference;
  sidebarVariant: SidebarVariant;
  sidebarCollapsible: SidebarCollapsible;
  contentLayout: ContentLayout;
  navbarStyle: NavbarStyle;
}

export const PREFERENCE_KEYS = Object.freeze(Object.keys(PREFERENCE_REGISTRY) as PreferenceKey[]) as readonly PreferenceKey[];

export const PREFERENCE_DEFAULTS: PreferenceValueMap = {
  theme_mode: "light",
  theme_preset: "default",
  font: "geist",
  density: "normal",
  layout: "classic",
  motion: "system",
  content_layout: "centered",
  navbar_style: "sticky",
  sidebar_variant: "sidebar",
  sidebar_collapsible: "icon",
};

export function getPreferencePersistence(key: PreferenceKey): PreferencePersistence {
  return PREFERENCE_REGISTRY[key].persistence as PreferencePersistence;
}

export function isPreferenceValue<K extends PreferenceKey>(key: K, value: unknown): value is PreferenceValueMap[K] {
  if (typeof value !== "string") return false;
  if (key === "theme_preset" && customThemeIds.has(value)) return true;
  const allowed = PREFERENCE_REGISTRY[key].values as readonly string[];
  return allowed.indexOf(value) >= 0;
}

export function parsePreference<K extends PreferenceKey>(key: K, rawValue: string | null | undefined): PreferenceValueMap[K] {
  if (rawValue && isPreferenceValue(key, rawValue)) return rawValue;
  return PREFERENCE_DEFAULTS[key];
}
