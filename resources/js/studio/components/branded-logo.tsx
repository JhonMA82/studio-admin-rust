"use client";

import { useEffect, useState, type SVGProps } from "react";
import { AppLogo } from "@/studio/components/app-logo";
import { useBrandingConfig } from "@/studio-theme-engine/react/branding";

export function BrandedLogo(props: SVGProps<SVGSVGElement>) {
  const branding = useBrandingConfig();
  const [dark, setDark] = useState(false);
  useEffect(function () { setDark(document.documentElement.classList.contains("dark")); }, []);
  const logo = branding.logoReduced || (dark ? branding.logoDark : branding.logoLight) || branding.logoLight;
  if (logo) {
    return <img src={logo} alt="" aria-hidden="true" className={props.className} style={{ width: props.width as never, height: props.height as never }} />;
  }
  return <AppLogo {...props} />;
}
