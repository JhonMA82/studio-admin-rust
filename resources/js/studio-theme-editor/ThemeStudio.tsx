
"use client";

import { useEffect, useId, useMemo, useState, useRef } from "react";
import { Redo2, Undo2 } from "lucide-react";
import { useShallow } from "zustand/react/shallow";
import { Alert, AlertDescription, AlertTitle } from "@/studio/components/ui/alert";
import { Badge } from "@/studio/components/ui/badge";
import { Button } from "@/studio/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/studio/components/ui/card";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/studio/components/ui/dialog";
import { Input } from "@/studio/components/ui/input";
import { Label } from "@/studio/components/ui/label";
import { NativeSelect, NativeSelectOption } from "@/studio/components/ui/native-select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/studio/components/ui/table";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/studio/components/ui/tooltip";
import { FONT_DEFINITIONS } from "@/studio-theme-engine/contracts/fonts";
import { EmptyState, ResponsiveNavigation } from "@/studio-patterns";
import { DENSITY_VALUES, LAYOUT_MODE_VALUES } from "@/studio-theme-engine/contracts/layout";
import { DEFAULT_TOKENS_DARK, DEFAULT_TOKENS_LIGHT, NUMERIC_TOKENS, THEME_PRESET_OPTIONS, THEME_TOKEN_NAMES, type ThemeDefinition, type ThemeTokenName } from "@/studio-theme-engine/contracts/themes";
import { usePreferencesStore } from "@/studio-theme-engine/react/provider";
import { applyActiveTheme, applyCustomThemeTokens } from "@/studio-theme-engine/runtime/apply";
import { loadCustomThemesSync, removeCustomTheme, upsertCustomTheme } from "@/studio-theme-engine/persistence/custom-themes";
import { exportThemeCss, parseThemeCssImport, parseThemeJsonImport, serializeTheme } from "@/studio-theme-engine/io/theme-io";
import { checkContrast, parseColor } from "@/studio-theme-engine/accessibility/contrast";
import { applyBranding, loadBrandingSync, saveBranding, type BrandingConfig } from "@/studio-theme-engine/branding/branding";
import { validateThemeDefinition } from "@/studio-theme-engine/validation/theme-definition";
import { parseDesignProfileJson, serializeDesignProfile } from "@/studio-theme-engine/validation/profiles";
import { fullyResolvedThemeDefinition, resolveThemeWithBuiltins } from "@/studio-theme-engine/resolver/resolve";
import type { DesignProfile } from "@/studio-theme-engine/contracts/profiles";

type Mode = "light" | "dark";

const TOKEN_GROUPS: Array<{ label: string; tokens: string[] }> = [
  { label: "Primary", tokens: ["primary", "primary-foreground"] },
  { label: "Surfaces", tokens: ["background", "foreground", "card", "card-foreground", "popover", "popover-foreground", "muted", "muted-foreground", "secondary", "secondary-foreground", "accent", "accent-foreground"] },
  { label: "Forms & borders", tokens: ["border", "input", "ring"] },
  { label: "Sidebar", tokens: ["sidebar", "sidebar-foreground", "sidebar-primary", "sidebar-primary-foreground", "sidebar-accent", "sidebar-accent-foreground", "sidebar-border", "sidebar-ring"] },
  { label: "States", tokens: ["success", "success-foreground", "warning", "warning-foreground", "info", "info-foreground", "destructive", "pending", "disabled-opacity"] },
  { label: "Charts", tokens: ["chart-1", "chart-2", "chart-3", "chart-4", "chart-5", "chart-grid", "chart-axis", "chart-seq-1", "chart-seq-2", "chart-seq-3", "chart-seq-4", "chart-seq-5"] },
  { label: "Aliases", tokens: ["error", "focus", "selected"] },
];

const SHADOW_PRESETS: Array<{ id: string; label: string; value: string }> = [
  { id: "none", label: "None", value: "none" },
  { id: "subtle", label: "Subtle", value: "0 1px 2px rgb(0 0 0 / 0.06)" },
  { id: "medium", label: "Medium", value: "0 4px 12px rgb(0 0 0 / 0.12)" },
  { id: "strong", label: "Strong", value: "0 12px 32px rgb(0 0 0 / 0.22)" },
];

function cloneDef(def: ThemeDefinition): ThemeDefinition {
  return JSON.parse(JSON.stringify(def)) as ThemeDefinition;
}

function slugify(text: string): string {
  const slug = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40);
  return slug || "theme";
}

function uniqueId(base: string, existing: string[]): string {
  let candidate = base;
  let n = 2;
  while (existing.indexOf(candidate) >= 0) {
    candidate = base + "-" + n;
    n += 1;
  }
  return candidate;
}

function effectiveTokens(def: ThemeDefinition | null, mode: Mode, customThemes: ThemeDefinition[] = []): Record<string, string> {
  const defaults = mode === "dark" ? DEFAULT_TOKENS_DARK : DEFAULT_TOKENS_LIGHT;
  if (!def) return { ...defaults };
  let source = def;
  if (def.extends) {
    try {
      source = resolveThemeWithBuiltins(def, customThemes);
    } catch {
      source = def;
    }
  }
  return { ...defaults, ...source.tokens.shared, ...(mode === "dark" ? source.tokens.dark : source.tokens.light) };
}

function captureComputedTokens(): Record<string, string> {
  const out: Record<string, string> = {};
  if (typeof window === "undefined") return out;
  const styles = window.getComputedStyle(document.documentElement);
  for (const name of THEME_TOKEN_NAMES) {
    const v = styles.getPropertyValue("--" + name).trim();
    if (v) out[name] = v;
  }
  return out;
}

function capturePresetTokens(id: string): ThemeDefinition["tokens"] {
  const root = document.documentElement;
  const previousPreset = root.getAttribute("data-theme-preset");
  const wasDark = root.classList.contains("dark");
  const inline = THEME_TOKEN_NAMES.map((name) => {
    const property = "--" + name;
    const value = root.style.getPropertyValue(property);
    const priority = root.style.getPropertyPriority(property);
    root.style.removeProperty(property);
    return { property, value, priority };
  });

  try {
    root.setAttribute("data-theme-preset", id);
    root.classList.remove("dark");
    const light = captureComputedTokens();
    root.classList.add("dark");
    return { light, dark: captureComputedTokens(), shared: {} };
  } finally {
    root.classList.toggle("dark", wasDark);
    if (previousPreset === null) root.removeAttribute("data-theme-preset");
    else root.setAttribute("data-theme-preset", previousPreset);
    for (const { property, value, priority } of inline) {
      if (value) root.style.setProperty(property, value, priority);
    }
  }
}

