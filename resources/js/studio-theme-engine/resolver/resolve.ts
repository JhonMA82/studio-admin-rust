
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
import { DEFAULT_TOKENS_DARK, DEFAULT_TOKENS_LIGHT } from "../contracts/tokens";
import { BUILTIN_THEME_DEFINITIONS } from "../contracts/presets";
import type { ThemeDefinition, ThemeTokenMap } from "../contracts/themes";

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
export type ThemeParentMap = ReadonlyMap<string, ThemeDefinition> | Record<string, ThemeDefinition>;

function parentThemeOf(parents: ThemeParentMap, id: string): ThemeDefinition | undefined {
  return parents instanceof Map ? parents.get(id) : (parents as Record<string, ThemeDefinition>)[id];
}

/**
 * Flatten a theme by walking its extends chain root-to-leaf. Child tokens
 * override parent tokens per bucket. Throws on a missing parent or an
 * inheritance cycle. The result carries no extends field and is fully
 * self-contained once every ancestor was supplied.
 */
export function resolveThemeDefinition(theme: ThemeDefinition, parents: ThemeParentMap): ThemeDefinition {
  const chain: ThemeDefinition[] = [];
  const seen = new Set<string>();
  let current: ThemeDefinition | undefined = theme;
  while (current) {
    if (seen.has(current.id)) {
      throw new Error("Circular theme inheritance: " + [...seen, current.id].join(" -> "));
    }
    seen.add(current.id);
    chain.push(current);
    const parentId = current.extends;
    if (!parentId) break;
    const parent = parentThemeOf(parents, parentId);
    if (!parent) throw new Error("Missing parent theme: " + parentId + " (required by " + current.id + ")");
    current = parent;
  }
  const merged: ThemeDefinition["tokens"] = { light: {}, dark: {}, shared: {} };
  for (let i = chain.length - 1; i >= 0; i--) {
    const def = chain[i];
    // A child's shared override replaces inherited mode-specific values for
    // the same token; mode-specific tokens of the same theme still win.
    for (const token of Object.keys(def.tokens.shared)) {
      delete (merged.light as Record<string, string>)[token];
      delete (merged.dark as Record<string, string>)[token];
    }
    Object.assign(merged.shared as ThemeTokenMap, def.tokens.shared);
    Object.assign(merged.light as ThemeTokenMap, def.tokens.light);
    Object.assign(merged.dark as ThemeTokenMap, def.tokens.dark);
  }
  return { schemaVersion: 1, id: theme.id, name: theme.name, tokens: merged };
}

/** Resolve every stored theme against stored customs plus optional extra parents
 *  (e.g. preset definitions captured from CSS). Unresolvable themes are dropped
 *  with an issue instead of failing the whole set. */
export function resolveStoredThemes(
  themes: ThemeDefinition[],
  extraParents?: ThemeParentMap,
): { themes: ThemeDefinition[]; issues: string[] } {
  const byId = new Map<string, ThemeDefinition>();
  if (extraParents) {
    const entries = extraParents instanceof Map ? extraParents.entries() : Object.entries(extraParents);
    for (const [id, def] of entries) byId.set(id, def);
  }
  for (const theme of themes) byId.set(theme.id, theme);
  const resolved: ThemeDefinition[] = [];
  const issues: string[] = [];
  for (const theme of themes) {
    try {
      resolved.push(resolveThemeDefinition(theme, byId));
    } catch (error) {
      issues.push(theme.id + ": " + (error instanceof Error ? error.message : String(error)));
    }
  }
  return { themes: resolved, issues };
}

/** Parent pool containing every builtin preset plus the stored custom themes. */
export function createThemeParentMap(
  customThemes: readonly ThemeDefinition[] = [],
  includeBuiltins = true,
): Map<string, ThemeDefinition> {
  const map = new Map<string, ThemeDefinition>();
  if (includeBuiltins) {
    for (const [id, def] of Object.entries(BUILTIN_THEME_DEFINITIONS)) map.set(id, def);
  }
  for (const theme of customThemes) map.set(theme.id, theme);
  return map;
}

/** Resolve a theme against the builtin presets and the supplied custom themes. */
export function resolveThemeWithBuiltins(
  theme: ThemeDefinition,
  customThemes: readonly ThemeDefinition[] = [],
): ThemeDefinition {
  return resolveThemeDefinition(theme, createThemeParentMap(customThemes));
}

/**
 * Flatten a theme through its inheritance chain and merge the default token
 * maps so the result is a standalone, fully respected definition for export.
 * Effective shared tokens are folded into both mode buckets and shared is
 * cleared so light/dark always win when the result is applied.
 */
export function fullyResolvedThemeDefinition(
  theme: ThemeDefinition,
  customThemes: readonly ThemeDefinition[] = [],
): ThemeDefinition {
  const resolved = resolveThemeWithBuiltins(theme, customThemes);
  return {
    schemaVersion: 1,
    id: resolved.id,
    name: resolved.name,
    tokens: {
      light: { ...DEFAULT_TOKENS_LIGHT, ...resolved.tokens.shared, ...resolved.tokens.light },
      dark: { ...DEFAULT_TOKENS_DARK, ...resolved.tokens.shared, ...resolved.tokens.dark },
      shared: {},
    },
  };
}
