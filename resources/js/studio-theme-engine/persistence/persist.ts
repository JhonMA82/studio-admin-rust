
import { getPreferencePersistence, type PreferenceKey, type PreferenceValueMap, type StoredPreferences } from "../contracts/preferences";
import { CookieAdapter, LocalStorageAdapter, ServerTransportAdapter, type PreferencesAdapter, type ServerTransport } from "./adapters";
import { isPreferenceValue } from "../contracts/preferences";

export interface PersistResult {
  ok: boolean;
  error?: unknown;
}

export interface PersistOptions {
  adapter?: PreferencesAdapter;
  serverTransport?: ServerTransport;
}

let sharedCookieAdapter: CookieAdapter | null = null;
export function cookieAdapterSingleton(): CookieAdapter {
  if (!sharedCookieAdapter) sharedCookieAdapter = new CookieAdapter();
  return sharedCookieAdapter;
}

export async function persistPreferences(preferences: Partial<StoredPreferences>, options: PersistOptions = {}): Promise<PersistResult> {
  try {
    if (options.adapter) {
      await options.adapter.save(preferences);
      return { ok: true };
    }
    const keys = Object.keys(preferences) as PreferenceKey[];
    for (const key of keys) {
      const value = (preferences as Record<string, unknown>)[key];
      if (value === undefined) continue;
      if (!isPreferenceValue(key, value)) continue;
      await persistPreference(key, value as PreferenceValueMap[typeof key], options);
    }
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}

export async function persistPreference<K extends PreferenceKey>(key: K, value: PreferenceValueMap[K], options: PersistOptions = {}): Promise<PersistResult> {
  try {
    if (!isPreferenceValue(key, value)) return { ok: false, error: new Error("Invalid preference value for " + key) };
    const partial: Partial<StoredPreferences> = {};
    (partial as Record<string, unknown>)[key] = value;
    if (options.adapter) {
      await options.adapter.save(partial);
      return { ok: true };
    }
    const mode = getPreferencePersistence(key);
    if (mode === "none") return { ok: true };
    if (mode === "localStorage") {
      await new LocalStorageAdapter().save(partial);
      return { ok: true };
    }
    if (mode === "server-cookie" && options.serverTransport) {
      await new ServerTransportAdapter(options.serverTransport).save(partial);
      return { ok: true };
    }
    await cookieAdapterSingleton().save(partial);
    return { ok: true };
  } catch (e) {
    return { ok: false, error: e };
  }
}
