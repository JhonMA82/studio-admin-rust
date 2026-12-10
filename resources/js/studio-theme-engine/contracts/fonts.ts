
export interface FontDefinition {
  id: string;
  label: string;
  family: string;
  fallback: "sans-serif" | "serif" | "monospace";
}

export const FONT_DEFINITIONS = [
  { id: "geist", label: "Geist", family: "Geist", fallback: "sans-serif" },
  { id: "inter", label: "Inter", family: "Inter", fallback: "sans-serif" },
  { id: "notoSans", label: "Noto Sans", family: "Noto Sans", fallback: "sans-serif" },
  { id: "nunitoSans", label: "Nunito Sans", family: "Nunito Sans", fallback: "sans-serif" },
  { id: "figtree", label: "Figtree", family: "Figtree", fallback: "sans-serif" },
  { id: "roboto", label: "Roboto", family: "Roboto", fallback: "sans-serif" },
  { id: "raleway", label: "Raleway", family: "Raleway", fallback: "sans-serif" },
  { id: "dmSans", label: "DM Sans", family: "DM Sans", fallback: "sans-serif" },
  { id: "publicSans", label: "Public Sans", family: "Public Sans", fallback: "sans-serif" },
  { id: "outfit", label: "Outfit", family: "Outfit", fallback: "sans-serif" },
  { id: "geistMono", label: "Geist Mono", family: "Geist Mono", fallback: "monospace" },
  { id: "geistPixelSquare", label: "Geist Pixel Square", family: "Geist Pixel Square", fallback: "sans-serif" },
  { id: "jetBrainsMono", label: "JetBrains Mono", family: "JetBrains Mono", fallback: "monospace" },
  { id: "geistSerif", label: "Geist Serif", family: "Geist Serif", fallback: "serif" },
  { id: "notoSerif", label: "Noto Serif", family: "Noto Serif", fallback: "serif" },
  { id: "robotoSlab", label: "Roboto Slab", family: "Roboto Slab", fallback: "serif" },
  { id: "merriweather", label: "Merriweather", family: "Merriweather", fallback: "serif" },
  { id: "lora", label: "Lora", family: "Lora", fallback: "serif" },
  { id: "playfairDisplay", label: "Playfair Display", family: "Playfair Display", fallback: "serif" },
] as const satisfies readonly FontDefinition[];

export type FontId = (typeof FONT_DEFINITIONS)[number]["id"];
export const FONT_IDS: readonly FontId[] = FONT_DEFINITIONS.map(function (f) { return f.id; });
export function isFontId(value: string): value is FontId {
  return FONT_IDS.indexOf(value as FontId) >= 0;
}
export function getFontDefinition(id: FontId): FontDefinition {
  const found = FONT_DEFINITIONS.find(function (f) { return f.id === id; });
  return found || FONT_DEFINITIONS[0];
}
