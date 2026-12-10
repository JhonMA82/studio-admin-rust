import type { ReactNode } from 'react';

export function AuthPanel({
    title,
    description,
    children,
}: {
    title: string;
    description?: string;
    children: ReactNode;
}) {
    return (
        <div
            className="mx-auto flex w-full flex-col justify-center space-y-8 px-2 sm:w-[350px] sm:px-0"
            data-studio-pattern="auth-panel"
        >
            <div className="space-y-2 text-center">
                <h1 className="text-3xl font-medium">{title}</h1>
                {description && <p className="text-muted-foreground text-sm">{description}</p>}
            </div>
            <div className="space-y-4">{children}</div>
        </div>
    );
}
