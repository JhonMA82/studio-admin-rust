import type { ReactNode } from 'react';
import { cn } from 'cn';
import { useShallow } from 'zustand/react/shallow';
import { AppSidebar } from '@/studio/dashboard/_components/sidebar/app-sidebar';
import { Separator } from '@/studio/components/ui/separator';
import { SidebarInset, SidebarProvider, SidebarTrigger } from '@/studio/components/ui/sidebar';
import { users } from '@/studio/data/users';
import { usePreferencesStore } from '@/studio/stores/preferences/preferences-provider';
import { AccountSwitcher } from './_components/header/account-switcher';
import { LayoutControls } from './_components/header/layout-controls';
import { SearchDialog } from './_components/header/search-dialog';
import { ThemeSwitcher } from './_components/header/theme-switcher';

export default function Layout({ children }: Readonly<{ children: ReactNode }>) {
    const prefs = usePreferencesStore(useShallow(function (state) {
        return { variant: state.values.sidebar_variant, collapsible: state.values.sidebar_collapsible };
    }));
    const defaultOpen = typeof document === 'undefined' ? true : !document.cookie.split('; ').includes('sidebar_state=false');
    return (
        <SidebarProvider defaultOpen={defaultOpen} style={{ '--sidebar-width': 'calc(var(--spacing) * 68)' } as React.CSSProperties}>
            <AppSidebar variant={prefs.variant} collapsible={prefs.collapsible} />
            <SidebarInset className={cn('[html[data-content-layout=centered]_&>*]:mx-auto', '[html[data-content-layout=centered]_&>*]:w-full', '[html[data-content-layout=centered]_&>*]:max-w-screen-2xl', 'peer-data-[variant=inset]:border', '[--dashboard-header-height:--spacing(12)]', 'min-w-0 overflow-x-clip')}>
                <header className={cn('flex h-12 shrink-0 items-center gap-2 border-b transition-[width,height] ease-linear group-has-data-[collapsible=icon]/sidebar-wrapper:h-12', '[html[data-navbar-style=sticky]_&]:bg-background/50 [html[data-navbar-style=sticky]_&]:sticky [html[data-navbar-style=sticky]_&]:top-0 [html[data-navbar-style=sticky]_&]:z-50 [html[data-navbar-style=sticky]_&]:overflow-hidden [html[data-navbar-style=sticky]_&]:rounded-t-[inherit] [html[data-navbar-style=sticky]_&]:backdrop-blur-md')}>
                    <div className="flex w-full items-center justify-between px-4 lg:px-6">
                        <div className="flex items-center gap-1 lg:px-0">
                            <SidebarTrigger className="-ml-1" />
                            <Separator orientation="vertical" className="mx-2 data-[orientation=vertical]:h-4 data-[orientation=vertical]:self-center" />
                            <SearchDialog />
                        </div>
                        <div className="flex items-center gap-2">
                            <LayoutControls />
                            <ThemeSwitcher />
                            <AccountSwitcher users={users} />
                        </div>
                    </div>
                </header>
                <div className="min-h-0 min-w-0 flex-1 overflow-x-hidden p-4 has-data-[content-padding=false]:p-0 md:p-6 md:has-data-[content-padding=false]:p-0">{children}</div>
            </SidebarInset>
        </SidebarProvider>
    );
}
