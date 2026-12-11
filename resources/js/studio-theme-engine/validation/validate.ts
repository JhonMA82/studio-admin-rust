
import {
  APPEARANCE_SCHEMA_VERSION,
  isPreferenceValue,
  PREFERENCE_KEYS,
  type AppearancePreferences,
  type PreferenceKey,
  type PreferenceValueMap,
  type StoredPreferences,
} from "../contracts/preferences";
import { DENSITY_VALUES, LAYOUT_MODE_VALUES, MOTION_VALUES } from "../contracts/layout";
import { FONT_IDS } from "../contracts/fonts";
import { THEME_MODE_VALUES, THEME_PRESET_VALUES } from "../contracts/themes";

export interface ValidationResult<T> {
  value: T;
  issues: string[];
}

export function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function sanitizeStoredPreferences(input: unknown): ValidationResult<StoredPreferences> {
  const issues: string[] = [];
  const out: StoredPreferences = {};
  if (input === null || input === undefined) return { value: out, issues };
  if (!isRecord(input)) {
    issues.push("stored preferences must be an object");
    return { value: out, issues };
  }
  if (typeof input.schemaVersion === "number") out.schemaVersion = input.schemaVersion;
  const keys = Object.keys(input);
  for (const rawKey of keys) {
    if (rawKey === "schemaVersion") continue;
    const key = rawKey as PreferenceKey;
    if (PREFERENCE_KEYS.indexOf(key) < 0) {
      issues.push("unknown preference key dropped: " + rawKey);
      continue;
    }
    const value = input[rawKey];
    if (isPreferenceValue(key, value)) {
      (out as Record<string, unknown>)[key] = value;
    } else {
      issues.push("invalid value for " + key + " dropped");
    }
  }
  return { value: out, issues };
}

export function validateAppearancePreferences(input: unknown): ValidationResult<AppearancePreferences | null> {
  const issues: string[] = [];
  if (!isRecord(input)) {
    issues.push("appearance must be an object");
    return { value: null, issues };
  }
  if (input.schemaVersion !== APPEARANCE_SCHEMA_VERSION) issues.push("unsupported appearance schemaVersion");
  if (typeof input.themeId !== "string" || (THEME_PRESET_VALUES as readonly string[]).indexOf(input.themeId) < 0) issues.push("invalid themeId");
  if (typeof input.mode !== "string" || (THEME_MODE_VALUES as readonly string[]).indexOf(input.mode) < 0) issues.push("invalid mode");
  if (typeof input.typographyId !== "string" || (FONT_IDS as readonly string[]).indexOf(input.typographyId) < 0) issues.push("invalid typographyId");
  if (typeof input.layoutId !== "string" || (LAYOUT_MODE_VALUES as readonly string[]).indexOf(input.layoutId) < 0) issues.push("invalid layoutId");
  if (typeof input.densityId !== "string" || (DENSITY_VALUES as readonly string[]).indexOf(input.densityId) < 0) issues.push("invalid densityId");
  if (input.motion !== undefined && (typeof input.motion !== "string" || (MOTION_VALUES as readonly string[]).indexOf(input.motion) < 0)) issues.push("invalid motion");
  const sidebars = ["sidebar", "inset", "floating"];
  if (typeof input.sidebarVariant !== "string" || sidebars.indexOf(input.sidebarVariant) < 0) issues.push("invalid sidebarVariant");
  if (input.sidebarCollapsible !== "icon" && input.sidebarCollapsible !== "offcanvas") issues.push("invalid sidebarCollapsible");
  if (input.contentLayout !== "centered" && input.contentLayout !== "full-width") issues.push("invalid contentLayout");
  if (input.navbarStyle !== "sticky" && input.navbarStyle !== "scroll") issues.push("invalid navbarStyle");
  if (issues.length > 0) return { value: null, issues };
  return { value: input as unknown as AppearancePreferences, issues };
}

export function assertPreferenceValue<K extends PreferenceKey>(key: K, value: PreferenceValueMap[K]): void {
  if (!isPreferenceValue(key, value)) throw new Error("Invalid value for preference " + key + ": " + String(value));
}
