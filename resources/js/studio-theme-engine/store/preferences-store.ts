
import { createStore, type StoreApi } from "zustand/vanilla";
import {
  PREFERENCE_DEFAULTS,
  PREFERENCE_KEYS,
  isPreferenceValue,
  type PreferenceKey,
  type PreferenceValueMap,
} from "../contracts/preferences";
import type { ResolvedThemeMode } from "../contracts/themes";
import { applyPreference } from "../runtime/apply";
import { persistPreference, persistPreferences, type PersistOptions } from "../persistence/persist";

export interface PreferencesState {
  values: PreferenceValueMap;
  resolvedThemeMode: ResolvedThemeMode;
  isSynced: boolean;
  setPreference: <K extends PreferenceKey>(key: K, value: PreferenceValueMap[K]) => void;
  resetPreferences: () => void;
}

export interface PreferencesStoreOptions extends PersistOptions {}

export type PreferencesStore = StoreApi<PreferencesState>;

export function createPreferencesStore(
  initialValues: Partial<PreferenceValueMap> = {},
  options: PreferencesStoreOptions = {},
): PreferencesStore {
  const values: PreferenceValueMap = { ...PREFERENCE_DEFAULTS };
  for (const key of PREFERENCE_KEYS) {
    const candidate = initialValues[key];
    if (candidate !== undefined && isPreferenceValue(key, candidate)) {
      (values as unknown as Record<string, unknown>)[key] = candidate;
    }
  }
  const store = createStore<PreferencesState>()(function (set) {
    return {
      values: values,
      resolvedThemeMode: values.theme_mode === "dark" ? "dark" : "light",
      isSynced: false,
      setPreference: function (key, value) {
        if (!isPreferenceValue(key, value)) return;
        const resolvedThemeMode = applyPreference(key, value);
        set(function (state) {
          const nextValues: PreferenceValueMap = { ...state.values };
          (nextValues as unknown as Record<string, unknown>)[key] = value;
          const partial: Record<string, unknown> = {};
          partial[key] = value;
          return {
            values: nextValues,
            ...(resolvedThemeMode ? { resolvedThemeMode: resolvedThemeMode } : {}),
          } as Partial<PreferencesState>;
        });
        void persistPreference(key, value, options).then(function (result) {
          if (!result.ok && typeof console !== "undefined") console.warn("Preference persist failed for " + key, result.error);
        });
      },
      resetPreferences: function () {
        let resolvedThemeMode: ResolvedThemeMode = "light";
        for (const key of PREFERENCE_KEYS) {
          const value = PREFERENCE_DEFAULTS[key];
          const resolved = applyPreference(key, value);
          if (resolved) resolvedThemeMode = resolved;
        }
        if (options.adapter) {
          void options.adapter.reset().then(function () { return persistPreferences({ ...PREFERENCE_DEFAULTS }, options); }).catch(function () { return undefined; });
        } else {
          void persistPreferences({ ...PREFERENCE_DEFAULTS }, options);
        }
        set({ values: { ...PREFERENCE_DEFAULTS }, resolvedThemeMode: resolvedThemeMode });
      },
    };
  });
  return store;
}
