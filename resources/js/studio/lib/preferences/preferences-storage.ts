import type { PreferenceKey, PreferenceValueMap } from "@/studio-theme-engine/contracts/preferences";
import { persistPreference as enginePersistPreference } from "@/studio-theme-engine/persistence/persist";
export async function persistPreference<K extends PreferenceKey>(key: K, value: PreferenceValueMap[K]): Promise<void> { await enginePersistPreference(key, value); }