function colorToHex(value: string | undefined): string {
  if (!value) return "#888888";
  const parsed = parseColor(value);
  if (!parsed) return "#888888";
  const part = function (n: number) {
    const s = Math.round(Math.max(0, Math.min(1, n)) * 255).toString(16);
    return s.length === 1 ? "0" + s : s;
  };
  return "#" + part(parsed.r) + part(parsed.g) + part(parsed.b);
}

function downloadFile(filename: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

function ThemePreview({ mode, density, motion, style }: {
  mode: Mode;
  density: string;
  motion: string;
  style: React.CSSProperties;
}) {
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const inputId = useId();
    return (
      <div ref={setContainer} data-testid="scoped-preview" data-density={density} data-motion={motion} style={style} className={(mode === "dark" ? "dark " : "") + "bg-background text-foreground flex flex-col gap-4 rounded-xl border p-4"}>
            <div className="flex flex-col gap-4 lg:grid lg:grid-cols-2">
              <Card>
                <CardHeader><CardTitle>Controles</CardTitle><CardDescription>Botones, badges y estados</CardDescription></CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex flex-wrap gap-2">
                    <Button type="button">Default</Button>
                    <Button type="button" variant="secondary">Secondary</Button>
                    <Button type="button" variant="outline">Outline</Button>
                    <Button type="button" variant="ghost">Ghost</Button>
                    <Button type="button" variant="destructive" className="border border-[var(--destructive)]/50 bg-card! text-foreground!">Destructive</Button>
                    <Button type="button" size="sm">Small</Button>
                    <Button type="button" size="lg">Large</Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Badge>Default</Badge>
                    <Badge variant="secondary">Secondary</Badge>
                    <Badge variant="outline">Outline</Badge>
                    <Badge variant="destructive" className="border border-[var(--destructive)]/50 bg-card! text-foreground!">Destructive</Badge>
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: "var(--success)", color: "var(--success-foreground)" }}>Success token</span>
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: "var(--warning)", color: "var(--warning-foreground)" }}>Warning token</span>
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: "var(--info)", color: "var(--info-foreground)" }}>Info token</span>
                    <span className="inline-flex items-center rounded-md px-2 py-0.5 text-xs font-medium" style={{ backgroundColor: "var(--pending)", color: "var(--info-foreground)" }}>Pending token</span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Dialog>
                      <DialogTrigger asChild><Button type="button" variant="outline">Abrir diálogo</Button></DialogTrigger>
                      <DialogContent portalContainer={container}>
                        <DialogHeader>
                          <DialogTitle>Diálogo de vista previa</DialogTitle>
                          <DialogDescription>Los controles usan el tema de esta vista.</DialogDescription>
                        </DialogHeader>
                        <Button type="button">Cerrar acción</Button>
                      </DialogContent>
                    </Dialog>
                    <Tooltip>
                      <TooltipTrigger asChild><Button type="button" variant="outline">Tooltip</Button></TooltipTrigger>
                      <TooltipContent portalContainer={container}>Texto de ayuda</TooltipContent>
                    </Tooltip>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Formulario</CardTitle><CardDescription>Inputs, select y error</CardDescription></CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor={inputId}>Nombre</Label>
                    <Input id={inputId} placeholder="Escribe algo" />
                  </div>
                  <NativeSelect aria-label="Preview select" data-testid="preview-native-select" defaultValue="option-a">
                    <NativeSelectOption value="option-a">Opción A</NativeSelectOption>
                    <NativeSelectOption value="option-b">Opción B</NativeSelectOption>
                  </NativeSelect>
                  <p className="text-sm text-destructive">Este campo es obligatorio.</p>
                  <Input placeholder="Deshabilitado" disabled />
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Alertas semánticas</CardTitle></CardHeader>
                <CardContent className="flex flex-col gap-2">
                  <Alert variant="success"><AlertTitle>Éxito</AlertTitle><AlertDescription>Operación completada.</AlertDescription></Alert>
                  <Alert variant="warning"><AlertTitle>Aviso</AlertTitle><AlertDescription>Revisa los datos.</AlertDescription></Alert>
                  <Alert variant="info"><AlertTitle>Información</AlertTitle><AlertDescription>Detalle útil.</AlertDescription></Alert>
                  <Alert variant="destructive"><AlertTitle>Error</AlertTitle><AlertDescription><span className="text-foreground">No se pudo guardar.</span></AlertDescription></Alert>
                </CardContent>
              </Card>

              <Card>
                <CardHeader><CardTitle>Datos</CardTitle><CardDescription>Tabla y gráfica con tokens chart-*</CardDescription></CardHeader>
                <CardContent className="flex flex-col gap-4">
                  <Table>
                    <TableHeader><TableRow><TableHead>Cliente</TableHead><TableHead>Estado</TableHead><TableHead>Total</TableHead></TableRow></TableHeader>
                    <TableBody>
                      <TableRow><TableCell>Acme</TableCell><TableCell>Activo</TableCell><TableCell>$284</TableCell></TableRow>
                      <TableRow><TableCell>Globex</TableCell><TableCell>Pendiente</TableCell><TableCell>$128</TableCell></TableRow>
                    </TableBody>
                  </Table>
                  <div className="flex h-24 items-end gap-2" role="img" aria-label="Grafica de ejemplo">
                    <div className="w-8 rounded-t" style={{ height: "45%", backgroundColor: "var(--chart-1)" }} />
                    <div className="w-8 rounded-t" style={{ height: "70%", backgroundColor: "var(--chart-2)" }} />
                    <div className="w-8 rounded-t" style={{ height: "55%", backgroundColor: "var(--chart-3)" }} />
                    <div className="w-8 rounded-t" style={{ height: "90%", backgroundColor: "var(--chart-4)" }} />
                    <div className="w-8 rounded-t" style={{ height: "65%", backgroundColor: "var(--chart-5)" }} />
                  </div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader><CardTitle>Navegación</CardTitle></CardHeader>
                <CardContent>
                  <ResponsiveNavigation label="Preview navigation" items={[{ id: "ov", label: "Overview", url: "/dashboard/default", active: true }, { id: "cu", label: "Customers", url: "/dashboard/customers" }, { id: "ts", label: "Theme Studio", url: "/dashboard/theme-studio" }]} />
                </CardContent>
              </Card>
              <EmptyState title="No customers yet" description="Estado vacío de ejemplo en la vista previa." />

            </div>      </div>
    );
  }

