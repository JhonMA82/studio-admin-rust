
function clamp01(n: number): number { return n < 0 ? 0 : n > 1 ? 1 : n; }

export interface SrgbStop { r: number; g: number; b: number; alpha: number }

function srgbToLinear(c: number): number {
  return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
}

export function parseColor(value: string): SrgbStop | null {
  const v = value.trim().toLowerCase();
  if (v === "transparent") return { r: 0, g: 0, b: 0, alpha: 0 };
  if (v.charAt(0) === "#") {
    const hex = v.slice(1);
    if (hex.length === 3 || hex.length === 4) {
      return { r: parseInt(hex.charAt(0) + hex.charAt(0), 16) / 255, g: parseInt(hex.charAt(1) + hex.charAt(1), 16) / 255, b: parseInt(hex.charAt(2) + hex.charAt(2), 16) / 255, alpha: hex.length === 4 ? parseInt(hex.charAt(3) + hex.charAt(3), 16) / 255 : 1 };
    }
    if (hex.length === 6 || hex.length === 8) {
      return { r: parseInt(hex.slice(0, 2), 16) / 255, g: parseInt(hex.slice(2, 4), 16) / 255, b: parseInt(hex.slice(4, 6), 16) / 255, alpha: hex.length === 8 ? parseInt(hex.slice(6, 8), 16) / 255 : 1 };
    }
    return null;
  }
  const fn = /^(rgba?|hsla?|oklch|oklab)\(([^)]*)\)$/i.exec(v);
  if (!fn) return null;
  const kind = fn[1].toLowerCase();
  const rawBody = fn[2].trim();
  let alpha = 1;
  let channelBody = rawBody;
  const slash = rawBody.indexOf("/");
  const parseAlpha = function (raw: string): number {
    const parsed = raw.trim().endsWith("%") ? parseFloat(raw) / 100 : parseFloat(raw);
    return Number.isNaN(parsed) ? NaN : clamp01(parsed);
  };
  if (slash >= 0) {
    alpha = parseAlpha(rawBody.slice(slash + 1));
    channelBody = rawBody.slice(0, slash).trim();
  }
  const body = channelBody.split(/\s*,\s*|\s+/).filter(Boolean);
  if (slash < 0 && body.length === 4) {
    alpha = parseAlpha(body.pop() as string);
  }
  const nums: number[] = [];
  for (const part of body) {
    if (part.endsWith("%")) nums.push(parseFloat(part) / 100);
    else nums.push(parseFloat(part));
  }
  if (nums.length < 3 || nums.some(function (n) { return Number.isNaN(n); }) || Number.isNaN(alpha)) return null;
  if (kind === "rgb" || kind === "rgba") {
    const conv = function (n: number) { return n > 1 ? n / 255 : n; };
    return { r: clamp01(conv(nums[0])), g: clamp01(conv(nums[1])), b: clamp01(conv(nums[2])), alpha: alpha };
  }
  if (kind === "hsl" || kind === "hsla") {
    const h = (((nums[0] % 360) + 360) % 360) / 360;
    const s = clamp01(nums[1]);
    const l = clamp01(nums[2]);
    const chroma = (1 - Math.abs(2 * l - 1)) * s;
    const x = chroma * (1 - Math.abs(((h * 6) % 2) - 1));
    const m = l - chroma / 2;
    let rgb: [number, number, number] = [chroma, x, 0];
    if (h < 1 / 6) rgb = [chroma, x, 0];
    else if (h < 2 / 6) rgb = [x, chroma, 0];
    else if (h < 3 / 6) rgb = [0, chroma, x];
    else if (h < 4 / 6) rgb = [0, x, chroma];
    else if (h < 5 / 6) rgb = [x, 0, chroma];
    else rgb = [chroma, 0, x];
    return { r: clamp01(rgb[0] + m), g: clamp01(rgb[1] + m), b: clamp01(rgb[2] + m), alpha: alpha };
  }
  // oklch / oklab -> linear sRGB (Ottosson matrices), then gamma for display-space stop
  let L = nums[0];
  let A = 0;
  let B = 0;
  if (kind === "oklch") {
    const C = nums[1] || 0;
    const H = (nums[2] || 0) * (Math.PI / 180);
    A = C * Math.cos(H);
    B = C * Math.sin(H);
  } else {
    A = nums[1] || 0;
    B = nums[2] || 0;
  }
  if (L <= 1 && kind === "oklch" && body[0].endsWith("%")) L = nums[0];
  const l_ = L + 0.3963377774 * A + 0.2158037573 * B;
  const m_ = L - 0.1055613458 * A - 0.0638541728 * B;
  const s_ = L - 0.0894841775 * A - 1.2914855480 * B;
  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;
  const linR = clamp01(4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3);
  const linG = clamp01(-1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3);
  const linB = clamp01(-0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3);
  const toSrgb = function (c: number) { return c <= 0.0031308 ? 12.92 * c : 1.055 * (c ** (1 / 2.4)) - 0.055; };
  return { r: clamp01(toSrgb(linR)), g: clamp01(toSrgb(linG)), b: clamp01(toSrgb(linB)), alpha: alpha };
}

