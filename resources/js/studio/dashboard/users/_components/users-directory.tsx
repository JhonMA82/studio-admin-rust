import type { ReactNode } from 'react';
import { Card, CardAction, CardContent, CardDescription, CardHeader, CardTitle } from '@/studio/components/ui/card';

export function UsersDirectory({
    description,
    actions,
    children,
}: {
    description: string;
    actions: ReactNode;
    children: ReactNode;
}) {
    return (
        <Card data-studio-pattern="users-directory">
            <CardHeader className="border-b has-data-[slot=card-action]:grid-cols-1 md:has-data-[slot=card-action]:grid-cols-[1fr_auto]">
                <CardTitle className="text-xl leading-none">Users</CardTitle>
                <CardDescription className="max-w-sm leading-snug">{description}</CardDescription>
                <CardAction className="col-start-1 row-start-auto flex w-full flex-wrap justify-start gap-2 justify-self-stretch md:col-start-2 md:row-span-2 md:row-start-1 md:w-auto md:flex-nowrap md:justify-end md:justify-self-end">
                    {actions}
                </CardAction>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 px-0">{children}</CardContent>
        </Card>
    );
}
