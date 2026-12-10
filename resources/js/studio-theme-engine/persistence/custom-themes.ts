
import { registerCustomThemeId, unregisterCustomThemeId, type ThemeDefinition } from "../contracts/themes";
import { validateThemeDefinition } from "../validation/theme-definition";
import { defaultStorage, type StorageLike } from "./adapters";

export const CUSTOM_THEMES_KEY = "studio:themes";
export const MAX_CUSTOM_THEMES = 20;

export function loadCustomThemesSync(storage?: StorageLike | null): ThemeDefinition[] {
  const store = storage !== undefined ? storage : defaultStorage();
  if (!store) return [];
  let raw: string | null = null;
  try { raw = store.getItem(CUSTOM_THEMES_KEY); } catch (e) { return []; }
  if (!raw) return [];
  let parsed: unknown = null;
  try { parsed = JSON.parse(raw); } catch (e) { return []; }
  if (!Array.isArray(parsed)) return [];
  const out: ThemeDefinition[] = [];
  for (const item of parsed.slice(0, MAX_CUSTOM_THEMES)) {
    const checked = validateThemeDefinition(item);
    if (checked.value) {
      out.push(checked.value);
      registerCustomThemeId(checked.value.id);
    }
  }
  return out;
}

export function saveCustomThemes(themes: ThemeDefinition[], storage?: StorageLike | null): void {
  const store = storage !== undefined ? storage : defaultStorage();
  if (!store) throw new Error("localStorage unavailable for custom themes");
  const valid: ThemeDefinition[] = [];
  for (const t of themes.slice(0, MAX_CUSTOM_THEMES)) {
    const checked = validateThemeDefinition(t);
    if (checked.value) valid.push(checked.value);
  }
  store.setItem(CUSTOM_THEMES_KEY, JSON.stringify(valid));
  for (const t of valid) registerCustomThemeId(t.id);
}

export function upsertCustomTheme(theme: ThemeDefinition, storage?: StorageLike | null): ThemeDefinition[] {
  const checked = validateThemeDefinition(theme);
  if (!checked.value) throw new Error("Invalid theme: " + checked.issues.join("; "));
  const def = checked.value;
  const existing = loadCustomThemesSync(storage).filter(function (t) { return t.id !== def.id; });
  const next = existing.concat([checked.value]).slice(0, MAX_CUSTOM_THEMES);
  if (next.length === 0 && existing.length > 0) throw new Error("Custom theme limit reached");
  saveCustomThemes(next, storage);
  return next;
}

export function removeCustomTheme(id: string, storage?: StorageLike | null): ThemeDefinition[] {
  const next = loadCustomThemesSync(storage).filter(function (t) { return t.id !== id; });
  saveCustomThemes(next, storage);
  unregisterCustomThemeId(id);
  return next;
}

export function findCustomTheme(id: string, storage?: StorageLike | null): ThemeDefinition | null {
  const list = loadCustomThemesSync(storage);
  for (const t of list) if (t.id === id) return t;
  return null;
}