export function relativeLuminance(color: SrgbStop): number {
  return 0.2126 * srgbToLinear(color.r) + 0.7152 * srgbToLinear(color.g) + 0.0722 * srgbToLinear(color.b);
}

export function contrastRatio(fgValue: string, bgValue: string): number | null {
  const fg = parseColor(fgValue);
  const bg = parseColor(bgValue);
  if (!fg || !bg) return null;
  const l1 = relativeLuminance(fg);
  const l2 = relativeLuminance(bg);
  const hi = Math.max(l1, l2);
  const lo = Math.min(l1, l2);
  return (hi + 0.05) / (lo + 0.05);
}

export interface ContrastCheck {
  pair: string;
  fgToken: string;
  bgToken: string;
  ratio: number | null;
  passesAA: boolean;
  passesLargeText: boolean;
}

export const CONTRAST_PAIRS: Array<{ pair: string; fg: string; bg: string }> = [
  { pair: "foreground/background", fg: "foreground", bg: "background" },
  { pair: "card-foreground/card", fg: "card-foreground", bg: "card" },
  { pair: "primary-foreground/primary", fg: "primary-foreground", bg: "primary" },
  { pair: "muted-foreground/muted", fg: "muted-foreground", bg: "muted" },
  { pair: "accent-foreground/accent", fg: "accent-foreground", bg: "accent" },
  { pair: "popover-foreground/popover", fg: "popover-foreground", bg: "popover" },
  { pair: "sidebar-foreground/sidebar", fg: "sidebar-foreground", bg: "sidebar" },
  { pair: "success-foreground/success", fg: "success-foreground", bg: "success" },
  { pair: "warning-foreground/warning", fg: "warning-foreground", bg: "warning" },
  { pair: "info-foreground/info", fg: "info-foreground", bg: "info" },
];

export function checkContrast(tokens: Record<string, string>): ContrastCheck[] {
  return CONTRAST_PAIRS.map(function (p) {
    const fg = tokens[p.fg];
    const bg = tokens[p.bg];
    const ratio = fg && bg ? contrastRatio(fg, bg) : null;
    return {
      pair: p.pair, fgToken: p.fg, bgToken: p.bg, ratio: ratio,
      passesAA: ratio !== null && ratio >= 4.5,
      passesLargeText: ratio !== null && ratio >= 3,
    };
  });
}

export function pickVisibleForeground(bgValue: string): string {
  const onBlack = contrastRatio("#000000", bgValue);
  const onWhite = contrastRatio("#ffffff", bgValue);
  if (onBlack === null || onWhite === null) return "#ffffff";
  return onBlack >= onWhite ? "#000000" : "#ffffff";
}
