
import {
  COLOR_TOKENS,
  FONT_TOKENS,
  SHADOW_TOKENS,
  THEME_TOKEN_NAMES,
  THEME_PRESET_VALUES,
  type ThemeDefinition,
  type ThemeTokenMap,
} from "../contracts/themes";
import type { ValidationResult } from "./validate";

// The bootstrap embeds this factory. Keep it self-contained and pass in the token contract.
function createThemeValidation({
  COLOR_TOKENS,
  FONT_TOKENS,
  SHADOW_TOKENS,
  THEME_TOKEN_NAMES,
  builtinIds,
}: {
  COLOR_TOKENS: readonly string[];
  FONT_TOKENS: readonly string[];
  SHADOW_TOKENS: readonly string[];
  THEME_TOKEN_NAMES: readonly string[];
  builtinIds: readonly string[];
}) {
  function isRecord(value: unknown): value is Record<string, unknown> {
    return typeof value === "object" && value !== null && !Array.isArray(value);
  }

  const THEME_ID_PATTERN = /^[a-z0-9][a-z0-9-_]{0,63}$/;
  const COLOR_PATTERN = /^(#[0-9a-f]{3}|#[0-9a-f]{4}|#[0-9a-f]{6}|#[0-9a-f]{8}|oklch\([^)]*\)|oklab\([^)]*\)|rgb\([^)]*\)|rgba\([^)]*\)|hsl\([^)]*\)|hsla\([^)]*\)|var\(--[a-z][a-z0-9-]*\)|transparent|currentcolor)$/i;
  const RADIUS_PATTERN = /^(\d+(?:\.\d+)?)(rem|px)$/;
  const FONT_VAR_PATTERN = /^var\(--font-[a-z0-9-]+\)$/;
  const FONT_NAME_PATTERN = /^[A-Za-z][A-Za-z0-9 _-]{0,60}$/;

  function isValidColorValue(value: string): boolean {
    return COLOR_PATTERN.test(value.trim());
  }

  function validateTokenValue(token: string, value: unknown): string | null {
    if (typeof value !== "string") return null;
    const v = value.trim();
    if (v.length === 0 || v.length > 220) return null;
    if (/url\s*\(|expression|[<>;{}\\]|\/\*|javascript:/i.test(v)) return null;
    if (token === "text-scale" || token === "leading" || token === "disabled-opacity") {
      const n = Number(v);
      if (!Number.isFinite(n)) return null;
      if (token === "text-scale") return n >= 0.8 && n <= 1.3 ? v : null;
      if (token === "leading") return n >= 1 && n <= 2 ? v : null;
      return n >= 0.2 && n <= 1 ? v : null;
    }
    if (token === "tracking") {
      const m = /^(-?\d+(?:\.\d+)?)(em|rem)$/.exec(v);
      if (!m) return null;
      const n = parseFloat(m[1]);
      return n >= -0.05 && n <= 0.25 ? v : null;
    }
    if (token === "motion-duration") {
      const m = /^(\d+)ms$/.exec(v);
      return m && parseInt(m[1], 10) <= 1000 ? v : null;
    }
    if (token === "motion-easing") {
      if (["linear", "ease", "ease-in", "ease-out", "ease-in-out"].indexOf(v) >= 0) return v;
      return /^cubic-bezier\(\s*-?[\d.]+\s*(,\s*-?[\d.]+\s*){3}\)$/.test(v) ? v : null;
    }
    if (token.indexOf("font-weight-") === 0) {
      const n = Number(v);
      return Number.isInteger(n) && n >= 100 && n <= 900 ? v : null;
    }
    if (COLOR_TOKENS.indexOf(token) >= 0) return COLOR_PATTERN.test(v) ? v : null;
    if (token === "radius") {
      const m = RADIUS_PATTERN.exec(v);
      if (!m) return null;
      const num = parseFloat(m[1]);
      if (m[2] === "rem") return num >= 0 && num <= 2.5 ? v : null;
      return num >= 0 && num <= 40 ? v : null;
    }
    if (SHADOW_TOKENS.indexOf(token) >= 0) {
      return v.length <= 200 ? v : null;
    }
    if (FONT_TOKENS.indexOf(token) >= 0) {
      return FONT_VAR_PATTERN.test(v) || FONT_NAME_PATTERN.test(v) ? v : null;
    }
    return null;
  }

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
      if (valid === null) issues.push("invalid value dropped: " + where + "." + key);
      else (out as Record<string, string>)[key] = valid;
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
    const total = Object.keys(light).length + Object.keys(dark).length + Object.keys(shared).length;
    if (total === 0) issues.push("theme must define at least one token");
    return { value: { schemaVersion: 1, id: id, name: name, tokens: { light: light, dark: dark, shared: shared } }, issues: issues };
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

const validationContract = { COLOR_TOKENS, FONT_TOKENS, SHADOW_TOKENS, THEME_TOKEN_NAMES, builtinIds: THEME_PRESET_VALUES };

export const { THEME_ID_PATTERN, isValidColorValue, validateTokenValue, validateThemeDefinition, parseStoredThemes } =
  createThemeValidation(validationContract);

export function buildThemeValidationExpression(): string {
  return "(" + createThemeValidation.toString() + ")(" + JSON.stringify(validationContract) + ")";
}

export function cloneTheme(theme: ThemeDefinition): ThemeDefinition {
  return JSON.parse(JSON.stringify(theme)) as ThemeDefinition;
}

export function assertNotBuiltinThemeId(id: string): boolean {
  return ["default", "brutalist", "soft-pop", "tangerine"].indexOf(id) < 0;
}

