
import type { ThemeDefinition, ThemeTokenMap } from "../contracts/themes";
import { validateThemeDefinition, validateTokenValue } from "../validation/theme-definition";
import { resolveThemeDefinition, type ThemeParentMap } from "../resolver/resolve";
import { isRecord, type ValidationResult } from "../validation/validate";

export function serializeTheme(theme: ThemeDefinition): string {
  return JSON.stringify(theme, null, 2) + "\n";
}

export function parseThemeJsonImport(text: string): ValidationResult<ThemeDefinition | null> {
  if (text.length > 70000) return { value: null, issues: ["payload too large (max 70KB)"] };
  let parsed: unknown = null;
  try { parsed = JSON.parse(text); } catch { return { value: null, issues: ["invalid JSON"] }; }
  if (isRecord(parsed) && !("tokens" in parsed) && !("schemaVersion" in parsed)) {
    const light: ThemeTokenMap = {};
    const issues: string[] = [];
    for (const key of Object.keys(parsed)) {
      const token = key.indexOf("--") === 0 ? key.slice(2) : key;
      const valid = validateTokenValue(token, parsed[key]);
      if (valid) (light as Record<string, string>)[token] = valid;
      else issues.push("dropped invalid token " + key);
    }
    const wrapped = validateThemeDefinition({ schemaVersion: 1, id: "imported-flat", name: "Imported (flat tokens)", tokens: { light: light, dark: {}, shared: {} } });
    if (wrapped.value) wrapped.issues = issues.concat(wrapped.issues);
    return wrapped;
  }
  return validateThemeDefinition(parsed);
}

function parseDeclarations(block: string, tokenMap: ThemeTokenMap, issues: string[]): void {
  const decls = block.split(";");
  for (const decl of decls) {
    const trimmed = decl.trim();
    if (!trimmed) continue;
    const colon = trimmed.indexOf(":");
    if (colon < 0) { issues.push("skipped malformed declaration"); continue; }
    const name = trimmed.slice(0, colon).trim();
    const value = trimmed.slice(colon + 1).trim();
    if (name.indexOf("--") !== 0) continue;
    const token = name.slice(2);
    const valid = validateTokenValue(token, value);
    if (valid) (tokenMap as Record<string, string>)[token] = valid;
    else issues.push("dropped invalid token " + name);
  }
}

export function parseThemeCssImport(text: string, id: string, name: string): ValidationResult<ThemeDefinition | null> {
  const issues: string[] = [];
  if (text.length > 70000) return { value: null, issues: ["payload too large (max 70KB)"] };
  if (/@import|url\(|expression\s*\(|javascript:|<|@font-face/i.test(text)) {
    return { value: null, issues: ["CSS import rejected: remote imports, urls, scripts or markup are not allowed"] };
  }
  const light: ThemeTokenMap = {};
  const dark: ThemeTokenMap = {};
  const rootBlocks = text.match(/:root\s*\{[^}]*\}/g) || [];
  const darkBlocks = text.match(/\.dark\s*\{[^}]*\}|\.dark:root\s*\{[^}]*\}|:root\.dark\s*\{[^}]*\}|\.dark\s+:root\s*\{[^}]*\}/g) || [];
  const presetLight = text.match(/:root\[data-theme-preset="[^"]*"\]\s*\{[^}]*\}/g) || [];
  const presetDark = text.match(/\.dark:root\[data-theme-preset="[^"]*"\]\s*\{[^}]*\}/g) || [];
  for (const b of rootBlocks) parseDeclarations(b.slice(b.indexOf("{") + 1, b.lastIndexOf("}")), light, issues);
  for (const b of presetLight) parseDeclarations(b.slice(b.indexOf("{") + 1, b.lastIndexOf("}")), light, issues);
  for (const b of darkBlocks) parseDeclarations(b.slice(b.indexOf("{") + 1, b.lastIndexOf("}")), dark, issues);
  for (const b of presetDark) parseDeclarations(b.slice(b.indexOf("{") + 1, b.lastIndexOf("}")), dark, issues);
  if (Object.keys(light).length === 0 && Object.keys(dark).length === 0) {
    return { value: null, issues: issues.concat(["no allowlisted :root/.dark custom properties found"]) };
  }
  return validateThemeDefinition({ schemaVersion: 1, id: id, name: name, tokens: { light: light, dark: dark, shared: {} } });
}

export function exportThemeCss(theme: ThemeDefinition): string {
  const lines: string[] = [];
  lines.push("/* Studio Design System theme export: " + theme.id + " (schemaVersion 1) */");
  const emit = function (selector: string, map: ThemeTokenMap) {
    const entries = Object.entries(map).sort(function (a, b) { return a[0] < b[0] ? -1 : 1; });
    if (entries.length === 0) return;
    lines.push(selector + " {");
    for (const entry of entries) lines.push("  --" + entry[0] + ": " + entry[1] + ";");
    lines.push("}");
  };
  emit(':root[data-theme-preset="' + theme.id + '"]', { ...theme.tokens.shared, ...theme.tokens.light });
  emit('.dark:root[data-theme-preset="' + theme.id + '"]', { ...theme.tokens.shared, ...theme.tokens.dark });
  return lines.join("\n") + "\n";
}

export function themeDownloadFilename(theme: ThemeDefinition, ext: string): string {
  return theme.id + "." + ext;
}

/** Serialize a fully resolved theme: output has no extends and does not
 *  need its parent chain to be applied or re-imported. */
export function serializeResolvedTheme(theme: ThemeDefinition, parents: ThemeParentMap): string {
  return serializeTheme(resolveThemeDefinition(theme, parents));
}

export function exportResolvedThemeCss(theme: ThemeDefinition, parents: ThemeParentMap): string {
  return exportThemeCss(resolveThemeDefinition(theme, parents));
}
