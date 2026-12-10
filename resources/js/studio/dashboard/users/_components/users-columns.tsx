import type { ColumnDef } from '@tanstack/react-table';
import { Subscribe } from '@tanstack/react-table';
import { parse } from 'date-fns';
import { Check, Clock, MoreHorizontal, X } from 'lucide-react';

import { Avatar, AvatarBadge, AvatarFallback, AvatarGroup, AvatarGroupCount } from '@/studio/components/ui/avatar';
import { Button } from '@/studio/components/ui/button';
import { Checkbox } from '@/studio/components/ui/checkbox';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from '@/studio/components/ui/dropdown-menu';
import type { DataTableFeatures } from '@/studio/lib/data-table-features';
import { getInitials } from '@/studio/lib/utils';

import type { UserRow } from './data';
import { StatusBadge, UserIdentity } from './user-identity';

function RoleCell({ role, team }: { role: string; team: string }) {
    return (
        <div className="grid gap-0.5">
            <span className="whitespace-nowrap">{role}</span>
            <span className="text-muted-foreground text-xs">{team}</span>
        </div>
    );
}

function getLastActiveBadge(lastActive: number) {
    if (lastActive < 1) {
        return {
            className: 'bg-green-600 text-green-950 [&>svg]:text-white',
            icon: Check,
        };
    }

    if (lastActive < 4 * 60) {
        return {
            className: 'bg-amber-500 text-amber-950',
            icon: Clock,
        };
    }

    if (lastActive < 7 * 24 * 60) {
        return {
            className: 'bg-destructive',
            icon: null,
        };
    }

    return {
        className: 'bg-muted-foreground text-muted',
        icon: X,
    };
}

function activeBadge(lastActive: number) {
    const badge = getLastActiveBadge(lastActive);
    const BadgeIcon = badge.icon;
    return <AvatarBadge className={badge.className}>{BadgeIcon ? <BadgeIcon /> : null}</AvatarBadge>;
}

function WorkspaceCell({ workspaces }: { workspaces: string[] }) {
    const [firstWorkspace, ...remainingWorkspaces] = workspaces;
    const remainingCount = remainingWorkspaces.length;

    return (
        <AvatarGroup className="*:data-[slot=avatar]:ring-0">
            {firstWorkspace ? (
                <Avatar className="after:rounded-sm">
                    <AvatarFallback className="rounded-sm ring-0">{getInitials(firstWorkspace)}</AvatarFallback>
                </Avatar>
            ) : null}
            {remainingCount > 0 ? (
                <AvatarGroupCount className="ring-card rounded-sm border">+{remainingCount}</AvatarGroupCount>
            ) : null}
        </AvatarGroup>
    );
}

export const usersColumns: ColumnDef<DataTableFeatures, UserRow>[] = [
    {
        id: 'select',
        header: ({ table }) => (
            <div className="flex items-center justify-center">
                <Subscribe
                    source={table.atoms.rowSelection}
                    selector={() =>
                        table.getIsAllPageRowsSelected() ||
                        (table.getIsSomePageRowsSelected() && !table.getIsAllPageRowsSelected() && 'indeterminate')
                    }
                >
                    {(checked) => (
                        <Checkbox
                            aria-label="Select all users"
                            checked={checked}
                            onCheckedChange={(value) => table.toggleAllPageRowsSelected(!!value)}
                        />
                    )}
                </Subscribe>
            </div>
        ),
        cell: ({ row }) => (
            <div className="flex items-center justify-center">
                <Subscribe source={row.table.atoms.rowSelection} selector={(selection) => Boolean(selection?.[row.id])}>
                    {(checked) => (
                        <Checkbox
                            aria-label={`Select ${row.original.name}`}
                            checked={checked}
                            onCheckedChange={(value) => row.toggleSelected(!!value)}
                        />
                    )}
                </Subscribe>
            </div>
        ),
        enableHiding: false,
        enableSorting: false,
    },
    {
        id: 'search',
        accessorFn: (row) => `${row.name} ${row.email}`,
        filterFn: 'includesString',
        enableHiding: true,
    },
    {
        accessorKey: 'name',
        header: 'User',
        cell: ({ row }) => (
            <UserIdentity
                name={row.original.name}
                email={row.original.email}
                indicator={activeBadge(row.original.lastActive)}
            />
        ),
    },
    {
        accessorKey: 'role',
        header: 'Role / Team',
        filterFn: 'equalsString',
        cell: ({ row }) => <RoleCell role={row.original.role} team={row.original.team} />,
    },
    {
        accessorKey: 'team',
        header: 'Team',
        filterFn: 'equalsString',
        cell: ({ row }) => <div className="text-sm">{row.original.team}</div>,
    },
    {
        accessorKey: 'workspace',
        header: 'Workspace',
        filterFn: 'arrIncludes',
        cell: ({ row }) => <WorkspaceCell workspaces={row.original.workspace} />,
    },
    {
        accessorKey: 'status',
        header: 'Status',
        filterFn: 'equalsString',
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
    },
    {
        id: 'joinedDate',
        accessorFn: (row) => parse(row.joinedDate, 'dd MMM yyyy, h:mm a', new Date()).getTime(),
        header: 'Joined date',
        cell: ({ row }) => <div className="text-foreground text-sm">{row.original.joinedDate}</div>,
    },
    {
        id: 'actions',
        header: () => <div className="text-right">Actions</div>,
        cell: ({ row }) => (
            <div className="text-right">
                <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                        <Button
                            aria-label={`Open actions for ${row.original.name}`}
                            className="text-muted-foreground hover:bg-muted/50 size-8 rounded-md"
                            size="icon-sm"
                            variant="ghost"
                        >
                            <MoreHorizontal className="size-4" />
                        </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                        <DropdownMenuItem>View profile</DropdownMenuItem>
                        <DropdownMenuItem>Edit user</DropdownMenuItem>
                        <DropdownMenuItem>Manage team</DropdownMenuItem>
                        <DropdownMenuItem>Resend invite</DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive">Deactivate user</DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        ),
        enableHiding: false,
        enableSorting: false,
    },
];
