import Link from '@/studio/lib/link';

import { useShallow } from 'zustand/react/shallow';

import { BrandedLogo } from '@/studio/components/branded-logo';
import { useBrandingConfig } from '@/studio-theme-engine/react/branding';
import {
    Sidebar,
    SidebarContent,
    SidebarFooter,
    SidebarHeader,
    SidebarMenu,
    SidebarMenuButton,
    SidebarMenuItem,
} from '@/studio/components/ui/sidebar';
import { usePage } from '@inertiajs/react';
import type { SharedProps } from '@/admin/shared';
import { useStudioNavigation } from '@/admin/navigation';
import { rootUser } from '@/studio/data/users';

import { usePreferencesStore } from '@/studio/stores/preferences/preferences-provider';

import { NavMain } from './nav-main';
import { NavUser } from './nav-user';
import { SupportCard } from './support-card';

export function AppSidebar({ ...props }: React.ComponentProps<typeof Sidebar>) {
    const {
        url,
        props: { name, user },
    } = usePage<SharedProps>();
    const branding = useBrandingConfig();
    const reference = url.startsWith('/dashboard') || url.startsWith('/reference/');
    const sidebarItems = useStudioNavigation();
    const { sidebarVariant, sidebarCollapsible, isSynced } = usePreferencesStore(
        useShallow((s) => ({
            sidebarVariant: s.values.sidebar_variant,
            sidebarCollapsible: s.values.sidebar_collapsible,
            isSynced: s.isSynced,
        })),
    );

    const variant = isSynced ? sidebarVariant : props.variant;
    const collapsible = isSynced ? sidebarCollapsible : props.collapsible;

    return (
        <Sidebar {...props} variant={variant} collapsible={collapsible}>
            <SidebarHeader>
                <SidebarMenu>
                    <SidebarMenuItem>
                        <SidebarMenuButton asChild>
                            <Link prefetch={false} href={'/dashboard/default'}>
                                <BrandedLogo />
                                <span className="text-base font-semibold">{branding.name || name}</span>
                            </Link>
                        </SidebarMenuButton>
                    </SidebarMenuItem>
                </SidebarMenu>
            </SidebarHeader>
            <SidebarContent>
                <NavMain items={sidebarItems} />
            </SidebarContent>
            <SidebarFooter>
                {reference && <SupportCard />}
                {(reference || user) && <NavUser user={reference ? rootUser : { ...user!, avatar: '' }} />}
            </SidebarFooter>
        </Sidebar>
    );
}
