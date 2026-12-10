import type { ReactNode } from 'react';

export function FileManagerLayout({
    title,
    description,
    actions,
    children,
}: {
    title: string;
    description: string;
    actions: ReactNode;
    children: ReactNode;
}) {
    return (
        <div className="flex flex-col gap-4" data-studio-pattern="file-manager">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
                <div className="flex flex-col gap-1">
                    <h1 className="text-3xl leading-none tracking-tight">{title}</h1>
                    <p className="text-muted-foreground text-sm">{description}</p>
                </div>
                <div className="flex flex-wrap items-end gap-2">{actions}</div>
            </div>
            {children}
        </div>
    );
}
