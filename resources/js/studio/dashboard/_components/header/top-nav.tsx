
import { cn } from 'cn';
import Link, { useStudioPath } from '@/studio/lib/link';
import { sidebarItems } from '@/studio/navigation/sidebar/sidebar-items';

function flatLinks() {
    const links: Array<{ id: string; title: string; url: string }> = [];
    for (const group of sidebarItems) {
        for (const item of group.items) {
            if ('url' in item && item.url) links.push({ id: item.id, title: item.title, url: item.url });
            else if ('subItems' in item && item.subItems && item.subItems.length > 0) links.push({ id: item.id, title: item.title, url: item.subItems[0].url });
        }
    }
    return links;
}

export function TopNav() {
    const pathname = useStudioPath();
    return (
        <nav aria-label="Primary" data-testid="top-nav" className="flex shrink-0 gap-1 overflow-x-auto border-b px-3 py-1.5">
            {flatLinks().map(function (link) {
                const active = pathname === link.url;
                return (
                    <Link key={link.id} href={link.url} aria-current={active ? 'page' : undefined} className={cn('hover:bg-accent hover:text-accent-foreground inline-flex shrink-0 items-center rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap', active && 'bg-accent text-accent-foreground font-medium')}>
                        {link.title}
                    </Link>
                );
            })}
        </nav>
    );
}

export function SecondaryNav() {
    const pathname = useStudioPath();
    const group = sidebarItems.find(function (g) {
        return g.items.some(function (item) {
            if ('url' in item && item.url === pathname) return true;
            if ('subItems' in item && item.subItems) return item.subItems.some(function (s) { return s.url === pathname; });
            return false;
        });
    });
    const items = group ? group.items : sidebarItems[0].items;
    return (
        <aside aria-label="Section" data-testid="secondary-nav" className="bg-background hidden w-60 shrink-0 flex-col gap-1 overflow-y-auto border-r p-3 lg:flex">
            {group && group.label ? <p className="text-muted-foreground px-2 pb-1 text-xs font-medium">{group.label}</p> : null}
            {items.map(function (item) {
                if ('subItems' in item && item.subItems) {
                    return (
                        <div key={item.id} className="flex flex-col gap-0.5">
                            <span className="px-2 pt-2 text-sm font-medium">{item.title}</span>
                            {item.subItems.map(function (sub) {
                                const active = pathname === sub.url;
                                return (
                                    <Link key={sub.id} href={sub.url} aria-current={active ? 'page' : undefined} className={cn('hover:bg-accent rounded-md px-2 py-1.5 text-sm', active && 'bg-accent font-medium')}>{sub.title}</Link>
                                );
                            })}
                        </div>
                    );
                }
                const url = ('url' in item && item.url) || '/dashboard/default';
                const active = pathname === url;
                return (
                    <Link key={item.id} href={url} aria-current={active ? 'page' : undefined} className={cn('hover:bg-accent rounded-md px-2 py-1.5 text-sm', active && 'bg-accent font-medium')}>{item.title}</Link>
                );
            })}
        </aside>
    );
}
