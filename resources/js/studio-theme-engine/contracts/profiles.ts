import type { AppearancePreferences } from "./preferences";
import type { ThemeDefinition } from "./themes";
import type { BrandingConfig } from "../branding/branding";

/**
 * A portable, versioned Design Profile: the complete visual identity of an
 * application in one JSON document. Any section may be omitted; present
 * sections are validated against the same contracts used at runtime
 * (appearance preferences, theme definition, branding). A profile theme may
 * inherit from a builtin preset or another custom theme via its extends
 * field — export it fully resolved for a standalone file.
 */
export interface DesignProfile {
  schemaVersion: 1;
  id: string;
  name: string;
  appearance?: Partial<AppearancePreferences>;
  theme?: ThemeDefinition;
  branding?: BrandingConfig;
}
