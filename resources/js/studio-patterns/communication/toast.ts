
export type ToastVariant = "success" | "error" | "info" | "default";

export interface StudioToastDetail {
  variant: ToastVariant;
  title: string;
  description?: string;
}

export const STUDIO_TOAST_EVENT = "studio:toast";

/**
 * Emits a toast request as a DOM CustomEvent. Each host app mounts a tiny
 * bridge (see stage-02-integration docs) that forwards the event to its own
 * toast system: BaseUI toast manager (Next/TanStack) or sonner (Laravel).
 * This keeps patterns independent of any single toast implementation.
 */
export function showToast(variant: ToastVariant, title: string, description?: string): void {
  if (typeof window === "undefined") return;
  const detail: StudioToastDetail = { variant: variant, title: title, description: description };
  window.dispatchEvent(new CustomEvent(STUDIO_TOAST_EVENT, { detail: detail }));
}