const DRAFT_STORAGE_KEY = "studio:theme-studio-draft-v1";
type EditorLevel = "simple" | "advanced" | "expert";
interface PersistedEditorDraft {
  draft: ThemeDefinition | null; savedSnapshot: string; selectedId: string | null;
  font: string | null; density: string | null; layout: string | null;
  mode: string | null; motion: string | null;
  branding: BrandingConfig; applyToApp: boolean; level: EditorLevel;
}
function readPersistedEditorDraft(): PersistedEditorDraft | null {
  try {
    if (typeof window === "undefined") return null;
    const raw = window.sessionStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<PersistedEditorDraft>;
    let draft: ThemeDefinition | null = null;
    if (parsed.draft) {
      const checked = validateThemeDefinition(parsed.draft);
      draft = checked.value;
    }
    const level: EditorLevel = parsed.level === "simple" || parsed.level === "expert" ? parsed.level : "advanced";
    return {
      draft,
      savedSnapshot: typeof parsed.savedSnapshot === "string" ? parsed.savedSnapshot : "",
      selectedId: typeof parsed.selectedId === "string" ? parsed.selectedId : null,
      font: typeof parsed.font === "string" ? parsed.font : null,
      density: typeof parsed.density === "string" ? parsed.density : null,
      layout: typeof parsed.layout === "string" ? parsed.layout : null,
      mode: typeof parsed.mode === "string" ? parsed.mode : null,
      motion: typeof parsed.motion === "string" ? parsed.motion : null,
      branding: parsed.branding && typeof parsed.branding === "object" ? parsed.branding : { name: "" },
      applyToApp: parsed.applyToApp === true,
      level,
    };
  } catch { return null; }
}
export function ThemeStudio() {
  const prefs = usePreferencesStore(useShallow(function (s) {
    return { values: s.values, resolved: s.resolvedThemeMode, setPreference: s.setPreference };
  }));
  const [customs, setCustoms] = useState<ThemeDefinition[]>([]);
  const persistedRef = useRef<PersistedEditorDraft | null>(null);
  const hydratedForRef = useRef<string | null>(null);
  const [selectedIdOverride, setSelectedId] = useState<string | null>(null);
  const selectedId = selectedIdOverride ?? prefs.values.theme_preset;
  const [draft, setDraft] = useState<ThemeDefinition | null>(null);
  const [savedSnapshot, setSavedSnapshot] = useState<string>("");
  const [previewMode, setPreviewMode] = useState<string>("light");
  const contrastMode: Mode = previewMode === "dark" ? "dark" : "light";
  const [applyToApp, setApplyToApp] = useState(false);
  const [level, setLevel] = useState<EditorLevel>("advanced");
  const [draftFontOverride, setDraftFont] = useState<string | null>(null);
  const draftFont = draftFontOverride ?? prefs.values.font;
  const [draftDensityOverride, setDraftDensity] = useState<string | null>(null);
  const draftDensity = draftDensityOverride ?? prefs.values.density;
  const [draftLayoutOverride, setDraftLayout] = useState<string | null>(null);
  const draftLayout = draftLayoutOverride ?? prefs.values.layout;
  const [draftModeOverride, setDraftMode] = useState<string | null>(null);
  const draftMode = draftModeOverride ?? prefs.values.theme_mode;
  const [draftMotionOverride, setDraftMotion] = useState<string | null>(null);
  const draftMotion = draftMotionOverride ?? prefs.values.motion;
  const [past, setPast] = useState<string[]>([]);
  const [future, setFuture] = useState<string[]>([]);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [branding, setBranding] = useState<BrandingConfig>({ name: "" });

  const isCustom = customs.some(function (t) { return t.id === selectedId; });
  const dirty = draft !== null && savedSnapshot !== "" && JSON.stringify(draft) !== savedSnapshot;

  function loadDraftFor(id: string, list: ThemeDefinition[]) {
    const found = list.find(function (t) { return t.id === id; });
    if (found) {
      const copy = cloneDef(found);
      setDraft(copy);
      setSavedSnapshot(JSON.stringify(copy));
    } else {
      setDraft(null);
      setSavedSnapshot("");
    }
    setPast([]);
    setFuture([]);
    setError(null);
  }

  // Hydrate the persisted draft after mount only: the initial render must match
  // SSR output exactly (reading sessionStorage in useState initializers caused
  // React hydration error #418 for returning users).
  useEffect(function () {
    const persisted = readPersistedEditorDraft();
    if (!persisted) { hydrationDoneRef.current = true; return; }
    persistedRef.current = persisted;
    if (persisted.selectedId) setSelectedId(persisted.selectedId);
    if (persisted.draft) {
      hydratedForRef.current = persisted.draft.id;
      setDraft(cloneDef(persisted.draft));
    }
    setSavedSnapshot(persisted.savedSnapshot);
    setDraftFont(persisted.font);
    setDraftDensity(persisted.density);
    setDraftLayout(persisted.layout);
    setDraftMode(persisted.mode);
    setDraftMotion(persisted.motion);
    setBranding(persisted.branding);
    setApplyToApp(persisted.applyToApp);
    setLevel(persisted.level);
    hydrationDoneRef.current = true;
  }, []);

  useEffect(function () {
    setCustoms(loadCustomThemesSync());
    if (!persistedRef.current) setBranding(loadBrandingSync());
  }, []);

  const hydrationInitRef = useRef(false);
  useEffect(function () {
    if (!hydrationInitRef.current) {
      hydrationInitRef.current = true;
      // First run happens before the hydrate effect above has applied the
      // persisted selection; skip it so it cannot overwrite the draft.
      if (persistedRef.current) return;
    }
    if (hydratedForRef.current && hydratedForRef.current !== selectedId) hydratedForRef.current = null;
    if (hydratedForRef.current === selectedId) return;
    loadDraftFor(selectedId, customs);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedId, customs]);

  // Unsaved draft survives navigation to other showcase examples (same tab session).
  // Never overwrite a stored draft with the pre-hydration initial state: on
  // mount this effect runs with draft=null before the hydrate effect state
  // flushes, and writing then would destroy the persisted draft (this also
  // broke StrictMode remounts, whose second hydrate read the clobbered value).
  const hydrationDoneRef = useRef(false);
  useEffect(function () {
    if (!hydrationDoneRef.current) return;
    if (persistedRef.current?.draft && !draft) return;
    try {
      const payload: PersistedEditorDraft = {
        draft, savedSnapshot, selectedId,
        font: draftFontOverride, density: draftDensityOverride, layout: draftLayoutOverride,
        mode: draftModeOverride, motion: draftMotionOverride,
        branding, applyToApp, level,
      };
      window.sessionStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
    } catch { /* storage unavailable: draft remains in memory only */ }
  }, [draft, savedSnapshot, selectedId, draftFontOverride, draftDensityOverride, draftLayoutOverride, draftModeOverride, draftMotionOverride, branding, applyToApp, level]);

  useEffect(function () {
    if (!applyToApp || !draft) return;
    applyCustomThemeTokens(draft, prefs.resolved);
    document.documentElement.setAttribute("data-density", draftDensity);
    return function () {
      applyActiveTheme(prefs.values, prefs.resolved);
      document.documentElement.setAttribute("data-density", prefs.values.density);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [applyToApp, draft, prefs.resolved, draftDensity]);

  function scopedVarsFor(mode: Mode): React.CSSProperties {
    const tokens = effectiveTokens(draft, mode, customs);
    const style: Record<string, string> = {};
    for (const key of Object.keys(tokens)) style["--" + key] = tokens[key];
    if (draftFont) {
      const fontDef = FONT_DEFINITIONS.find(function (f) { return f.id === draftFont; });
      if (fontDef) style["--font-sans"] = "var(" + fontDef.variable + ")";
    }
    return style as React.CSSProperties;
  }

  const contrastChecks = useMemo(function () {
    return checkContrast(effectiveTokens(draft, contrastMode, customs));
  }, [draft, contrastMode, customs]);
  const contrastFailures = contrastChecks.filter(function (c) { return !c.passesAA; });
  const visibleTokenGroups = TOKEN_GROUPS.filter(function (g) {
    if (level === "expert") return true;
    if (level === "advanced") return g.label !== "Charts" && g.label !== "Aliases";
    return g.label === "Primary";
  });

  function pushHistory(current: ThemeDefinition) {
    setPast(function (prev) { return prev.concat([JSON.stringify(current)]).slice(-50); });
    setFuture([]);
  }

  function mutateDraft(mutator: (next: ThemeDefinition) => void) {
    if (!draft || !isCustom) return;
    pushHistory(draft);
    const next = cloneDef(draft);
    mutator(next);
    setDraft(next);
  }

  function setToken(token: string, value: string) {
    mutateDraft(function (next) {
      const bucket = contrastMode === "dark" ? next.tokens.dark : next.tokens.light;
      (bucket as Record<string, string>)[token] = value;
    });
  }

  function setSharedToken(token: string, value: string) {
    mutateDraft(function (next) {
      (next.tokens.shared as Record<string, string>)[token] = value;
      if (NUMERIC_TOKENS.indexOf(token) >= 0) {
        delete next.tokens.light[token as ThemeTokenName];
        delete next.tokens.dark[token as ThemeTokenName];
      }
    });
  }

  function createBlankTheme() {
    const existingIds = customs.map(function (x) { return x.id; }).concat(THEME_PRESET_OPTIONS.map(function (x) { return x.value; }));
    const id = uniqueId(slugify("Untitled theme"), existingIds);
    const def: ThemeDefinition = {
      schemaVersion: 1,
      id: id,
      name: "Untitled theme",
      tokens: { light: effectiveTokens(null, "light"), dark: effectiveTokens(null, "dark"), shared: { radius: "0.625rem" } },
    };
    try {
      upsertCustomTheme(def);
      setCustoms(loadCustomThemesSync());
      setSelectedId(id);
      setDraft(cloneDef(def));
      setSavedSnapshot(JSON.stringify(def));
      setPast([]);
      setFuture([]);
      setNotice("Custom theme created: " + id);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }

  function duplicateCurrent() {
    const existingIds = customs.map(function (t) { return t.id; }).concat(THEME_PRESET_OPTIONS.map(function (p) { return p.value; }));
    const sourceName = draft ? draft.name : (THEME_PRESET_OPTIONS.find(function (p) { return p.value === selectedId; }) || { label: selectedId }).label;
    const baseId = slugify(sourceName + " copy");
    const id = uniqueId(baseId, existingIds);
    let tokens: ThemeDefinition["tokens"];
    if (draft) {
      if (draft.extends) {
        try {
          tokens = fullyResolvedThemeDefinition(draft, customs).tokens;
        } catch {
          tokens = cloneDef(draft).tokens;
        }
      } else {
        tokens = cloneDef(draft).tokens;
      }
    } else {
      tokens = capturePresetTokens(selectedId);
    }
    const def: ThemeDefinition = {
      schemaVersion: 1,
      id,
      name: sourceName + " copy",
      tokens,
    };
    try {
      upsertCustomTheme(def);
      const list = loadCustomThemesSync();
      setCustoms(list);
      setSelectedId(id);
      setDraft(cloneDef(def));
      setSavedSnapshot(JSON.stringify(def));
      setPast([]);
      setFuture([]);
      setNotice("Custom theme created: " + id);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }

  function applyBuiltin() {
    prefs.setPreference("theme_preset", selectedId as typeof prefs.values.theme_preset);
    if (draftMode !== prefs.values.theme_mode) prefs.setPreference("theme_mode", draftMode as typeof prefs.values.theme_mode);
    if (draftMotion !== prefs.values.motion) prefs.setPreference("motion", draftMotion as typeof prefs.values.motion);
    setNotice("Preset aplicado: " + selectedId);
    setError(null);
  }

  function resetDraft() {
    mutateDraft(function (next) {
      next.tokens = { light: { ...DEFAULT_TOKENS_LIGHT }, dark: { ...DEFAULT_TOKENS_DARK }, shared: { radius: "0.625rem" } } as unknown as ThemeDefinition["tokens"];
      delete next.extends;
    });
    setNotice("Borrador restablecido a los valores por defecto.");
  }

  function saveTheme() {
    if (!draft || !isCustom) return;
    try {
      upsertCustomTheme(draft);
      setCustoms(loadCustomThemesSync());
      setSavedSnapshot(JSON.stringify(draft));
      prefs.setPreference("theme_preset", draft.id);
      if (draftFont !== prefs.values.font) prefs.setPreference("font", draftFont as typeof prefs.values.font);
      if (draftDensity !== prefs.values.density) prefs.setPreference("density", draftDensity as typeof prefs.values.density);
      if (draftLayout !== prefs.values.layout) prefs.setPreference("layout", draftLayout as typeof prefs.values.layout);
      if (draftMode !== prefs.values.theme_mode) prefs.setPreference("theme_mode", draftMode as typeof prefs.values.theme_mode);
      if (draftMotion !== prefs.values.motion) prefs.setPreference("motion", draftMotion as typeof prefs.values.motion);
      setNotice("Theme saved and applied: " + draft.id);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }

  function cancelDraft() {
    if (savedSnapshot) setDraft(JSON.parse(savedSnapshot) as ThemeDefinition);
    setDraftFont(prefs.values.font);
    setDraftDensity(prefs.values.density);
    setDraftLayout(prefs.values.layout);
    setDraftMode(prefs.values.theme_mode);
    setDraftMotion(prefs.values.motion);
    setApplyToApp(false);
    setPast([]);
    setFuture([]);
    setNotice("Draft changes discarded.");
  }

  function deleteTheme() {
    if (!isCustom) return;
    removeCustomTheme(selectedId);
    setCustoms(loadCustomThemesSync());
    setApplyToApp(false);
    setSelectedId("default");
    setNotice("Custom theme deleted.");
  }

  function undo() {
    if (!draft || past.length === 0) return;
    const prev = past[past.length - 1];
    setFuture(function (f) { return [JSON.stringify(draft)].concat(f); });
    setPast(past.slice(0, -1));
    setDraft(JSON.parse(prev) as ThemeDefinition);
  }

  function redo() {
    if (!draft || future.length === 0) return;
    const next = future[0];
    setPast(function (p) { return p.concat([JSON.stringify(draft)]).slice(-50); });
    setFuture(future.slice(1));
    setDraft(JSON.parse(next) as ThemeDefinition);
  }

  function exportState(): ThemeDefinition | null {
    if (draft) {
      try {
        return fullyResolvedThemeDefinition(draft, customs);
      } catch {
        try {
          const withoutParent = cloneDef(draft);
          delete withoutParent.extends;
          return fullyResolvedThemeDefinition(withoutParent, []);
        } catch {
          return cloneDef(draft);
        }
      }
    }
    const captured = captureComputedTokens();
    return { schemaVersion: 1, id: selectedId, name: selectedId, tokens: { light: captured, dark: {}, shared: {} } };
  }

  async function handleImportFile(file: File) {
    const text = await file.text();
    const trimmed = text.trim();
    const existingIds = customs.map(function (t) { return t.id; }).concat(THEME_PRESET_OPTIONS.map(function (p) { return p.value; }));
    const fallbackId = uniqueId(slugify(file.name.replace(/\.[^.]+$/, "")), existingIds);
    const checked = trimmed.startsWith("{")
      ? parseThemeJsonImport(text)
      : parseThemeCssImport(text, fallbackId, file.name.replace(/\.[^.]+$/, ""));
    if (!checked.value) {
      setError("Import rejected: " + checked.issues.join("; "));
      return;
    }
    try {
      const def = checked.value;
      if (trimmed.startsWith("{") === false) {
        // CSS import already carries fallback id/name
      }
      upsertCustomTheme(def);
      setCustoms(loadCustomThemesSync());
      setSelectedId(def.id);
      setDraft(cloneDef(def));
      setSavedSnapshot(JSON.stringify(def));
      setNotice("Theme imported: " + def.id);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }

  function buildCurrentProfile(): DesignProfile | null {
    const s = exportState();
    if (!s) return null;
    return {
      schemaVersion: 1,
      id: s.id.slice(0, 56) + "-profile",
      name: s.name,
      appearance: {
        themeId: s.id,
        typographyId: draftFont,
        densityId: draftDensity,
        layoutId: draftLayout,
        mode: draftMode,
        motion: draftMotion,
      } as unknown as DesignProfile["appearance"],
      theme: s,
      branding,
    };
  }

  function exportProfile() {
    const profile = buildCurrentProfile();
    if (!profile) { setError("No hay un tema para exportar como perfil"); return; }
    downloadFile(profile.id + ".json", serializeDesignProfile(profile), "application/json");
  }

  async function handleImportProfile(file: File) {
    const text = await file.text();
    const checked = parseDesignProfileJson(text);
    if (!checked.value) {
      setError("Design Profile rechazado: " + checked.issues.join("; "));
      return;
    }
    const profile = checked.value;
    try {
      let availableThemes = customs;
      if (profile.theme) {
        upsertCustomTheme(profile.theme);
        availableThemes = loadCustomThemesSync();
        setCustoms(availableThemes);
        setSelectedId(profile.theme.id);
        setDraft(cloneDef(profile.theme));
        setSavedSnapshot(JSON.stringify(profile.theme));
      }
      const appearance = profile.appearance;
      if (appearance?.typographyId) {
        setDraftFont(appearance.typographyId);
        prefs.setPreference("font", appearance.typographyId);
      }
      if (appearance?.densityId) {
        setDraftDensity(appearance.densityId);
        prefs.setPreference("density", appearance.densityId);
      }
      if (appearance?.layoutId) {
        setDraftLayout(appearance.layoutId);
        prefs.setPreference("layout", appearance.layoutId);
      }
      if (appearance?.mode) {
        setDraftMode(appearance.mode);
        prefs.setPreference("theme_mode", appearance.mode);
      }
      if (appearance?.motion) {
        setDraftMotion(appearance.motion);
        prefs.setPreference("motion", appearance.motion);
      }
      if (appearance?.sidebarVariant) prefs.setPreference("sidebar_variant", appearance.sidebarVariant);
      if (appearance?.sidebarCollapsible) prefs.setPreference("sidebar_collapsible", appearance.sidebarCollapsible);
      if (appearance?.contentLayout) prefs.setPreference("content_layout", appearance.contentLayout);
      if (appearance?.navbarStyle) prefs.setPreference("navbar_style", appearance.navbarStyle);
      const wantedTheme = appearance?.themeId || profile.theme?.id;
      const wantedThemeExists = !!wantedTheme && (
        availableThemes.some(function (t) { return t.id === wantedTheme; }) ||
        THEME_PRESET_OPTIONS.some(function (p) { return p.value === wantedTheme; })
      );
      if (wantedTheme && wantedThemeExists) {
        if (!profile.theme) setSelectedId(wantedTheme);
        prefs.setPreference("theme_preset", wantedTheme as typeof prefs.values.theme_preset);
      }
      if (profile.branding) {
        saveBranding(profile.branding);
        setBranding(profile.branding);
        applyBranding(profile.branding);
      }
      setNotice("Design Profile aplicado: " + profile.id);
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }
  function refreshRootAfterBranding() {
    applyBranding(loadBrandingSync());
  }

  function handleBrandingFile(field: "logoLight" | "logoDark" | "logoReduced" | "favicon", file: File) {
    const reader = new FileReader();
    reader.onload = function () {
      const url = String(reader.result || "");
      setBranding(function (prev) { const next = { ...prev }; next[field] = url; return next; });
    };
    reader.readAsDataURL(file);
  }

  function saveBrandingUI() {
    try {
      const saved = saveBranding(branding);
      setBranding(saved);
      refreshRootAfterBranding();
      applyBranding(saved);
      setNotice("Branding saved.");
      setError(null);
    } catch (e) {
      setError(String(e));
    }
  }

  function clearBrandingUI() {
    const empty: BrandingConfig = { name: "" };
    saveBranding(empty);
    setBranding(empty);
    refreshRootAfterBranding();
    setNotice("Branding cleared.");
  }

  const effective = effectiveTokens(draft, contrastMode, customs);

  function renderTokenRow(token: string) {
    const raw = draft ? ((contrastMode === "dark" ? draft.tokens.dark : draft.tokens.light)[token as ThemeTokenName] || draft.tokens.shared[token as ThemeTokenName] || "") : "";
    const shown = raw || effective[token] || "";
    return (
      <div key={token} className="flex items-center gap-2">
        <Label htmlFor={"token-" + token} className="w-44 shrink-0 truncate text-sm" title={token}>--{token}</Label>
        {NUMERIC_TOKENS.indexOf(token) >= 0 ? null : (<Input
          type="color"
          data-testid={"color-" + token}
          aria-label={token + " color"}
          className="h-8 w-14 shrink-0 p-0.5"
          value={colorToHex(shown)}
          disabled={!draft}
          onChange={function (e) { setToken(token, e.target.value); }}
        />)}
        <Input
          id={"token-" + token}
          data-testid={"token-" + token}
          className="min-w-0 flex-1"
          value={shown}
          disabled={!draft}
          onChange={function (e) { setToken(token, e.target.value); }}
        />
      </div>
    );
  }

  return (
    <div data-testid="theme-studio-root" className="flex flex-col gap-6" onKeyDown={function (e) { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "z") { e.preventDefault(); if (e.shiftKey) redo(); else undo(); } }}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold">Theme Studio</h1>
          <p className="text-muted-foreground text-sm">Personaliza tokens, densidad, layout y branding. Los cambios son borrador hasta guardar; los presets originales son inmutables (duplica para editarlos).</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button type="button" variant="outline" size="icon" data-testid="btn-undo" disabled={past.length === 0} onClick={undo} aria-label="Undo"><Undo2 className="size-4" /></Button>
          <Button type="button" variant="outline" size="icon" data-testid="btn-redo" disabled={future.length === 0} onClick={redo} aria-label="Redo"><Redo2 className="size-4" /></Button>
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" data-testid="apply-to-app" checked={applyToApp} disabled={!draft} onChange={function (e) { setApplyToApp(e.target.checked); }} />
            Vista previa en la app
          </label>
          <Button type="button" variant="outline" data-testid="btn-reset-theme" disabled={!draft || !isCustom} onClick={resetDraft}>Restablecer</Button>
          <Button type="button" variant="outline" data-testid="btn-cancel-theme" disabled={!draft || !dirty} onClick={cancelDraft}>Cancelar</Button>
          <Button type="button" data-testid="btn-save-theme" disabled={!draft || !isCustom} onClick={saveTheme}>Guardar</Button>
        </div>
      </div>

      {notice ? <Alert variant="success" data-testid="studio-notice"><AlertTitle>Listo</AlertTitle><AlertDescription>{notice}</AlertDescription></Alert> : null}
      {error ? <Alert variant="destructive" data-testid="studio-error"><AlertTitle>Revisar</AlertTitle><AlertDescription>{error}</AlertDescription></Alert> : null}

      <div className="grid items-start gap-6 lg:grid-cols-[340px_1fr]">
        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader>
              <CardTitle>Temas</CardTitle>
              <CardDescription>Builtins inmutables y personalizados (localStorage).</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-2">
              <div className="flex flex-col gap-1" data-testid="theme-list">
                {THEME_PRESET_OPTIONS.map(function (p) {
                  return (
                    <Button key={p.value} type="button" variant={selectedId === p.value ? "secondary" : "ghost"} className="justify-start" data-testid={"theme-item-" + p.value} onClick={function () { setSelectedId(p.value); }}>
                      <span className="size-3 rounded-sm border" style={{ backgroundColor: p.primary.light }} />
                      {p.label} <span className="text-foreground/70 text-xs">builtin</span>
                    </Button>
                  );
                })}
                {customs.map(function (t) {
                  return (
                    <Button key={t.id} type="button" variant={selectedId === t.id ? "secondary" : "ghost"} className="justify-start" data-testid={"theme-item-" + t.id} onClick={function () { setSelectedId(t.id); }}>
                      <span className="size-3 rounded-sm border" style={{ backgroundColor: t.tokens.light.primary || "#888888" }} />
                      {t.name} <span className="text-foreground/70 text-xs">{t.id}</span>
                    </Button>
                  );
                })}
              </div>
              <div className="flex gap-2 pt-2">
                <Button type="button" variant="outline" data-testid="btn-new-theme" onClick={createBlankTheme}>Nuevo</Button>
                <Button type="button" variant="outline" data-testid="btn-duplicate-theme" onClick={duplicateCurrent}>Duplicar</Button>
                <Button type="button" variant="destructive" data-testid="btn-delete-theme" disabled={!isCustom} onClick={deleteTheme}>Eliminar</Button>
              </div>
              <div className="flex flex-col gap-1.5 pt-2">
                <Label htmlFor="theme-name-input">Nombre del tema</Label>
                <Input id="theme-name-input" data-testid="input-theme-name" value={draft ? draft.name : selectedId} disabled={!draft} onChange={function (e) { mutateDraft(function (n) { n.name = e.target.value; }); }} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Importar / Exportar</CardTitle>
              <CardDescription>JSON v1, CSS :root/.dark (compatible Tweakcn) y mapas planos (estilo Inspectcn). Se rechazan URLs, @import y scripts.</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Input type="file" accept=".json,.css,text/css,application/json" aria-label="Import theme file" data-testid="input-import-file" onChange={function (e) { const f = e.target.files && e.target.files[0]; if (f) void handleImportFile(f); }} />
              <div className="flex gap-2">
                <Button type="button" variant="outline" data-testid="btn-export-json" onClick={function () { const s = exportState(); if (s) downloadFile(s.id + ".json", serializeTheme(s), "application/json"); }}>Export JSON</Button>
                <Button type="button" variant="outline" data-testid="btn-export-css" onClick={function () { const s = exportState(); if (s) downloadFile(s.id + ".css", exportThemeCss(s), "text/css"); }}>Export CSS</Button>
              </div>
              <div className="flex gap-2">
                <Button type="button" variant="outline" data-testid="btn-export-profile" onClick={exportProfile}>Exportar Design Profile</Button>
                <Input type="file" accept=".json,application/json" aria-label="Import design profile file" data-testid="input-import-profile" onChange={function (e) { const f = e.target.files && e.target.files[0]; if (f) void handleImportProfile(f); }} />
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Contraste (WCAG 2.2 AA)</CardTitle>
              <CardDescription>Objetivo 4.5:1 texto normal, 3:1 texto grande. Las alertas no bloquean guardar.</CardDescription>
            </CardHeader>
            <CardContent>
              <div data-testid="contrast-warnings" className="flex flex-col gap-1.5">
                {contrastFailures.length === 0 ? (
                  <Alert variant="success"><AlertDescription>Sin avisos de contraste en modo {contrastMode}.</AlertDescription></Alert>
                ) : contrastFailures.map(function (c) {
                  return <Alert key={c.pair} variant="warning"><AlertDescription>{c.pair}: {c.ratio === null ? "sin datos" : c.ratio.toFixed(2) + ":1"} (AA insuficiente)</AlertDescription></Alert>;
                })}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Tipografía, densidad, layout y movimiento</CardTitle>
              <CardDescription>Se aplican al guardar el tema (preferencias del usuario).</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5" style={level === "simple" ? { display: "none" } : undefined}>
                <Label>Fuente</Label>
                <NativeSelect aria-label="Font" data-testid="select-font" value={draftFont} onChange={function (e) { setDraftFont(e.target.value); }}>
                  {FONT_DEFINITIONS.map(function (f) { return <NativeSelectOption key={f.id} value={f.id}>{f.label}</NativeSelectOption>; })}
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Densidad</Label>
                <NativeSelect aria-label="Density" data-testid="select-density" value={draftDensity} onChange={function (e) { setDraftDensity(e.target.value); }}>
                  {DENSITY_VALUES.map(function (d) { return <NativeSelectOption key={d} value={d}>{d}</NativeSelectOption>; })}
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5" style={level === "simple" ? { display: "none" } : undefined}>
                <Label>Layout</Label>
                <NativeSelect aria-label="Layout" data-testid="select-layout" value={draftLayout} onChange={function (e) { setDraftLayout(e.target.value); }}>
                  {LAYOUT_MODE_VALUES.map(function (l) { return <NativeSelectOption key={l} value={l}>{l}</NativeSelectOption>; })}
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Modo de tema</Label>
                <NativeSelect aria-label="Theme mode" data-testid="select-mode" value={draftMode} onChange={function (e) { setDraftMode(e.target.value); }}>
                  <NativeSelectOption value="light">Light</NativeSelectOption>
                  <NativeSelectOption value="dark">Dark</NativeSelectOption>
                  <NativeSelectOption value="system">System</NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5" style={level === "simple" ? { display: "none" } : undefined}>
                <Label>Movimiento</Label>
                <NativeSelect aria-label="Motion" data-testid="select-motion" value={draftMotion} onChange={function (e) { setDraftMotion(e.target.value); }}>
                  <NativeSelectOption value="full">Full</NativeSelectOption>
                  <NativeSelectOption value="reduced">Reduced</NativeSelectOption>
                  <NativeSelectOption value="system">System</NativeSelectOption>
                </NativeSelect>
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Fuente de encabezados</Label>
                <NativeSelect aria-label="Heading font" data-testid="select-font-heading" value={draft ? (draft.tokens.shared["font-heading"] || "") : ""} disabled={!draft} onChange={function (e) { setSharedToken("font-heading", e.target.value); }}>
                  <NativeSelectOption value="">Automática (sans)</NativeSelectOption>
                  {FONT_DEFINITIONS.map(function (f) { return <NativeSelectOption key={f.id} value={"var(" + f.variable + ")"}>{f.label}</NativeSelectOption>; })}
                </NativeSelect>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Branding global</CardTitle>
              <CardDescription>Nombre, logos y color institucional. Independiente del tema; sin tenancy (Etapa 6).</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <Label htmlFor="branding-name-input">Nombre de la aplicación</Label>
                <Input id="branding-name-input" data-testid="branding-name" value={branding.name} onChange={function (e) { setBranding(function (p) { return { ...p, name: e.target.value }; }); }} />
              </div>
              <div className="flex flex-col gap-1.5">
                <Label>Logo claro / oscuro / reducido y favicon (máx ~220 KB)</Label>
                <Input type="file" accept="image/*" aria-label="Logo light" data-testid="branding-logo-light" onChange={function (e) { const f = e.target.files && e.target.files[0]; if (f) handleBrandingFile("logoLight", f); }} />
                <Input type="file" accept="image/*" aria-label="Logo dark" data-testid="branding-logo-dark" onChange={function (e) { const f = e.target.files && e.target.files[0]; if (f) handleBrandingFile("logoDark", f); }} />
                <Input type="file" accept="image/*" aria-label="Logo reduced" data-testid="branding-logo-reduced" onChange={function (e) { const f = e.target.files && e.target.files[0]; if (f) handleBrandingFile("logoReduced", f); }} />
                <Input type="file" accept="image/*" aria-label="Favicon" data-testid="branding-favicon" onChange={function (e) { const f = e.target.files && e.target.files[0]; if (f) handleBrandingFile("favicon", f); }} />
              </div>
              <div className="flex items-center gap-2">
                <Input type="color" aria-label="Institutional primary color" className="h-8 w-14 p-0.5" data-testid="branding-primary-color" value={colorToHex(branding.primaryColor)} onChange={function (e) { setBranding(function (p) { return { ...p, primaryColor: e.target.value }; }); }} />
                <Input aria-label="Institutional primary color value" data-testid="branding-primary-text" value={branding.primaryColor || ""} placeholder="#123456" onChange={function (e) { setBranding(function (p) { return { ...p, primaryColor: e.target.value }; }); }} />
                <label className="flex items-center gap-1.5 text-sm">
                  <input type="checkbox" data-testid="branding-use-primary" checked={!!branding.usePrimaryColor} onChange={function (e) { setBranding(function (p) { return { ...p, usePrimaryColor: e.target.checked }; }); }} />
                  Usar como primario
                </label>
              </div>
              <div className="flex gap-2">
                <Button type="button" data-testid="btn-save-branding" onClick={saveBrandingUI}>Guardar branding</Button>
                <Button type="button" variant="outline" data-testid="btn-clear-branding" onClick={clearBrandingUI}>Limpiar</Button>
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="text-sm font-medium">Nivel del editor:</span>
            <Button type="button" size="sm" variant={level === "simple" ? "default" : "outline"} data-testid="theme-level-simple" onClick={function () { setLevel("simple"); }}>Simple</Button>
            <Button type="button" size="sm" variant={level === "advanced" ? "default" : "outline"} data-testid="theme-level-advanced" onClick={function () { setLevel("advanced"); }}>Avanzado</Button>
            <Button type="button" size="sm" variant={level === "expert" ? "default" : "outline"} data-testid="theme-level-expert" onClick={function () { setLevel("expert"); }}>Experto</Button>
            <span className="text-sm font-medium">Modo de vista previa:</span>
            <Button type="button" size="sm" variant={previewMode === "light" ? "default" : "outline"} data-testid="preview-light" onClick={function () { setPreviewMode("light"); }}>Claro</Button>
            <Button type="button" size="sm" variant={previewMode === "dark" ? "default" : "outline"} data-testid="preview-dark" onClick={function () { setPreviewMode("dark"); }}>Oscuro</Button>
            <Button type="button" size="sm" variant={previewMode === "both" ? "default" : "outline"} data-testid="preview-both" onClick={function () { setPreviewMode("both"); }}>Ambos</Button>
          </div>

          {!isCustom ? (
            <Alert data-testid="builtin-notice"><AlertTitle>Tema builtin inmutable</AlertTitle><AlertDescription>Duplica el tema para editar una copia personalizada o aplícalo tal cual. La vista previa inferior usa los valores computados actuales.<span className="mt-2 block"><Button type="button" size="sm" data-testid="btn-apply-builtin" onClick={applyBuiltin}>Aplicar preset</Button></span></AlertDescription></Alert>
          ) : null}

          <fieldset disabled={!draft} className="flex flex-col gap-4">
            {visibleTokenGroups.map(function (group) {
              return (
                <Card key={group.label}>
                  <CardHeader><CardTitle className="text-base">{group.label}</CardTitle></CardHeader>
                  <CardContent className="flex flex-col gap-2">
                    {group.tokens.map(renderTokenRow)}
                  </CardContent>
                </Card>
              );
            })}

            <Card className={level === "expert" ? undefined : "hidden"}>
              <CardHeader><CardTitle className="text-base">Forma, tipografía y movimiento</CardTitle></CardHeader>
              <CardContent className="flex flex-col gap-3">
                <div className="flex items-center gap-2">
                  <span className="w-44 shrink-0 text-sm">--radius</span>
                  <Input data-testid="token-radius" value={draft ? (draft.tokens.shared.radius || "") : ""} placeholder={effective.radius || "0.625rem"} disabled={!draft} onChange={function (e) { setSharedToken("radius", e.target.value); }} />
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm">Sombras:</span>
                  {SHADOW_PRESETS.map(function (preset) {
                    return (
                      <Button key={preset.id} type="button" size="sm" variant="outline" data-testid={"shadow-preset-" + preset.id} disabled={!draft} onClick={function () { mutateDraft(function (n) { n.tokens.shared.shadow = preset.value; n.tokens.shared["shadow-sm"] = preset.value; n.tokens.shared["shadow-md"] = preset.value; }); }}>{preset.label}</Button>
                    );
                  })}
                </div>
<div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-text-scale">Escala de texto</Label>
                    <Input id="tok-text-scale" data-testid="tok-text-scale" value={draft ? (draft.tokens.shared["text-scale"] || "") : ""} placeholder={effective["text-scale"] || "1"} disabled={!draft} onChange={function (e) { setSharedToken("text-scale", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-leading">Interlineado</Label>
                    <Input id="tok-leading" data-testid="tok-leading" value={draft ? (draft.tokens.shared["leading"] || "") : ""} placeholder={effective["leading"] || "1.5"} disabled={!draft} onChange={function (e) { setSharedToken("leading", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-tracking">Tracking</Label>
                    <Input id="tok-tracking" data-testid="tok-tracking" value={draft ? (draft.tokens.shared["tracking"] || "") : ""} placeholder={effective["tracking"] || "0em"} disabled={!draft} onChange={function (e) { setSharedToken("tracking", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-motion-duration">Duración de movimiento</Label>
                    <Input id="tok-motion-duration" data-testid="tok-motion-duration" value={draft ? (draft.tokens.shared["motion-duration"] || "") : ""} placeholder={effective["motion-duration"] || "200ms"} disabled={!draft} onChange={function (e) { setSharedToken("motion-duration", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-motion-easing">Curva de movimiento</Label>
                    <Input id="tok-motion-easing" data-testid="tok-motion-easing" value={draft ? (draft.tokens.shared["motion-easing"] || "") : ""} placeholder={effective["motion-easing"] || "ease"} disabled={!draft} onChange={function (e) { setSharedToken("motion-easing", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-font-weight-normal">Peso normal</Label>
                    <Input id="tok-font-weight-normal" data-testid="tok-font-weight-normal" value={draft ? (draft.tokens.shared["font-weight-normal"] || "") : ""} placeholder={effective["font-weight-normal"] || "400"} disabled={!draft} onChange={function (e) { setSharedToken("font-weight-normal", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-font-weight-medium">Peso medio</Label>
                    <Input id="tok-font-weight-medium" data-testid="tok-font-weight-medium" value={draft ? (draft.tokens.shared["font-weight-medium"] || "") : ""} placeholder={effective["font-weight-medium"] || "500"} disabled={!draft} onChange={function (e) { setSharedToken("font-weight-medium", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-font-weight-semibold">Peso semibold</Label>
                    <Input id="tok-font-weight-semibold" data-testid="tok-font-weight-semibold" value={draft ? (draft.tokens.shared["font-weight-semibold"] || "") : ""} placeholder={effective["font-weight-semibold"] || "600"} disabled={!draft} onChange={function (e) { setSharedToken("font-weight-semibold", e.target.value); }} />
                  </div>
                  <div className="flex flex-col gap-1.5">
                    <Label htmlFor="tok-font-weight-bold">Peso bold</Label>
                    <Input id="tok-font-weight-bold" data-testid="tok-font-weight-bold" value={draft ? (draft.tokens.shared["font-weight-bold"] || "") : ""} placeholder={effective["font-weight-bold"] || "700"} disabled={!draft} onChange={function (e) { setSharedToken("font-weight-bold", e.target.value); }} />
                  </div>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label>Fuente monoespaciada</Label>
                  <NativeSelect aria-label="Mono font" data-testid="select-font-mono" value={draft ? (draft.tokens.shared["font-mono"] || "") : ""} disabled={!draft} onChange={function (e) { setSharedToken("font-mono", e.target.value); }}>
                    <NativeSelectOption value="">Automática (mono)</NativeSelectOption>
                    {FONT_DEFINITIONS.map(function (f) { return <NativeSelectOption key={f.id} value={"var(" + f.variable + ")"}>{f.label}</NativeSelectOption>; })}
                  </NativeSelect>
                </div>
              </CardContent>
            </Card>
          </fieldset>

          <div>
            <h2 className="text-lg font-semibold">Vista previa real (ámbito aislado)</h2>
          </div>
          {previewMode === "both" ? (
            <div className="grid gap-4 lg:grid-cols-2">
              <ThemePreview mode="light" density={draftDensity} motion={draftMotion} style={scopedVarsFor("light")} />
              <ThemePreview mode="dark" density={draftDensity} motion={draftMotion} style={scopedVarsFor("dark")} />
            </div>
          ) : (
            <ThemePreview mode={previewMode === "dark" ? "dark" : "light"} density={draftDensity} motion={draftMotion} style={scopedVarsFor(previewMode === "dark" ? "dark" : "light")} />
          )}
        </div>
      </div>
    </div>
  );
}
