
import {
  COLOR_TOKENS,
  FONT_TOKENS,
  SHADOW_TOKENS,
  THEME_TOKEN_NAMES,
  createTokenValueValidation,
  findCircularTokenReferences,
  type ThemeTokenMap,
} from "../contracts/tokens";
import { THEME_PRESET_VALUES, type ThemeDefinition } from "../contracts/themes";
import type { ValidationResult } from "./validate";

// The bootstrap embeds this factory via buildThemeValidationExpression().
// Keep it self-contained: every dependency arrives as a parameter.
function createThemeValidation(
  { COLOR_TOKENS, THEME_TOKEN_NAMES, builtinIds }: {
    COLOR_TOKENS: readonly string[];
    FONT_TOKENS: readonly string[];
    SHADOW_TOKENS: readonly string[];
    THEME_TOKEN_NAMES: readonly string[];
    builtinIds: readonly string[];
  },
  tokenValidation: { validateTokenValue: (token: string, value: unknown) => string | null; isValidColorValue: (value: string) => boolean },
  findCircularTokenReferences: (overrides: Record<string, string>) => string[],
) {
  const validateTokenValue = tokenValidation.validateTokenValue;
  const isValidColorValue = tokenValidation.isValidColorValue;
  function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  const THEME_ID_PATTERN = /^[a-z0-9][a-z0-9-_]{0,63}$/;

  function sanitizeTokenMap(input: unknown, where: string, issues: string[]): ThemeTokenMap {
    const out: ThemeTokenMap = {};
    if (input === undefined || input === null) return out;
    if (!isRecord(input)) { issues.push(where + " must be an object"); return out; }
    for (const key of Object.keys(input)) {
      if ((THEME_TOKEN_NAMES as readonly string[]).indexOf(key) < 0) {
        issues.push("unknown token dropped: " + key);
        continue;
      }
      const valid = validateTokenValue(key, input[key]);
      if (valid === null) {
        issues.push("invalid value dropped: " + where + "." + key);
        continue;
      }
      if ((COLOR_TOKENS as readonly string[]).indexOf(key) >= 0) {
        const reference = /^var\(--([a-z][a-z0-9-]*)\)$/i.exec(valid);
        if (reference && (COLOR_TOKENS as readonly string[]).indexOf(reference[1].toLowerCase()) < 0) {
          issues.push("invalid color reference dropped: " + where + "." + key);
          continue;
        }
      }
      (out as Record<string, string>)[key] = valid;
    }
    return out;
  }

  function validateThemeDefinition(input: unknown): ValidationResult<ThemeDefinition | null> {
    const issues: string[] = [];
    if (!isRecord(input)) return { value: null, issues: ["theme must be an object"] };
    if (input.schemaVersion !== 1) issues.push("theme schemaVersion must be 1");
    const id = typeof input.id === "string" ? input.id : "";
    if (!THEME_ID_PATTERN.test(id)) issues.push("invalid theme id");
    if (builtinIds.includes(id)) issues.push("builtin theme ids are immutable and cannot be imported/registered as custom");
    let extendsId: string | undefined;
    if (input.extends !== undefined) {
      const ext = input.extends;
      if (typeof ext !== "string" || !THEME_ID_PATTERN.test(ext)) issues.push("invalid extends theme id");
      else if (ext === id) issues.push("theme cannot extend itself");
      else extendsId = ext;
    }
    const name = typeof input.name === "string" ? input.name.trim() : "";
    if (name.length < 1 || name.length > 80 || /[<>]/.test(name)) issues.push("invalid theme name");
    if (!isRecord(input.tokens)) {
      issues.push("theme tokens must be an object");
      return { value: null, issues: issues };
    }
    if (issues.length) return { value: null, issues };
    const light = sanitizeTokenMap(input.tokens.light, "light", issues);
    const dark = sanitizeTokenMap(input.tokens.dark, "dark", issues);
    const shared = sanitizeTokenMap(input.tokens.shared, "shared", issues);
    const dropCircular = function (where: string, modeMap: ThemeTokenMap): void {
      const merged = Object.assign({}, shared, modeMap);
      for (const token of findCircularTokenReferences(merged as Record<string, string>)) {
        let removed = false;
        if (Object.hasOwn(modeMap, token)) {
          delete (modeMap as Record<string, string>)[token];
          removed = true;
        }
        if (Object.hasOwn(shared, token)) {
          delete (shared as Record<string, string>)[token];
          removed = true;
        }
        if (removed) issues.push("circular token reference dropped: " + where + "." + token);
      }
    };
    dropCircular("light", light);
    dropCircular("dark", dark);
    const total = Object.keys(light).length + Object.keys(dark).length + Object.keys(shared).length;
    if (total === 0) issues.push("theme must define at least one token");
    return { value: { schemaVersion: 1, id: id, name: name, ...(extendsId ? { extends: extendsId } : {}), tokens: { light: light, dark: dark, shared: shared } }, issues: issues };
  }

  function parseStoredThemes(raw: string | null, limit: number): ThemeDefinition[] {
    if (!raw || raw.length > 1_048_576) return [];
    let parsed: unknown;
    try { parsed = JSON.parse(raw); } catch { return []; }
    if (!Array.isArray(parsed)) return [];
    return parsed.slice(0, limit).flatMap((item) => {
      const { value } = validateThemeDefinition(item);
      return value ? [value] : [];
    });
  }

  return { THEME_ID_PATTERN, isValidColorValue, validateTokenValue, validateThemeDefinition, parseStoredThemes };
}

const tokenLists = { COLOR_TOKENS, FONT_TOKENS, SHADOW_TOKENS };
const tokenValidation = createTokenValueValidation(tokenLists);
const validationContract = { ...tokenLists, THEME_TOKEN_NAMES, builtinIds: THEME_PRESET_VALUES };

export const { THEME_ID_PATTERN, isValidColorValue, validateTokenValue, validateThemeDefinition, parseStoredThemes } =
  createThemeValidation(validationContract, tokenValidation, findCircularTokenReferences);

export function buildThemeValidationExpression(): string {
  return (
    "(" + createThemeValidation.toString() + ")(" + JSON.stringify(validationContract) +
    ", " + createTokenValueValidation.toString() + "(" + JSON.stringify(tokenLists) + "), " +
    findCircularTokenReferences.toString() + ")"
  );
}

export function cloneTheme(theme: ThemeDefinition): ThemeDefinition {
  return JSON.parse(JSON.stringify(theme)) as ThemeDefinition;
}

export function assertNotBuiltinThemeId(id: string): boolean {
  return ["default", "brutalist", "soft-pop", "tangerine"].indexOf(id) < 0;
}
