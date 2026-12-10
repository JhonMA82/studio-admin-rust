import '../css/app.css';
import { createInertiaApp } from '@inertiajs/react';
import { createRoot } from 'react-dom/client';
import { StudioRoot } from './studio/root';
import { bootStudioTheme } from './studio/scripts/theme-boot';

const pages = import.meta.glob<{ default: React.ComponentType }>('./pages/**/*.tsx');
if (typeof document !== 'undefined') bootStudioTheme();

void createInertiaApp({
    serverHead: true,
    async resolve(name) {
        const path = './pages/' + name + '.tsx';
        const load = pages[path];
        if (!load) throw new Error('Inertia page is unavailable: ' + name);
        return (await load()).default;
    },
    progress: { color: '#737373' },
    setup({ el, App, props }) {
        if (!el) throw new Error('Missing Inertia mount element');
        createRoot(el).render(<StudioRoot><App {...props} /></StudioRoot>);
    },
});
