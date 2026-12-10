import { Link as InertiaLink, router, usePage } from '@inertiajs/react';
import type { ComponentProps } from 'react';

type StudioLinkProps = Omit<ComponentProps<typeof InertiaLink>, 'href'> & {
    href: string;
};

function studioURL(href: string, current: string) {
    if (href.startsWith('?')) return current.split('?')[0] + href;
    if (
        current.startsWith('/reference/') &&
        /^\/(dashboard\/|auth\/|chat(?:$|\?)|mail(?:$|\?)|unauthorized$)/.test(href)
    ) {
        return '/reference' + href;
    }
    return href;
}

export function useStudioPath() {
    return usePage()
        .url.split('?')[0]
        .replace(/^\/reference(?=\/)/, '');
}

export function useStudioQuery() {
    return new URL(usePage().url, window.location.origin).searchParams;
}

export function visitStudio(href: string) {
    router.visit(studioURL(href, window.location.pathname));
}

export default function Link({ href, ...props }: StudioLinkProps) {
    const url = studioURL(href, usePage().url);
    if (/^(https?:\/\/|mailto:|#)/.test(url) || props.target === '_blank') {
        return (
            <a className={props.className} href={url} target={props.target} rel={props.rel}>
                {props.children}
            </a>
        );
    }
    return <InertiaLink href={url} {...props} />;
}
