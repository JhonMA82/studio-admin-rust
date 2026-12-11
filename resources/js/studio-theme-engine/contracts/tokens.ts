export const THEME_TOKEN_NAMES = [
  "background", "foreground",
  "card", "card-foreground",
  "popover", "popover-foreground",
  "primary", "primary-foreground",
  "secondary", "secondary-foreground",
  "muted", "muted-foreground",
  "accent", "accent-foreground",
  "destructive",
  "border", "input", "ring",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
  "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground",
  "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
  "success", "success-foreground",
  "warning", "warning-foreground",
  "info", "info-foreground",
  "error", "focus", "selected",
  "radius",
  "shadow-2xs", "shadow-xs", "shadow-sm", "shadow", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl",
  "font-sans", "font-heading", "font-mono",
  "pending", "chart-grid", "chart-axis",
  "chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5",
  "text-scale", "leading", "tracking",
  "motion-duration", "motion-easing", "disabled-opacity",
  "font-weight-normal", "font-weight-medium", "font-weight-semibold", "font-weight-bold",
] as const;
export type ThemeTokenName = (typeof THEME_TOKEN_NAMES)[number];
export type ThemeTokenMap = Partial<Record<ThemeTokenName, string>>;

export const COLOR_TOKENS: readonly string[] = [
  "background", "foreground", "card", "card-foreground", "popover", "popover-foreground",
  "primary", "primary-foreground", "secondary", "secondary-foreground", "muted", "muted-foreground",
  "accent", "accent-foreground", "destructive", "border", "input", "ring",
  "chart-1", "chart-2", "chart-3", "chart-4", "chart-5",
  "sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground",
  "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring",
  "success", "success-foreground", "warning", "warning-foreground", "info", "info-foreground",
  "error", "focus", "selected", "pending", "chart-grid", "chart-axis",
  "chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5",
];
export const SHADOW_TOKENS: readonly string[] = ["shadow-2xs", "shadow-xs", "shadow-sm", "shadow", "shadow-md", "shadow-lg", "shadow-xl", "shadow-2xl"];
export const FONT_TOKENS: readonly string[] = ["font-sans", "font-heading", "font-mono"];
export const NUMERIC_TOKENS: readonly string[] = ["text-scale", "leading", "tracking", "motion-duration", "motion-easing", "disabled-opacity", "font-weight-normal", "font-weight-medium", "font-weight-semibold", "font-weight-bold"];

export const DEFAULT_TOKENS_LIGHT: Record<string, string> = {
  background: "oklch(1 0 0)", foreground: "oklch(0.145 0 0)",
  card: "oklch(1 0 0)", "card-foreground": "oklch(0.145 0 0)",
  popover: "oklch(1 0 0)", "popover-foreground": "oklch(0.145 0 0)",
  primary: "oklch(0.205 0 0)", "primary-foreground": "oklch(0.985 0 0)",
  secondary: "oklch(0.97 0 0)", "secondary-foreground": "oklch(0.205 0 0)",
  muted: "oklch(0.97 0 0)", "muted-foreground": "oklch(0.556 0 0)",
  accent: "oklch(0.97 0 0)", "accent-foreground": "oklch(0.205 0 0)",
  destructive: "oklch(0.577 0.245 27.325)",
  border: "oklch(0.922 0 0)", input: "oklch(0.922 0 0)", ring: "oklch(0.708 0 0)",
  "chart-1": "oklch(0.87 0 0)", "chart-2": "oklch(0.556 0 0)", "chart-3": "oklch(0.439 0 0)", "chart-4": "oklch(0.371 0 0)", "chart-5": "oklch(0.269 0 0)",
  sidebar: "oklch(0.985 0 0)", "sidebar-foreground": "oklch(0.145 0 0)",
  "sidebar-primary": "oklch(0.205 0 0)", "sidebar-primary-foreground": "oklch(0.985 0 0)",
  "sidebar-accent": "oklch(0.97 0 0)", "sidebar-accent-foreground": "oklch(0.205 0 0)",
  "sidebar-border": "oklch(0.922 0 0)", "sidebar-ring": "oklch(0.708 0 0)",
  success: "oklch(0.45 0.13 163.293)", "success-foreground": "oklch(0.985 0 0)",
  warning: "oklch(0.828 0.189 84.429)", "warning-foreground": "oklch(0.21 0.034 264.665)",
  info: "oklch(0.45 0.14 241.966)", "info-foreground": "oklch(0.985 0 0)",
  pending: "oklch(0.45 0.14 241.966)",
  "chart-grid": "oklch(0.922 0 0)", "chart-axis": "oklch(0.556 0 0)",
  "chart-seq-1": "oklch(0.85 0.08 240)", "chart-seq-2": "oklch(0.72 0.12 240)", "chart-seq-3": "oklch(0.6 0.15 240)", "chart-seq-4": "oklch(0.48 0.17 240)", "chart-seq-5": "oklch(0.36 0.18 240)",
  radius: "0.625rem",
  "text-scale": "1", leading: "1.5", tracking: "0em",
  "motion-duration": "200ms", "motion-easing": "ease", "disabled-opacity": "0.5",
  "font-weight-normal": "400", "font-weight-medium": "500", "font-weight-semibold": "600", "font-weight-bold": "700",
};

