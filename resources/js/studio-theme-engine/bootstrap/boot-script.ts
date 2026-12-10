
import { PREFERENCE_REGISTRY } from "../contracts/preferences";
import { FONT_DEFINITIONS } from "../contracts/fonts";

export const BOOT_SCRIPT_ID = "studio-theme-boot";

export function buildBootScriptCode(): string {
  const registryJson = JSON.stringify(PREFERENCE_REGISTRY).split("</").join("<\\/");
  const fontFamilies: Record<string, string> = {};
  for (const f of FONT_DEFINITIONS) fontFamilies[f.id] = "'" + f.family + "', " + f.fallback;
  const fontFamiliesJson = JSON.stringify(fontFamilies).split("</").join("<\/");
  const lines: string[] = [];
  lines.push("(function () {");
  lines.push("  try {");
  lines.push("    var root = document.documentElement;");
  lines.push("    var REGISTRY = " + registryJson + ";");
  lines.push("    function readCookie(name) {");
  lines.push("      var parts = document.cookie ? document.cookie.split(';') : [];");
  lines.push("      for (var i = 0; i < parts.length; i++) {");
  lines.push("        var c = parts[i].trim();");
  lines.push("        if (c.indexOf(name + '=') === 0) {");
  lines.push("          try { return decodeURIComponent(c.slice(name.length + 1)); } catch (e) { return c.slice(name.length + 1); }");
  lines.push("        }");
  lines.push("      }");
  lines.push("      return null;");
  lines.push("    }");
  lines.push("    function readLocal(name) { try { return window.localStorage.getItem(name); } catch (e) { return null; } }");
  lines.push("    var customThemes = []; var customIds = [];");
  lines.push("    try { var rawThemes = readLocal('studio:themes'); if (rawThemes) { var parsedThemes = JSON.parse(rawThemes); if (parsedThemes && parsedThemes.length) { customThemes = parsedThemes.slice(0, 20); for (var t = 0; t < customThemes.length; t++) { var cid = customThemes[t] && customThemes[t].id; if (typeof cid === 'string' && /^[a-z0-9][a-z0-9-_]{0,63}$/.test(cid)) customIds.push(cid); } } } } catch (e) { customThemes = []; customIds = []; }");
  lines.push("    var preferences = {};");
  lines.push("    Object.keys(REGISTRY).forEach(function (key) {");
  lines.push("      var definition = REGISTRY[key];");
  lines.push("      var value = null;");
  lines.push("      if (definition.persistence === 'localStorage') value = readLocal(key);");
  lines.push("      if (!value && (definition.persistence === 'client-cookie' || definition.persistence === 'server-cookie')) value = readCookie(key);");
  lines.push("      if (!value) value = readLocal('studio:pref:' + key);");
  lines.push("      if (definition.values.indexOf(value) < 0 && !(key === 'theme_preset' && customIds.indexOf(value) >= 0)) value = definition.defaultValue;");
  lines.push("      preferences[key] = value;");
  lines.push("      root.setAttribute(definition.attribute, value);");
  lines.push("    });");
  lines.push("    try { var FONT_FAMILIES = " + fontFamiliesJson + "; var fam = FONT_FAMILIES[preferences.font]; if (fam) root.style.setProperty('--app-font-sans', fam); } catch (e) {}");
  lines.push("    var mode = preferences.theme_mode;");
  lines.push("    var resolvedMode = mode === 'system' && window.matchMedia ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode === 'dark' ? 'dark' : 'light';");
  lines.push("    root.classList.toggle('dark', resolvedMode === 'dark');");
  lines.push("    root.style.colorScheme = resolvedMode;");
  lines.push("    try { for (var ct = 0; ct < customThemes.length; ct++) { var th = customThemes[ct]; if (th && th.id === preferences.theme_preset && th.tokens) { var merged = {}; var srcs = [th.tokens.shared || {}, th.tokens[resolvedMode] || {}]; for (var si = 0; si < srcs.length; si++) { for (var tk in srcs[si]) { if (Object.prototype.hasOwnProperty.call(srcs[si], tk)) merged[tk] = srcs[si][tk]; } } for (var mk in merged) { if (/^[a-z0-9-]+$/.test(mk) && typeof merged[mk] === 'string' && merged[mk].indexOf('url(') < 0 && merged[mk].indexOf(';') < 0 && merged[mk].indexOf('<') < 0) root.style.setProperty('--' + mk, merged[mk]); } } } } catch (e) {}");
  lines.push("  } catch (e) { if (window.console && window.console.warn) window.console.warn('Studio ThemeBoot error:', e); }");
  lines.push("})();");
  return lines.join("\n");
}
