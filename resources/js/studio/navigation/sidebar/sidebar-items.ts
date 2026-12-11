import { LayoutDashboard, Palette, Users, type LucideIcon } from 'lucide-react';

export type NavBadge = 'new' | 'updated' | 'soon';

export interface NavSubItem {
    id: string;
    title: string;
    url: string;
    icon?: LucideIcon;
    badge?: NavBadge;
    disabled?: boolean;
    newTab?: boolean;
}

interface NavItemBase {
    id: string;
    title: string;
    icon?: LucideIcon;
    badge?: NavBadge;
    disabled?: boolean;
    newTab?: boolean;
}

export interface NavMainLinkItem extends NavItemBase {
    url: string;
    subItems?: never;
}

export interface NavMainParentItem extends NavItemBase {
    subItems: NavSubItem[];
}

export type NavMainItem = NavMainLinkItem | NavMainParentItem;

export interface NavGroup {
    id: number;
    label?: string;
    items: NavMainItem[];
}

// Clean starter navigation: only fundamental surfaces. The full canonical
// gallery lives in Studio Showcase (studio-design-system).
export const sidebarItems: NavGroup[] = [
    {
        id: 1,
        label: 'General',
        items: [
            { id: 'default', title: 'Panel', url: '/dashboard/default', icon: LayoutDashboard },
            { id: 'customers', title: 'Clientes', url: '/dashboard/customers', icon: Users },
            { id: 'theme-studio', title: 'Theme Studio', url: '/dashboard/theme-studio', icon: Palette },
        ],
    },
];
