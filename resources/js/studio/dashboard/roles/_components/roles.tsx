import { useState } from 'react';

import { type ColumnFiltersState, type PaginationState, useTable } from '@tanstack/react-table';
import { AlertTriangle, ChevronRight, FileUp, Search } from 'lucide-react';

import { Alert, AlertAction, AlertDescription, AlertTitle } from '@/studio/components/ui/alert';
import { Button } from '@/studio/components/ui/button';
import { InputGroup, InputGroupAddon, InputGroupInput } from '@/studio/components/ui/input-group';
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from '@/studio/components/ui/select';
import { RolesDirectory, RolesList } from './roles-directory';
import { dataTableFeatures } from '@/studio/lib/data-table-features';

import { rolesColumns } from './roles-table/columns';
import type { Role } from './roles-table/data';
import { RolesTable } from './roles-table/table';

function getRoleTypeFilter(groupFilter: string) {
    if (groupFilter === 'System roles') {
        return 'System';
    }

    if (groupFilter === 'Custom roles') {
        return 'Custom';
    }

    return 'All';
}

function getRoleGroupFilterValue(typeFilter: string) {
    if (typeFilter === 'System') {
        return 'System roles';
    }

    if (typeFilter === 'Custom') {
        return 'Custom roles';
    }

    return undefined;
}

export function Roles({ roles }: { roles: Role[] }) {
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [pagination, setPagination] = useState<PaginationState>({
        pageIndex: 0,
        pageSize: 12,
    });

    const table = useTable({
        features: dataTableFeatures,
        data: roles,
        columns: rolesColumns,
        defaultColumn: {
            size: 140,
            minSize: 80,
            maxSize: 420,
        },
        state: { columnFilters, pagination },
        onColumnFiltersChange: setColumnFilters,
        onPaginationChange: setPagination,
        autoResetPageIndex: false,
        initialState: {
            columnVisibility: { group: false, search: false },
        },
    });

    const search = (table.getColumn('search')?.getFilterValue() as string | undefined) ?? '';
    const groupFilter = (table.getColumn('group')?.getFilterValue() as string | undefined) ?? '';
    const typeFilter = getRoleTypeFilter(groupFilter);
    const ownerFilter = (table.getColumn('owner')?.getFilterValue() as string | undefined) ?? 'All';
    const statusFilter = (table.getColumn('status')?.getFilterValue() as string | undefined) ?? 'All';

    return (
        <RolesDirectory
            description="Manage access roles and permissions across your organization."
            actions={
                <>
                    <Button size="sm" variant="outline">
                        <FileUp data-icon="inline-start" />
                        Import JSON
                    </Button>
                    <Button size="sm">Create role</Button>
                </>
            }
            permissions={
                <div className="text-muted-foreground flex h-full items-center justify-center rounded-md border border-dashed text-sm">
                    Permission Sets Coming Soon
                </div>
            }
            reviews={
                <div className="text-muted-foreground flex h-full items-center justify-center rounded-md border border-dashed text-sm">
                    Access Reviews Coming Soon
                </div>
            }
            roles={
                <div className="flex flex-col gap-4">
                    <Alert className="border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900 dark:bg-amber-950 dark:text-amber-50">
                        <AlertTriangle className="size-4" />
                        <AlertTitle>Review required</AlertTitle>
                        <AlertDescription>3 roles have unreviewed permission changes.</AlertDescription>
                        <AlertAction>
                            <Button size="sm" variant="link">
                                Review changes
                                <ChevronRight data-icon="inline-end" />
                            </Button>
                        </AlertAction>
                    </Alert>

                    <RolesList
                        toolbar={
                            <>
                                <InputGroup className="h-7 w-full rounded-md sm:w-82">
                                    <InputGroupAddon>
                                        <Search />
                                    </InputGroupAddon>
                                    <InputGroupInput
                                        className="h-7"
                                        placeholder="Search roles..."
                                        value={search}
                                        onChange={(e) => {
                                            table.getColumn('search')?.setFilterValue(e.target.value || undefined);
                                            table.setPageIndex(0);
                                        }}
                                    />
                                </InputGroup>

                                <div className="flex flex-wrap items-center gap-2">
                                    <Select
                                        value={typeFilter}
                                        onValueChange={(v) => {
                                            table.getColumn('group')?.setFilterValue(getRoleGroupFilterValue(v));
                                            table.setPageIndex(0);
                                        }}
                                    >
                                        <SelectTrigger size="sm">
                                            <span className="text-muted-foreground">Type:</span>
                                            <SelectValue placeholder="All" />
                                        </SelectTrigger>
                                        <SelectContent position="popper" align="start">
                                            <SelectGroup>
                                                <SelectItem value="All">All</SelectItem>
                                                <SelectItem value="System">System</SelectItem>
                                                <SelectItem value="Custom">Custom</SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={ownerFilter}
                                        onValueChange={(v) => {
                                            table.getColumn('owner')?.setFilterValue(v === 'All' ? undefined : v);
                                            table.setPageIndex(0);
                                        }}
                                    >
                                        <SelectTrigger size="sm">
                                            <span className="text-muted-foreground">Owner:</span>
                                            <SelectValue placeholder="All" />
                                        </SelectTrigger>
                                        <SelectContent position="popper" align="start">
                                            <SelectGroup>
                                                <SelectItem value="All">All</SelectItem>
                                                <SelectItem value="System">System</SelectItem>
                                                <SelectItem value="Jane Doe">Jane Doe</SelectItem>
                                                <SelectItem value="Alex Kim">Alex Kim</SelectItem>
                                                <SelectItem value="Chris Lee">Chris Lee</SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>

                                    <Select
                                        value={statusFilter}
                                        onValueChange={(v) => {
                                            table.getColumn('status')?.setFilterValue(v === 'All' ? undefined : v);
                                            table.setPageIndex(0);
                                        }}
                                    >
                                        <SelectTrigger size="sm">
                                            <span className="text-muted-foreground">Status:</span>
                                            <SelectValue placeholder="All" />
                                        </SelectTrigger>
                                        <SelectContent position="popper" align="start">
                                            <SelectGroup>
                                                <SelectItem value="All">All</SelectItem>
                                                <SelectItem value="Active">Active</SelectItem>
                                                <SelectItem value="Needs review">Needs review</SelectItem>
                                            </SelectGroup>
                                        </SelectContent>
                                    </Select>
                                </div>
                            </>
                        }
                    >
                        <RolesTable table={table} />
                    </RolesList>
                </div>
            }
        />
    );
}
