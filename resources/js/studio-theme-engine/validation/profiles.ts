import type { DesignProfile } from "../contracts/profiles";
import { PREFERENCE_DEFAULTS, type AppearancePreferences } from "../contracts/preferences";
import { THEME_PRESET_VALUES } from "../contracts/themes";
import { toAppearance } from "../resolver/resolve";
import { isRecord, validateAppearancePreferences, type ValidationResult } from "./validate";
import { THEME_ID_PATTERN, validateThemeDefinition } from "./theme-definition";
import { validateBranding } from "../branding/branding";

const APPEARANCE_KEYS: Array<keyof AppearancePreferences> = [
  "themeId", "mode", "typographyId", "layoutId", "densityId", "motion",
  "sidebarVariant", "sidebarCollapsible", "contentLayout", "navbarStyle",
];

export function validateDesignProfile(input: unknown): ValidationResult<DesignProfile | null> {
  const issues: string[] = [];
  if (!isRecord(input)) return { value: null, issues: ["design profile must be an object"] };
  if (input.schemaVersion !== 1) issues.push("design profile schemaVersion must be 1");
  const id = typeof input.id === "string" ? input.id : "";
  if (!THEME_ID_PATTERN.test(id)) issues.push("invalid design profile id");
  const name = typeof input.name === "string" ? input.name.trim() : "";
  if (name.length < 1 || name.length > 80 || /[<>]/.test(name)) issues.push("invalid design profile name");

  let appearance: Partial<AppearancePreferences> | undefined;
  if (input.appearance !== undefined) {
    if (!isRecord(input.appearance)) {
      issues.push("design profile appearance must be an object");
    } else {
      const provided = input.appearance;
      const customThemeId = typeof provided.themeId === "string" && !(THEME_PRESET_VALUES as readonly string[]).includes(provided.themeId);
      if (customThemeId && typeof provided.themeId === "string" && !THEME_ID_PATTERN.test(provided.themeId)) {
        issues.push("invalid appearance themeId");
      }
      const merged: Record<string, unknown> = { ...(toAppearance(PREFERENCE_DEFAULTS) as unknown as Record<string, unknown>), ...provided };
      if (customThemeId) merged.themeId = "default";
      const checked = validateAppearancePreferences(merged);
      if (!checked.value) {
        issues.push(...checked.issues);
      } else {
        appearance = {};
        for (const key of APPEARANCE_KEYS) {
          if (key in provided) {
            (appearance as Record<string, unknown>)[key] = key === "themeId" && customThemeId ? provided.themeId : checked.value[key];
          }
        }
      }
    }
  }

  let theme: DesignProfile["theme"];
  if (input.theme !== undefined) {
    const checked = validateThemeDefinition(input.theme);
    if (!checked.value) issues.push(...checked.issues);
    else theme = checked.value;
  }

  let branding: DesignProfile["branding"];
  if (input.branding !== undefined) {
    const checked = validateBranding(input.branding);
    if (!checked.value) issues.push(...checked.issues);
    else branding = checked.value;
  }

  if (issues.length) return { value: null, issues };
  const profile: DesignProfile = { schemaVersion: 1, id, name };
  if (appearance) profile.appearance = appearance;
  if (theme) profile.theme = theme;
  if (branding) profile.branding = branding;
  return { value: profile, issues };
}

export function serializeDesignProfile(profile: DesignProfile): string {
  return JSON.stringify(profile, null, 2) + "\n";
}

export function parseDesignProfileJson(text: string): ValidationResult<DesignProfile | null> {
  if (text.length > 70000) return { value: null, issues: ["payload too large (max 70KB)"] };
  let parsed: unknown = null;
  try { parsed = JSON.parse(text); } catch { return { value: null, issues: ["invalid JSON"] }; }
  return validateDesignProfile(parsed);
}
