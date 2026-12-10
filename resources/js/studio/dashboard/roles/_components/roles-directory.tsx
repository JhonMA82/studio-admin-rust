import type { ReactNode } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/studio/components/ui/tabs';

export function RolesDirectory({
    description,
    actions,
    roles,
    permissions,
    reviews,
}: {
    description: string;
    actions: ReactNode;
    roles: ReactNode;
    permissions: ReactNode;
    reviews?: ReactNode;
}) {
    return (
        <div className="flex h-full flex-col gap-4" data-studio-pattern="roles-directory">
            <div className="flex flex-col items-start gap-4 sm:flex-row sm:justify-between">
                <div className="flex flex-col gap-1">
                    <h1 className="text-3xl tracking-tight">Roles & Permissions</h1>
                    <p className="text-muted-foreground text-sm">{description}</p>
                </div>

                <div className="flex items-center gap-2">{actions}</div>
            </div>

            <Tabs className="h-full gap-4" defaultValue="roles">
                <TabsList
                    variant="line"
                    className="w-full justify-start gap-2 border-b ps-0 *:data-[slot=tabs-trigger]:flex-none"
                >
                    <TabsTrigger value="roles">Roles</TabsTrigger>
                    <TabsTrigger value="permission-sets">Permission sets</TabsTrigger>
                    {reviews && <TabsTrigger value="access-reviews">Access reviews</TabsTrigger>}
                </TabsList>
                <TabsContent value="roles">{roles}</TabsContent>
                <TabsContent value="permission-sets">{permissions}</TabsContent>
                {reviews && <TabsContent value="access-reviews">{reviews}</TabsContent>}
            </Tabs>
        </div>
    );
}

export function RolesList({ toolbar, children }: { toolbar: ReactNode; children: ReactNode }) {
    return (
        <div className="border-border/70 bg-background overflow-hidden rounded-xl border">
            <div className="flex flex-col items-stretch gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
                {toolbar}
            </div>
            {children}
        </div>
    );
}
