
import {
  APPEARANCE_SCHEMA_VERSION,
  PREFERENCE_DEFAULTS,
  PREFERENCE_KEYS,
  type AppearancePreferences,
  type PreferenceKey,
  type PreferenceValueMap,
  type StoredPreferences,
} from "../contracts/preferences";
import { sanitizeStoredPreferences, validateAppearancePreferences, type ValidationResult } from "../validation/validate";

export interface MigrationResult {
  stored: StoredPreferences;
  migratedFrom: number | null;
  issues: string[];
}

export function migrateStoredPreferences(input: unknown): MigrationResult {
  const issues: string[] = [];
  if (input === null || input === undefined) return { stored: { schemaVersion: APPEARANCE_SCHEMA_VERSION }, migratedFrom: null, issues };
  const sanitized = sanitizeStoredPreferences(input);
  for (const i of sanitized.issues) issues.push(i);
  const version = typeof sanitized.value.schemaVersion === "number" ? sanitized.value.schemaVersion : 0;
  if (version > APPEARANCE_SCHEMA_VERSION) {
    issues.push("stored schemaVersion " + version + " is newer than supported " + APPEARANCE_SCHEMA_VERSION + "; using safe defaults");
    return { stored: { schemaVersion: APPEARANCE_SCHEMA_VERSION }, migratedFrom: version, issues };
  }
  const stored: StoredPreferences = { ...sanitized.value, schemaVersion: APPEARANCE_SCHEMA_VERSION };
  return { stored: stored, migratedFrom: version === APPEARANCE_SCHEMA_VERSION ? null : 0, issues };
}

export function resolvePreferences(sources: Array<unknown>): PreferenceValueMap {
  const resolved: PreferenceValueMap = { ...PREFERENCE_DEFAULTS };
  for (const source of sources) {
    if (source === null || source === undefined) continue;
    const migrated = migrateStoredPreferences(source);
    for (const key of PREFERENCE_KEYS) {
      const v = migrated.stored[key];
      if (v !== undefined) (resolved as unknown as Record<PreferenceKey, unknown>)[key] = v;
    }
  }
  return resolved;
}

export function toAppearance(prefs: PreferenceValueMap): AppearancePreferences {
  return {
    schemaVersion: APPEARANCE_SCHEMA_VERSION,
    themeId: prefs.theme_preset,
    mode: prefs.theme_mode,
    typographyId: prefs.font,
    layoutId: prefs.layout,
    densityId: prefs.density,
    motion: prefs.motion,
    sidebarVariant: prefs.sidebar_variant,
    sidebarCollapsible: prefs.sidebar_collapsible,
    contentLayout: prefs.content_layout,
    navbarStyle: prefs.navbar_style,
  };
}

export function fromAppearance(input: unknown): ValidationResult<PreferenceValueMap> {
  const checked = validateAppearancePreferences(input);
  if (!checked.value) {
    return { value: { ...PREFERENCE_DEFAULTS }, issues: checked.issues };
  }
  const a = checked.value;
  const value: PreferenceValueMap = {
    theme_mode: a.mode,
    theme_preset: a.themeId as PreferenceValueMap["theme_preset"],
    font: a.typographyId,
    density: a.densityId,
    layout: a.layoutId,
    motion: a.motion || "system",
    content_layout: a.contentLayout,
    navbar_style: a.navbarStyle,
    sidebar_variant: a.sidebarVariant,
    sidebar_collapsible: a.sidebarCollapsible,
  };
  return { value: value, issues: [] };
}

export function diffPreferences(before: PreferenceValueMap, after: PreferenceValueMap): Partial<PreferenceValueMap> {
  const diff: Partial<PreferenceValueMap> = {};
  for (const key of PREFERENCE_KEYS) {
    if (before[key] !== after[key]) (diff as Record<string, unknown>)[key] = after[key];
  }
  return diff;
}
