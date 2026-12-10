
import { PREFERENCE_REGISTRY } from "../contracts/preferences";

export const BOOT_SCRIPT_ID = "studio-theme-boot";

export function buildBootScriptCode(): string {
  const registryJson = JSON.stringify(PREFERENCE_REGISTRY).split("</").join("<\\/");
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
  lines.push("    var preferences = {};");
  lines.push("    Object.keys(REGISTRY).forEach(function (key) {");
  lines.push("      var definition = REGISTRY[key];");
  lines.push("      var value = null;");
  lines.push("      if (definition.persistence === 'localStorage') value = readLocal(key);");
  lines.push("      if (!value && (definition.persistence === 'client-cookie' || definition.persistence === 'server-cookie')) value = readCookie(key);");
  lines.push("      if (!value) value = readLocal('studio:pref:' + key);");
  lines.push("      if (definition.values.indexOf(value) < 0) value = definition.defaultValue;");
  lines.push("      preferences[key] = value;");
  lines.push("      root.setAttribute(definition.attribute, value);");
  lines.push("    });");
  lines.push("    var mode = preferences.theme_mode;");
  lines.push("    var resolvedMode = mode === 'system' && window.matchMedia ? (window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light') : mode === 'dark' ? 'dark' : 'light';");
  lines.push("    root.classList.toggle('dark', resolvedMode === 'dark');");
  lines.push("    root.style.colorScheme = resolvedMode;");
  lines.push("  } catch (e) { if (window.console && window.console.warn) window.console.warn('Studio ThemeBoot error:', e); }");
  lines.push("})();");
  return lines.join("\n");
}
