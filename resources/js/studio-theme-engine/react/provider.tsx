
"use client";

import { createContext, use, useEffect, useState, type ReactNode } from "react";
import { useStore, type StoreApi } from "zustand";
import {
  PREFERENCE_DEFAULTS,
  PREFERENCE_KEYS,
  PREFERENCE_REGISTRY,
  parsePreference,
  type PreferenceKey,
  type PreferenceValueMap,
} from "../contracts/preferences";
import { subscribeCrossTabPreferences } from "../persistence/adapters";
import { applyPreference, applyThemeMode, subscribeToSystemTheme, applyActiveTheme } from "../runtime/apply";
import { loadCustomThemesSync } from "../persistence/custom-themes";
import { createPreferencesStore, type PreferencesState, type PreferencesStoreOptions } from "../store/preferences-store";

const PreferencesStoreContext = createContext<StoreApi<PreferencesState> | null>(null);

function readDomPreference<K extends PreferenceKey>(key: K): PreferenceValueMap[K] {
  const definition = PREFERENCE_REGISTRY[key];
  const rawValue = document.documentElement.getAttribute(definition.attribute as string);
  return parsePreference(key, rawValue);
}

function readDomPreferences(): PreferenceValueMap {
  loadCustomThemesSync();
  const values: PreferenceValueMap = { ...PREFERENCE_DEFAULTS };
  for (const key of PREFERENCE_KEYS) {
    (values as unknown as Record<string, unknown>)[key] = readDomPreference(key);
  }
  return values;
}

export interface PreferencesStoreProviderProps {
  children: ReactNode;
  initialValues?: Partial<PreferenceValueMap>;
  storeOptions?: PreferencesStoreOptions;
}

export function PreferencesStoreProvider(props: PreferencesStoreProviderProps) {
  const initialValues = props.initialValues;
  const storeOptions = props.storeOptions;
  const pair = useState(function () {
    return createPreferencesStore(initialValues || {}, storeOptions || {});
  });
  const store = pair[0];

  useEffect(function () {
    const values = readDomPreferences();
    const resolved = document.documentElement.classList.contains("dark") ? "dark" : "light";
    store.setState({
      values: values,
      resolvedThemeMode: resolved,
      isSynced: true,
    });
    applyActiveTheme(values, resolved);
  }, [store]);

  useEffect(function () {
    let unsubscribeMedia: (() => void) | undefined;
    const subscribeForMode = function (mode: PreferenceValueMap["theme_mode"]) {
      if (unsubscribeMedia) unsubscribeMedia();
      unsubscribeMedia = undefined;
      if (mode === "system") {
        unsubscribeMedia = subscribeToSystemTheme(function () {
          store.setState({ resolvedThemeMode: applyThemeMode("system") });
        });
      }
    };
    subscribeForMode(store.getState().values.theme_mode);
    const unsubscribeStore = store.subscribe(function (state: PreferencesState, previousState: PreferencesState) {
      if (state.values.theme_mode !== previousState.values.theme_mode) {
        subscribeForMode(state.values.theme_mode);
      }
    });
    return function () {
      if (unsubscribeMedia) unsubscribeMedia();
      unsubscribeStore();
    };
  }, [store]);

  useEffect(function () {
    return subscribeCrossTabPreferences(function (key, value) {
      const parsed = parsePreference(key, value);
      const resolved = applyPreference(key, parsed);
      store.setState(function (state: PreferencesState) {
        const nextValues: PreferenceValueMap = { ...state.values };
        (nextValues as unknown as Record<string, unknown>)[key] = parsed;
        const partial: Partial<PreferencesState> = { values: nextValues };
        if (resolved) partial.resolvedThemeMode = resolved;
        return partial;
      });
    });
  }, [store]);

  return <PreferencesStoreContext.Provider value={store}>{props.children}</PreferencesStoreContext.Provider>;
}

export function usePreferencesStore<T>(selector: (state: PreferencesState) => T): T {
  const store = use(PreferencesStoreContext) as StoreApi<PreferencesState> | null;
  if (!store) throw new Error("Missing PreferencesStoreProvider");
  return useStore(store, selector);
}
