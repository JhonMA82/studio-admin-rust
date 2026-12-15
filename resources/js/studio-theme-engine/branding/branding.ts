
import { defaultStorage, type StorageLike } from "../persistence/adapters";
import { pickVisibleForeground } from "../accessibility/contrast";

export interface BrandingConfig {
  name: string;
  logoLight?: string;
  logoDark?: string;
  logoReduced?: string;
  favicon?: string;
  primaryColor?: string;
  usePrimaryColor?: boolean;
}

export const BRANDING_KEY = "studio:branding";
export const BRANDING_EVENT = "studio:branding-changed";
const MAX_LOGO_CHARS = 300000;
const LOGO_PATTERN = /^data:image\/(png|jpeg|webp|svg\+xml);base64,/;
const COLOR_PATTERN = /^(#[0-9a-f]{3,8}|oklch\([^)]*\)|rgb\([^)]*\)|hsl\([^)]*\))$/i;

export function validateBranding(input: unknown): { value: BrandingConfig | null; issues: string[] } {
  const issues: string[] = [];
  if (typeof input !== "object" || input === null) return { value: null, issues: ["branding must be an object"] };
  const raw = input as Record<string, unknown>;
  const name = typeof raw.name === "string" ? raw.name.trim() : "";
  if (name.length > 60 || /[<>]/.test(name)) issues.push("invalid branding name");
  const out: BrandingConfig = { name: name };
  const logoFields = ["logoLight", "logoDark", "logoReduced", "favicon"] as const;
  for (const field of logoFields) {
    const v = raw[field];
    if (v === undefined || v === null || v === "") continue;
    if (typeof v !== "string" || !LOGO_PATTERN.test(v) || v.length > MAX_LOGO_CHARS) {
      issues.push("invalid logo data (only png/jpeg/webp/svg base64 up to ~220KB): " + field);
    } else {
      out[field] = v;
    }
  }
  if (typeof raw.primaryColor === "string" && raw.primaryColor !== "") {
    if (COLOR_PATTERN.test(raw.primaryColor) && !/url\(|;/.test(raw.primaryColor)) out.primaryColor = raw.primaryColor;
    else issues.push("invalid branding primary color");
  }
  if (typeof raw.usePrimaryColor === "boolean") out.usePrimaryColor = raw.usePrimaryColor;
  if (issues.length > 0 && issues.some(function (i) { return i.indexOf("invalid branding name") === 0 || i.indexOf("invalid logo") === 0 || i.indexOf("invalid branding primary") === 0; })) {
    // name-only configs with empty name are allowed (means: no override)
    if (issues.length === 1 && issues[0].indexOf("invalid branding name") === 0 && name === "") {
      return { value: { name: "" }, issues: [] };
    }
    return { value: null, issues: issues };
  }
  return { value: out, issues: issues };
}

export function loadBrandingSync(storage?: StorageLike | null): BrandingConfig {
  const store = storage !== undefined ? storage : defaultStorage();
  if (!store) return { name: "" };
  let raw: string | null = null;
  try { raw = store.getItem(BRANDING_KEY); } catch { return { name: "" }; }
  if (!raw) return { name: "" };
  let parsed: unknown = null;
  try { parsed = JSON.parse(raw); } catch { return { name: "" }; }
  const checked = validateBranding(parsed);
  return checked.value || { name: "" };
}

export function saveBranding(config: BrandingConfig, storage?: StorageLike | null): BrandingConfig {
  const checked = validateBranding(config);
  if (!checked.value) throw new Error("Invalid branding: " + checked.issues.join("; "));
  const store = storage !== undefined ? storage : defaultStorage();
  if (!store) throw new Error("localStorage unavailable for branding");
  store.setItem(BRANDING_KEY, JSON.stringify(checked.value));
  if (typeof window !== "undefined" && typeof window.dispatchEvent === "function") {
    window.dispatchEvent(new Event(BRANDING_EVENT));
  }
  return checked.value;
}

interface SavedInlineProperty {
  value: string;
  priority: string;
}

interface FaviconSnapshot {
  link: HTMLLinkElement | null;
  href: string;
  existed: boolean;
}

interface AppliedBrandingState {
  primary: SavedInlineProperty | null;
  primaryForeground: SavedInlineProperty | null;
  title: string | null;
  favicon: FaviconSnapshot | null;
}

const appliedBrandingState = new WeakMap<Document, AppliedBrandingState>();

function emptyBrandingState(): AppliedBrandingState {
  return { primary: null, primaryForeground: null, title: null, favicon: null };
}

function restoreInlineProperty(style: CSSStyleDeclaration, name: string, saved: SavedInlineProperty): void {
  if (saved.value) style.setProperty(name, saved.value, saved.priority);
  else style.removeProperty(name);
}

function findFaviconLink(d: Document): HTMLLinkElement | null {
  return d.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
}

export function applyBranding(config: BrandingConfig, doc?: Document): void {
  const d = doc || (typeof document !== "undefined" ? document : null);
  if (!d || !d.documentElement) return;
  const root = d.documentElement;
  const state = appliedBrandingState.get(d) || emptyBrandingState();

  if (config.usePrimaryColor && config.primaryColor) {
    if (!state.primary) {
      state.primary = {
        value: root.style.getPropertyValue("--primary"),
        priority: root.style.getPropertyPriority("--primary"),
      };
    }
    if (!state.primaryForeground) {
      state.primaryForeground = {
        value: root.style.getPropertyValue("--primary-foreground"),
        priority: root.style.getPropertyPriority("--primary-foreground"),
      };
    }
    root.style.setProperty("--primary", config.primaryColor);
    root.style.setProperty("--primary-foreground", pickVisibleForeground(config.primaryColor));
  } else {
    if (state.primary) {
      restoreInlineProperty(root.style, "--primary", state.primary);
      state.primary = null;
    }
    if (state.primaryForeground) {
      restoreInlineProperty(root.style, "--primary-foreground", state.primaryForeground);
      state.primaryForeground = null;
    }
  }

  if (config.favicon) {
    if (!state.favicon) {
      const existing = findFaviconLink(d);
      state.favicon = { link: existing, href: existing ? existing.href : "", existed: existing !== null };
    }
    let link = findFaviconLink(d);
    if (!link) {
      link = d.createElement("link");
      link.rel = "icon";
      d.head.appendChild(link);
    }
    link.href = config.favicon;
  } else if (state.favicon) {
    const snapshot = state.favicon;
    if (snapshot.existed && snapshot.link) {
      snapshot.link.href = snapshot.href;
    } else {
      const current = findFaviconLink(d);
      if (current && typeof current.remove === "function") current.remove();
      else if (current && current.parentNode) current.parentNode.removeChild(current);
    }
    state.favicon = null;
  }

  if (config.name) {
    if (state.title === null) state.title = d.title;
    d.title = config.name;
  } else if (state.title !== null) {
    d.title = state.title;
    state.title = null;
  }

  if (state.primary || state.primaryForeground || state.favicon || state.title !== null) {
    appliedBrandingState.set(d, state);
  } else {
    appliedBrandingState.delete(d);
  }
}
