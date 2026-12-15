
import { PREFERENCE_KEYS, type PreferenceKey, type StoredPreferences } from "../contracts/preferences";
import { migrateStoredPreferences } from "../resolver/resolve";
import { sanitizeStoredPreferences } from "../validation/validate";

export interface PreferencesAdapter {
  load(): Promise<StoredPreferences | null>;
  save(preferences: Partial<StoredPreferences>): Promise<void>;
  reset(): Promise<void>;
}

export interface StorageLike {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
}

export interface CookieDocumentLike {
  cookie: string;
}

export interface ServerTransport {
  load(): Promise<unknown>;
  save(preferences: Partial<StoredPreferences>): Promise<void>;
  reset?(): Promise<void>;
}

export const CROSS_TAB_PREFIX = "studio:pref:";

export function parseCookieString(cookieString: string): Record<string, string> {
  const out: Record<string, string> = {};
  if (!cookieString) return out;
  const parts = cookieString.split(";");
  for (const part of parts) {
    const trimmed = part.trim();
    const eq = trimmed.indexOf("=");
    if (eq <= 0) continue;
    const name = trimmed.slice(0, eq).trim();
    let value = trimmed.slice(eq + 1).trim();
    try { value = decodeURIComponent(value); } catch { /* keep raw */ }
    out[name] = value;
  }
  return out;
}

export function readCookieValue(name: string, cookieString: string): string | null {
  const parsed = parseCookieString(cookieString);
  return Object.hasOwn(parsed, name) ? parsed[name] : null;
}

export function defaultStorage(): StorageLike | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage;
  } catch { return null; }
}

export function defaultCookieDocument(): CookieDocumentLike | null {
  if (typeof document === "undefined") return null;
  return document;
}

function cloneStored(input: StoredPreferences): StoredPreferences {
  return migrateStoredPreferences(input).stored;
}

export class MemoryAdapter implements PreferencesAdapter {
  private data: StoredPreferences | null;
  constructor(initial: StoredPreferences | null = null) {
    this.data = initial ? cloneStored(initial) : null;
  }
  load(): Promise<StoredPreferences | null> {
    return Promise.resolve(this.data ? { ...this.data } : null);
  }
  save(preferences: Partial<StoredPreferences>): Promise<void> {
    const merged: StoredPreferences = { ...(this.data || {}), ...preferences };
    this.data = cloneStored(merged);
    return Promise.resolve();
  }
  reset(): Promise<void> {
    this.data = null;
    return Promise.resolve();
  }
}

export interface CookieAdapterOptions {
  document?: CookieDocumentLike | null;
  storage?: StorageLike | null;
  maxAgeSeconds?: number;
}

export class CookieAdapter implements PreferencesAdapter {
  private doc: CookieDocumentLike | null;
  private storage: StorageLike | null;
  private maxAge: number;
  constructor(options: CookieAdapterOptions = {}) {
    this.doc = options.document !== undefined ? options.document : defaultCookieDocument();
    this.storage = options.storage !== undefined ? options.storage : defaultStorage();
    this.maxAge = options.maxAgeSeconds || 60 * 60 * 24 * 365;
  }
  load(): Promise<StoredPreferences | null> {
    if (!this.doc) return Promise.resolve(null);
    const cookies = parseCookieString(this.doc.cookie || "");
    const raw: Record<string, unknown> = {};
    let found = false;
    for (const key of PREFERENCE_KEYS) {
      if (Object.hasOwn(cookies, key)) { raw[key] = cookies[key]; found = true; }
    }
    if (!found) return Promise.resolve(null);
    return Promise.resolve(migrateStoredPreferences(raw).stored);
  }
  save(preferences: Partial<StoredPreferences>): Promise<void> {
    const sanitized = sanitizeStoredPreferences(preferences).value;
    if (!this.doc) return Promise.resolve();
    for (const key of PREFERENCE_KEYS) {
      const value = sanitized[key];
      if (value === undefined) continue;
      this.doc.cookie = key + "=" + encodeURIComponent(value as string) + "; path=/; max-age=" + this.maxAge + "; SameSite=Lax";
      if (this.storage) {
        try { this.storage.setItem(CROSS_TAB_PREFIX + key, value as string); } catch { /* mirror is best-effort */ }
      }
    }
    return Promise.resolve();
  }
  reset(): Promise<void> {
    if (!this.doc) return Promise.resolve();
    for (const key of PREFERENCE_KEYS) {
      this.doc.cookie = key + "=; path=/; max-age=0; SameSite=Lax";
      if (this.storage) { try { this.storage.removeItem(CROSS_TAB_PREFIX + key); } catch { /* ignore */ } }
    }
    return Promise.resolve();
  }
}

