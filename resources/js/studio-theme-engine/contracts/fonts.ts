
export interface FontDefinition {
  id: string;
  label: string;
  family: string;
  fallback: "sans-serif" | "serif" | "monospace";
  variable: string;
}

export const FONT_DEFINITIONS = [
  { id: "geist", label: "Geist", family: "Geist", fallback: "sans-serif", variable: "--font-geist" },
  { id: "inter", label: "Inter", family: "Inter", fallback: "sans-serif", variable: "--font-inter" },
  { id: "notoSans", label: "Noto Sans", family: "Noto Sans", fallback: "sans-serif", variable: "--font-noto-sans" },
  { id: "nunitoSans", label: "Nunito Sans", family: "Nunito Sans", fallback: "sans-serif", variable: "--font-nunito-sans" },
  { id: "figtree", label: "Figtree", family: "Figtree", fallback: "sans-serif", variable: "--font-figtree" },
  { id: "roboto", label: "Roboto", family: "Roboto", fallback: "sans-serif", variable: "--font-roboto" },
  { id: "raleway", label: "Raleway", family: "Raleway", fallback: "sans-serif", variable: "--font-raleway" },
  { id: "dmSans", label: "DM Sans", family: "DM Sans", fallback: "sans-serif", variable: "--font-dm-sans" },
  { id: "publicSans", label: "Public Sans", family: "Public Sans", fallback: "sans-serif", variable: "--font-public-sans" },
  { id: "outfit", label: "Outfit", family: "Outfit", fallback: "sans-serif", variable: "--font-outfit" },
  { id: "geistMono", label: "Geist Mono", family: "Geist Mono", fallback: "monospace", variable: "--font-geist-mono" },
  { id: "geistPixelSquare", label: "Geist Pixel Square", family: "Geist Pixel Square", fallback: "sans-serif", variable: "--font-geist-pixel-square" },
  { id: "jetBrainsMono", label: "JetBrains Mono", family: "JetBrains Mono", fallback: "monospace", variable: "--font-jetbrains-mono" },
  { id: "geistSerif", label: "Geist Serif", family: "Geist Serif", fallback: "serif", variable: "--font-geist-serif" },
  { id: "notoSerif", label: "Noto Serif", family: "Noto Serif", fallback: "serif", variable: "--font-noto-serif" },
  { id: "robotoSlab", label: "Roboto Slab", family: "Roboto Slab", fallback: "serif", variable: "--font-roboto-slab" },
  { id: "merriweather", label: "Merriweather", family: "Merriweather", fallback: "serif", variable: "--font-merriweather" },
  { id: "lora", label: "Lora", family: "Lora", fallback: "serif", variable: "--font-lora" },
  { id: "playfairDisplay", label: "Playfair Display", family: "Playfair Display", fallback: "serif", variable: "--font-playfair-display" },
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
