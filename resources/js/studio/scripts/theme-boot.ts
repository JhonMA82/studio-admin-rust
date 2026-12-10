import { buildBootScriptCode } from "@/studio-theme-engine/bootstrap/boot-script";

export function bootStudioTheme(): void {
  if (typeof document === "undefined") return;
  const script = document.createElement("script");
  script.textContent = buildBootScriptCode();
  document.head.append(script);
  script.remove();
}
