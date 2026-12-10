
"use client";

import { useEffect, useState } from "react";
import { BRANDING_EVENT, BRANDING_KEY, loadBrandingSync, type BrandingConfig } from "../branding/branding";

export function useBrandingConfig(): BrandingConfig {
  const [config, setConfig] = useState<BrandingConfig>({ name: "" });
  useEffect(function () {
    setConfig(loadBrandingSync());
    const refresh = function () { setConfig(loadBrandingSync()); };
    const onStorage = function (event: StorageEvent) { if (event.key === BRANDING_KEY || event.key === null) refresh(); };
    window.addEventListener(BRANDING_EVENT, refresh);
    window.addEventListener("storage", onStorage);
    return function () {
      window.removeEventListener(BRANDING_EVENT, refresh);
      window.removeEventListener("storage", onStorage);
    };
  }, []);
  return config;
}