export class LocalStorageAdapter implements PreferencesAdapter {
  private storage: StorageLike | null;
  constructor(storage?: StorageLike | null) {
    this.storage = storage !== undefined ? storage : defaultStorage();
  }
  load(): Promise<StoredPreferences | null> {
    if (!this.storage) return Promise.resolve(null);
    const raw: Record<string, unknown> = {};
    let found = false;
    for (const key of PREFERENCE_KEYS) {
      const v = this.storage.getItem(key);
      if (v !== null) { raw[key] = v; found = true; }
    }
    if (!found) return Promise.resolve(null);
    return Promise.resolve(migrateStoredPreferences(raw).stored);
  }
  async save(preferences: Partial<StoredPreferences>): Promise<void> {
    if (!this.storage) throw new Error("localStorage unavailable");
    const sanitized = sanitizeStoredPreferences(preferences).value;
    for (const key of PREFERENCE_KEYS) {
      const value = sanitized[key];
      if (value !== undefined) this.storage.setItem(key, value as string);
    }
    return Promise.resolve();
  }
  reset(): Promise<void> {
    if (this.storage) for (const key of PREFERENCE_KEYS) this.storage.removeItem(key);
    return Promise.resolve();
  }
}

export interface ServerTransportAdapterOptions {
  retries?: number;
  retryDelayMs?: number;
}

export class ServerTransportAdapter implements PreferencesAdapter {
  private transport: ServerTransport;
  private retries: number;
  private delayMs: number;
  lastError: unknown = null;
  constructor(transport: ServerTransport, options: ServerTransportAdapterOptions = {}) {
    this.transport = transport;
    this.retries = options.retries === undefined ? 1 : options.retries;
    this.delayMs = options.retryDelayMs || 0;
  }
  async load(): Promise<StoredPreferences | null> {
    try {
      const raw = await this.transport.load();
      if (raw === null || raw === undefined) return null;
      return migrateStoredPreferences(raw).stored;
    } catch (e) {
      this.lastError = e;
      return null;
    }
  }
  async save(preferences: Partial<StoredPreferences>): Promise<void> {
    const sanitized = sanitizeStoredPreferences(preferences).value;
    let attempt = 0;
    let lastError: unknown = null;
    while (attempt <= this.retries) {
      try {
        await this.transport.save(sanitized);
        this.lastError = null;
        return;
      } catch (e) {
        lastError = e;
        attempt += 1;
        if (attempt <= this.retries && this.delayMs > 0) {
          const delay = this.delayMs;
          await new Promise(function (resolve) { setTimeout(resolve, delay); });
        }
      }
    }
    this.lastError = lastError;
    throw lastError instanceof Error ? lastError : new Error("server transport save failed");
  }
  async reset(): Promise<void> {
    if (this.transport.reset) {
      await this.transport.reset();
      return;
    }
    const cleared: StoredPreferences = {};
    await this.transport.save(cleared);
  }
}

export function subscribeCrossTabPreferences(
  handler: (key: PreferenceKey, value: string) => void,
  target?: Window | null,
): () => void {
  const win = target !== undefined ? target : (typeof window === "undefined" ? null : window);
  if (!win || typeof win.addEventListener !== "function") return function () { return undefined; };
  const listener = function (event: Event) {
    const storageEvent = event as StorageEvent;
    if (!storageEvent.key) return;
    let key = "";
    if (storageEvent.key.indexOf(CROSS_TAB_PREFIX) === 0) key = storageEvent.key.slice(CROSS_TAB_PREFIX.length);
    else if (PREFERENCE_KEYS.indexOf(storageEvent.key as PreferenceKey) >= 0) key = storageEvent.key;
    else return;
    if (typeof storageEvent.newValue === "string") handler(key as PreferenceKey, storageEvent.newValue);
  };
  win.addEventListener("storage", listener);
  return function () { win.removeEventListener("storage", listener); };
}
