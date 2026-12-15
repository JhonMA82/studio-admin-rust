
import { PREFERENCE_REGISTRY, type PreferenceKey, type PreferenceValueMap } from "../contracts/preferences";
import { THEME_TOKEN_NAMES, type ResolvedThemeMode, type ThemeDefinition, type ThemeMode } from "../contracts/themes";
import { findCustomTheme, loadCustomThemesSync } from "../persistence/custom-themes";
import { resolveThemeWithBuiltins } from "../resolver/resolve";
import { applyBranding, loadBrandingSync } from "../branding/branding";

export function resolveThemeMode(mode: ThemeMode, prefersDark?: boolean): ResolvedThemeMode {
  if (mode === "system") return prefersDark ? "dark" : "light";
  return mode === "dark" ? "dark" : "light";
}

function systemPrefersDark(): boolean {
  if (typeof window === "undefined" || !window.matchMedia) return false;
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function applyThemeMode(mode: ThemeMode): ResolvedThemeMode {
  const resolved = resolveThemeMode(mode, systemPrefersDark());
  if (typeof document === "undefined") return resolved;
  const doc = document.documentElement;
  doc.setAttribute("data-theme-mode", mode);
  doc.classList.add("disable-transitions");
  doc.classList.toggle("dark", resolved === "dark");
  doc.style.colorScheme = resolved;
  if (typeof requestAnimationFrame === "function") {
    requestAnimationFrame(function () { doc.classList.remove("disable-transitions"); });
  }
  return resolved;
}

export function applyPreference<K extends PreferenceKey>(key: K, value: PreferenceValueMap[K]): ResolvedThemeMode | undefined {
  if (key === "theme_mode") return applyThemeMode(value as ThemeMode);
  if (typeof document === "undefined") return undefined;
  document.documentElement.setAttribute(PREFERENCE_REGISTRY[key].attribute as string, value as string);
  return undefined;
}

export function applyPreferences(values: PreferenceValueMap): ResolvedThemeMode {
  let resolved: ResolvedThemeMode = "light";
  const keys = Object.keys(values) as PreferenceKey[];
  for (const key of keys) {
    const r = applyPreference(key, values[key]);
    if (r) resolved = r;
  }
  return resolved;
}

const appliedCustomTokenProps: Set<string> = new Set<string>();

export function applyCustomThemeTokens(theme: ThemeDefinition | null, mode: ResolvedThemeMode): void {
  if (typeof document === "undefined") return;
  const root = document.documentElement;
  const bootTokens = root.getAttribute("data-studio-boot-tokens");
  if (bootTokens !== null) {
    for (const name of THEME_TOKEN_NAMES) {
      if (bootTokens.split(" ").includes(name)) appliedCustomTokenProps.add(name);
    }
    root.removeAttribute("data-studio-boot-tokens");
  }
  for (const name of Array.from(appliedCustomTokenProps)) {
    root.style.removeProperty("--" + name);
    appliedCustomTokenProps.delete(name);
  }
  if (!theme) return;
  const merged: Record<string, string> = {};
  const sources = [theme.tokens.shared, mode === "dark" ? theme.tokens.dark : theme.tokens.light];
  for (const src of sources) {
    for (const key of Object.keys(src)) {
      const v = src[key as keyof typeof src];
      if (typeof v === "string") merged[key] = v;
    }
  }
  for (const key of Object.keys(merged)) {
    root.style.setProperty("--" + key, merged[key]);
    appliedCustomTokenProps.add(key);
  }
}

export function applyActiveTheme(values: PreferenceValueMap, resolved: ResolvedThemeMode): void {
  const custom = findCustomTheme(values.theme_preset);
  let theme = custom;
  if (custom && custom.extends) {
    try {
      theme = resolveThemeWithBuiltins(custom, loadCustomThemesSync());
    } catch {
      theme = custom;
    }
  }
  // Clear any previous branding override first so the captured "original"
  // inline values reflect the active theme tokens rather than old branding.
  applyBranding({ name: "" });
  applyCustomThemeTokens(theme, resolved);
  applyBranding(loadBrandingSync());
}

export function subscribeToSystemTheme(onChange: (mode: ResolvedThemeMode) => void): () => void {
  if (typeof window === "undefined" || !window.matchMedia) return function () { return undefined; };
  const media = window.matchMedia("(prefers-color-scheme: dark)");
  if (!media) return function () { return undefined; };
  const listener = function (event: MediaQueryListEvent) { onChange(event.matches ? "dark" : "light"); };
  media.addEventListener("change", listener);
  return function () { media.removeEventListener("change", listener); };
}
