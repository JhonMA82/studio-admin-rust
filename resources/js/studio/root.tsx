import type { ReactNode } from 'react';
import { Toaster } from './components/ui/sonner';
import { TooltipProvider } from './components/ui/tooltip';
import { PREFERENCE_DEFAULTS } from './lib/preferences/preferences-config';
import { PreferencesStoreProvider } from './stores/preferences/preferences-provider';
import { StudioToastBridge } from './components/studio-toast-bridge';

export function StudioRoot({ children }: { children: ReactNode }) {
    return (
        <TooltipProvider>
            <PreferencesStoreProvider initialValues={PREFERENCE_DEFAULTS}>
                {children}
                <Toaster />
                <StudioToastBridge />
            </PreferencesStoreProvider>
        </TooltipProvider>
    );
}