export const DEFAULT_TOKENS_DARK: Record<string, string> = {
  background: "oklch(0.145 0 0)", foreground: "oklch(0.985 0 0)",
  card: "oklch(0.205 0 0)", "card-foreground": "oklch(0.985 0 0)",
  popover: "oklch(0.205 0 0)", "popover-foreground": "oklch(0.985 0 0)",
  primary: "oklch(0.922 0 0)", "primary-foreground": "oklch(0.205 0 0)",
  secondary: "oklch(0.269 0 0)", "secondary-foreground": "oklch(0.985 0 0)",
  muted: "oklch(0.269 0 0)", "muted-foreground": "oklch(0.708 0 0)",
  accent: "oklch(0.269 0 0)", "accent-foreground": "oklch(0.985 0 0)",
  destructive: "oklch(0.704 0.191 22.216)",
  border: "oklch(1 0 0 / 10%)", input: "oklch(1 0 0 / 15%)", ring: "oklch(0.556 0 0)",
  "chart-1": "oklch(0.87 0 0)", "chart-2": "oklch(0.556 0 0)", "chart-3": "oklch(0.439 0 0)", "chart-4": "oklch(0.371 0 0)", "chart-5": "oklch(0.269 0 0)",
  sidebar: "oklch(0.205 0 0)", "sidebar-foreground": "oklch(0.985 0 0)",
  "sidebar-primary": "oklch(0.488 0.243 264.376)", "sidebar-primary-foreground": "oklch(0.985 0 0)",
  "sidebar-accent": "oklch(0.269 0 0)", "sidebar-accent-foreground": "oklch(0.985 0 0)",
  "sidebar-border": "oklch(1 0 0 / 10%)", "sidebar-ring": "oklch(0.556 0 0)",
  success: "oklch(0.696 0.17 162.48)", "success-foreground": "oklch(0.145 0 0)",
  warning: "oklch(0.769 0.188 70.08)", "warning-foreground": "oklch(0.21 0.034 264.665)",
  info: "oklch(0.68 0.17 237.323)", "info-foreground": "oklch(0.145 0 0)",
  pending: "oklch(0.68 0.17 237.323)",
  "chart-grid": "oklch(1 0 0 / 10%)", "chart-axis": "oklch(0.708 0 0)",
  "chart-seq-1": "oklch(0.88 0.06 240)", "chart-seq-2": "oklch(0.78 0.1 240)", "chart-seq-3": "oklch(0.68 0.13 240)", "chart-seq-4": "oklch(0.58 0.15 240)", "chart-seq-5": "oklch(0.48 0.16 240)",
  radius: "0.625rem",
  "text-scale": "1", leading: "1.5", tracking: "0em",
  "motion-duration": "200ms", "motion-easing": "ease", "disabled-opacity": "0.5",
  "font-weight-normal": "400", "font-weight-medium": "500", "font-weight-semibold": "600", "font-weight-bold": "700",
};

