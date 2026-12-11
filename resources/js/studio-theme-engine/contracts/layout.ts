
export const SIDEBAR_VARIANT_VALUES = ["sidebar", "inset", "floating"] as const;
export type SidebarVariant = (typeof SIDEBAR_VARIANT_VALUES)[number];

export const SIDEBAR_COLLAPSIBLE_VALUES = ["icon", "offcanvas"] as const;
export type SidebarCollapsible = (typeof SIDEBAR_COLLAPSIBLE_VALUES)[number];

export const CONTENT_LAYOUT_VALUES = ["centered", "full-width"] as const;
export type ContentLayout = (typeof CONTENT_LAYOUT_VALUES)[number];

export const NAVBAR_STYLE_VALUES = ["sticky", "scroll"] as const;
export type NavbarStyle = (typeof NAVBAR_STYLE_VALUES)[number];

export const LAYOUT_MODE_VALUES = ["classic", "floating", "inset", "rail", "topnav", "hybrid", "double"] as const;
export type LayoutId = (typeof LAYOUT_MODE_VALUES)[number];
export type LayoutMode = LayoutId;
export type SidebarLayoutId = SidebarVariant;

export const MOTION_VALUES = ["full", "reduced", "system"] as const;
export type MotionPreference = (typeof MOTION_VALUES)[number];

export const DENSITY_VALUES = ["compact", "normal", "comfortable"] as const;
export type DensityId = (typeof DENSITY_VALUES)[number];
