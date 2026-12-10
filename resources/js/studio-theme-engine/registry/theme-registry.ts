
import { THEME_PRESET_OPTIONS, type ThemePresetOption } from "../contracts/themes";

export interface ThemeRegistry {
  list(): ThemePresetOption[];
  get(id: string): ThemePresetOption | undefined;
  has(id: string): boolean;
  register(theme: ThemePresetOption): void;
  ids(): string[];
}

export function createThemeRegistry(extra: ThemePresetOption[] = []): ThemeRegistry {
  const map = new Map<string, ThemePresetOption>();
  for (const t of THEME_PRESET_OPTIONS) map.set(t.value, t);
  const registry: ThemeRegistry = {
    list: function () { return Array.from(map.values()); },
    get: function (id: string) { return map.get(id); },
    has: function (id: string) { return map.has(id); },
    register: function (theme: ThemePresetOption) {
      if (map.has(theme.value)) throw new Error("Duplicate theme id: " + theme.value);
      map.set(theme.value, theme);
    },
    ids: function () { return Array.from(map.keys()); },
  };
  for (const t of extra) registry.register(t);
  return registry;
}

export const builtinThemeRegistry = createThemeRegistry();