export const TOKEN_SCHEMA_VERSION = 1;

// Self-contained factory: the bootstrap serializes this source with buildThemeValidationExpression().
export function createTokenValueValidation(lists: { COLOR_TOKENS: readonly string[]; FONT_TOKENS: readonly string[]; SHADOW_TOKENS: readonly string[] }) {
  const TOKEN_VALUE_PATTERNS = {
    color: /^(#[0-9a-f]{3}|#[0-9a-f]{4}|#[0-9a-f]{6}|#[0-9a-f]{8}|(?:oklch|oklab|lch|lab|rgb|rgba|hsl|hsla|color)\([-+\d.%\s,/a-z]+\)|var\(--[a-z][a-z0-9-]*\)|transparent|currentcolor)$/i,
    radius: /^(\d+(?:\.\d+)?)(rem|px)$/,
    fontVar: /^var\(--font-[a-z0-9-]+\)$/,
    fontName: /^[A-Za-z][A-Za-z0-9 _-]{0,60}$/,
  };
  function isValidColorValue(value: string): boolean {
    return TOKEN_VALUE_PATTERNS.color.test(value.trim());
  }
  function validateTokenValue(token: string, value: unknown): string | null {
    if (typeof value !== "string") return null;
    const v = value.trim();
    if (v.length === 0 || v.length > 220) return null;
    if (/url\s*\(|expression|[<>;{}]|\/\*|javascript:/i.test(v) || v.includes("\\")) return null;
    if (token === "text-scale" || token === "leading" || token === "disabled-opacity") {
      const n = Number(v);
      if (!Number.isFinite(n)) return null;
      if (token === "text-scale") return n >= 0.8 && n <= 1.3 ? v : null;
      if (token === "leading") return n >= 1 && n <= 2 ? v : null;
      return n >= 0.2 && n <= 1 ? v : null;
    }
    if (token === "tracking") {
      const m = /^(-?\d+(?:\.\d+)?)(em|rem)$/.exec(v);
      if (!m) return null;
      const n = parseFloat(m[1]);
      return n >= -0.05 && n <= 0.25 ? v : null;
    }
    if (token === "motion-duration") {
      const m = /^(\d+)ms$/.exec(v);
      return m && parseInt(m[1], 10) <= 1000 ? v : null;
    }
    if (token === "motion-easing") {
      if (["linear", "ease", "ease-in", "ease-out", "ease-in-out"].indexOf(v) >= 0) return v;
      return /^cubic-bezier\(\s*-?[\d.]+\s*(,\s*-?[\d.]+\s*){3}\)$/.test(v) ? v : null;
    }
    if (token.indexOf("font-weight-") === 0) {
      const n = Number(v);
      return Number.isInteger(n) && n >= 100 && n <= 900 ? v : null;
    }
    if (lists.COLOR_TOKENS.indexOf(token) >= 0) return TOKEN_VALUE_PATTERNS.color.test(v) ? v : null;
    if (token === "radius") {
      const m = TOKEN_VALUE_PATTERNS.radius.exec(v);
      if (!m) return null;
      const num = parseFloat(m[1]);
      if (m[2] === "rem") return num >= 0 && num <= 2.5 ? v : null;
      return num >= 0 && num <= 40 ? v : null;
    }
    if (lists.SHADOW_TOKENS.indexOf(token) >= 0) return v.length <= 200 ? v : null;
    if (lists.FONT_TOKENS.indexOf(token) >= 0) {
      return TOKEN_VALUE_PATTERNS.fontVar.test(v) || TOKEN_VALUE_PATTERNS.fontName.test(v) ? v : null;
    }
    return null;
  }
  return { isValidColorValue, validateTokenValue };
}

const defaultTokenValidation = createTokenValueValidation({ COLOR_TOKENS, FONT_TOKENS, SHADOW_TOKENS });
export const isValidColorValue: (value: string) => boolean = defaultTokenValidation.isValidColorValue;
export const validateTokenValue: (token: string, value: unknown) => string | null = defaultTokenValidation.validateTokenValue;

// Self-contained (no module-scope refs beyond its argument) so the bootstrap can embed its source.
export function findCircularTokenReferences(overrides: Record<string, string>): string[] {
  const fallbackReferences: Record<string, string> = {
    error: "var(--destructive)",
    focus: "var(--ring)",
    selected: "var(--accent)",
    pending: "var(--info)",
  };
  const available: Record<string, string> = { ...fallbackReferences, ...overrides };
  const reference = /var\(\s*--([a-z][a-z0-9-]*)\s*\)/gi;
  const state = new Map<string, number>(); // 1=visiting, 2=done
  const stack: string[] = [];
  const circular = new Set<string>();
  function visit(token: string): void {
    const s = state.get(token);
    if (s === 2) return;
    if (s === 1) {
      for (const t of stack.slice(stack.indexOf(token))) circular.add(t);
      circular.add(token);
      return;
    }
    state.set(token, 1);
    stack.push(token);
    const value = available[token] ?? "";
    for (const match of value.matchAll(reference)) {
      if (Object.hasOwn(available, match[1])) visit(match[1]);
    }
    stack.pop();
    state.set(token, 2);
  }
  for (const token of Object.keys(overrides)) visit(token);
  return [...circular].filter((t) => Object.hasOwn(overrides, t));
}

export const TOKENS_BY_ROLE = {
  semantic: COLOR_TOKENS,
  primitive: [
    ...FONT_TOKENS, ...SHADOW_TOKENS, "radius", "text-scale", "leading", "tracking",
    "motion-duration", "motion-easing", "disabled-opacity",
    "font-weight-normal", "font-weight-medium", "font-weight-semibold", "font-weight-bold",
  ],
  // Owned by app/component CSS; not accepted in theme JSON.
  component: ["card-spacing"],
  layout: ["sidebar-width", "sidebar-width-icon", "header-height", "dashboard-header-height"],
} as const;

const singleReference = /^var\(--([a-z][a-z0-9-]*)\)$/;
const numberChannel = /^(?:none|[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?(?:%|deg|grad|rad|turn)?)$/i;
const colorSpaces = new Set(["srgb", "srgb-linear", "display-p3", "a98-rgb", "prophoto-rgb", "rec2020", "xyz", "xyz-d50", "xyz-d65"]);

export function validateTokenOverrides(input: unknown): ThemeTokenMap {
  if (typeof input !== "object" || input === null || Array.isArray(input)) {
    throw new TypeError("Token overrides must be an object");
  }
  const themeTokens = new Set<string>(THEME_TOKEN_NAMES as readonly string[]);
  const sanitized: Record<string, string> = {};
  for (const [token, raw] of Object.entries(input)) {
    if (!themeTokens.has(token)) throw new TypeError("Unknown theme token: " + token);
    const value = validateTokenValue(token, raw);
    if (value === null) throw new TypeError("Invalid value for theme token: " + token);
    if (COLOR_TOKENS.includes(token)) {
      const target = singleReference.exec(value)?.[1];
      if (target && !COLOR_TOKENS.includes(target)) throw new TypeError("Invalid color reference: " + token + " → " + target);
      if (!target && !/^#[a-f\d]{3,8}$|^(transparent|currentcolor)$/i.test(value)) {
        const channels = value.slice(value.indexOf("(") + 1, -1).trim().split(/[\s,\/]+/);
        if (value.toLowerCase().startsWith("color(") && !colorSpaces.has(channels.shift()?.toLowerCase() ?? "")) {
          throw new TypeError("Unknown color space for theme token: " + token);
        }
        if (channels.length < 3 || channels.length > 4 || channels.some((c) => !numberChannel.test(c))) {
          throw new TypeError("Invalid color channels for theme token: " + token);
        }
      }
    }
    sanitized[token] = value;
  }
  const circular = findCircularTokenReferences(sanitized);
  if (circular.length) throw new TypeError("Circular token reference: " + circular[0]);
  return sanitized;
}
