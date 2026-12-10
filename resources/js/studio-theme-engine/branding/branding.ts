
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
  try { raw = store.getItem(BRANDING_KEY); } catch (e) { return { name: "" }; }
  if (!raw) return { name: "" };
  let parsed: unknown = null;
  try { parsed = JSON.parse(raw); } catch (e) { return { name: "" }; }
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

export function applyBranding(config: BrandingConfig, doc?: Document): void {
  const d = doc || (typeof document !== "undefined" ? document : null);
  if (!d || !d.documentElement) return;
  const root = d.documentElement;
  if (config.usePrimaryColor && config.primaryColor) {
    root.style.setProperty("--primary", config.primaryColor);
    root.style.setProperty("--primary-foreground", pickVisibleForeground(config.primaryColor));
  }
  if (config.favicon) {
    let link = d.querySelector('link[rel="icon"]') as HTMLLinkElement | null;
    if (!link) {
      link = d.createElement("link");
      link.rel = "icon";
      d.head.appendChild(link);
    }
    link.href = config.favicon;
  }
  if (config.name) d.title = config.name;
}
