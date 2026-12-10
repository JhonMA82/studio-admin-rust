
import { sidebarItems, type NavGroup, type NavMainItem } from '@/studio/navigation/sidebar/sidebar-items';

const IMPLEMENTED = new Set([
    '/dashboard/default',
    '/dashboard/crm',
    '/dashboard/finance',
    '/dashboard/users',
    '/dashboard/profile',
    '/dashboard/theme-studio',
    '/dashboard/gallery',
    '/dashboard/customers',
    '/auth/v1/login',
]);

function filterItem(item: NavMainItem): NavMainItem | null {
    if ('subItems' in item && item.subItems) {
        const subs = item.subItems.filter(function (sub) { return IMPLEMENTED.has(sub.url); });
        if (subs.length === 0) return null;
        return { ...item, subItems: subs };
    }
    if ('url' in item && IMPLEMENTED.has(item.url)) return item;
    return null;
}

export function useStudioNavigation(): NavGroup[] {
    const groups: NavGroup[] = [];
    for (const group of sidebarItems) {
        const items: NavMainItem[] = [];
        for (const item of group.items) {
            const kept = filterItem(item);
            if (kept) items.push(kept);
        }
        if (items.length > 0) groups.push({ ...group, items: items });
    }
    return groups;
}
