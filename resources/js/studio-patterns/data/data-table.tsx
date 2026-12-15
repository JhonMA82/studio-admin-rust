
import { useEffect, useState, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ReactNode } from "react";
import {
  useTable,
  type ColumnDef,
  type ColumnVisibilityState,
  type PaginationState,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Button } from "@/studio/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/studio/components/ui/table";
import { EmptyState } from "../states/empty-state";
import { LoadingState } from "../states/loading-state";
import { BulkActions } from "./bulk-actions";
import { ColumnVisibility } from "./column-visibility";
import { DataExportAction, type DataExportColumn } from "./data-export-action";
import { Pagination } from "./pagination";
import { SearchInput } from "./search-input";
import { patternsTableFeatures, type PatternsTableFeatures } from "./table-features";
import { cn } from "cn";

export interface DataTableServerProps {
  pageCount: number;
  pagination: PaginationState;
  onPaginationChange: (pagination: PaginationState) => void;
  sorting: SortingState;
  onSortingChange: (sorting: SortingState) => void;
  globalFilter: string;
  onGlobalFilterChange: (value: string) => void;
}

export interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<PatternsTableFeatures, TData>[];
  data: TData[];
  loading?: boolean;
  searchPlaceholder?: string;
  showSearch?: boolean;
  emptyState?: ReactNode;
  onRowClick?: (row: TData) => void;
  enableSelection?: boolean;
  onSelectionChange?: (rows: TData[]) => void;
  bulkActions?: (rows: TData[]) => ReactNode;
  exportFileName?: string;
  initialPageSize?: number;
  pageSizeOptions?: number[];
  server?: DataTableServerProps;
  testId?: string;
}

export function DataTable<TData extends RowData>(props: DataTableProps<TData>) {
  const [internalPagination, setInternalPagination] = useState<PaginationState>({ pageIndex: 0, pageSize: props.initialPageSize || 10 });
  const [internalSorting, setInternalSorting] = useState<SortingState>([]);
  const [internalFilter, setInternalFilter] = useState("");
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
  const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>({});
  const server = props.server;

  const pagination = server ? server.pagination : internalPagination;
  const sorting = server ? server.sorting : internalSorting;
  const globalFilter = server ? server.globalFilter : internalFilter;

  const selectColumn: ColumnDef<PatternsTableFeatures, TData> = {
          id: "select",
          header: function ({ table }) {
            const allSelected = table.getIsAllPageRowsSelected();
            const someSelected = table.getIsSomePageRowsSelected();
            return (
              <input
                type="checkbox"
                aria-label="Select all rows on this page"
                className="accent-[var(--primary)]"
                checked={allSelected}
                ref={function (el) { if (el) el.indeterminate = someSelected && !allSelected; }}
                onChange={function (e) { table.toggleAllPageRowsSelected(e.target.checked); }}
              />
            );
          },
          cell: function ({ row }) {
            return (
              <input
                type="checkbox"
                aria-label="Select row"
                className="accent-[var(--primary)]"
                checked={row.getIsSelected()}
                disabled={!row.getCanSelect()}
                onChange={function (e) { row.toggleSelected(e.target.checked); }}
              />
            );
          },
          enableSorting: false,
          enableHiding: false,
  };
  const columns: ColumnDef<PatternsTableFeatures, TData>[] = props.enableSelection ? [selectColumn, ...props.columns] : props.columns;

  const table = useTable({
    features: patternsTableFeatures,
    data: props.data,
    columns: columns,
    state: {
      pagination: pagination,
      sorting: sorting,
      globalFilter: globalFilter,
      rowSelection: rowSelection,
      columnVisibility: columnVisibility,
    },
    onPaginationChange: server ? function (updater) { server.onPaginationChange(typeof updater === "function" ? (updater as (old: PaginationState) => PaginationState)(server.pagination) : updater); } : setInternalPagination,
    onSortingChange: server ? function (updater) { server.onSortingChange(typeof updater === "function" ? (updater as (old: SortingState) => SortingState)(server.sorting) : updater); } : setInternalSorting,
    onGlobalFilterChange: server ? function (updater) { server.onGlobalFilterChange(typeof updater === "function" ? (updater as (old: string) => string)(server.globalFilter) : updater); } : setInternalFilter,
    onRowSelectionChange: setRowSelection,
    onColumnVisibilityChange: setColumnVisibility,
    manualPagination: !!server,
    manualSorting: !!server,
    manualFiltering: !!server,
    pageCount: server ? server.pageCount : undefined,
    autoResetPageIndex: false,
    enableRowSelection: !!props.enableSelection,
  });

  // biome-ignore lint/correctness/useExhaustiveDependencies: intent: notify only when rowSelection changes; table reads current selection
  useEffect(function () {
    if (!props.enableSelection) return;
    const selected = table.getSelectedRowModel().rows.map(function (r) { return r.original; });
    if (props.onSelectionChange) props.onSelectionChange(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rowSelection]);

  const pageRows = table.getRowModel().rows;
  const selectedRows = table.getSelectedRowModel().rows.map(function (r) { return r.original; });
  const exportColumns: DataExportColumn[] = [];
  for (const c of props.columns) {
    if ("accessorKey" in c && typeof c.accessorKey === "string") {
      const key = c.accessorKey;
      exportColumns.push({ key: key, label: typeof c.header === "string" ? c.header : key });
    }
  }
  const exportRows = (server ? props.data : table.getFilteredRowModel().rows.map(function (r) { return r.original; })) as Array<Record<string, unknown>>;

  function handleSearch(value: string) {
    if (server) {
      server.onGlobalFilterChange(value);
      return;
    }
    setInternalFilter(value);
    table.setPageIndex(0);
  }

  function interactiveTarget(target: EventTarget | null): boolean {
    return target instanceof Element && target.closest("button, a, input, select, textarea, [role='button'], [role='checkbox'], [role='link']") !== null;
  }

  function handleRowClick(event: ReactMouseEvent<HTMLTableRowElement>, row: TData) {
    if (!props.onRowClick || interactiveTarget(event.target)) return;
    props.onRowClick(row);
  }

  function handleRowKeyDown(event: ReactKeyboardEvent<HTMLTableRowElement>, row: TData) {
    if (!props.onRowClick || event.target !== event.currentTarget) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      props.onRowClick(row);
    }
  }

  return (
    <div className="flex flex-col gap-3" data-testid={props.testId || "data-table"}>
      <div className="flex flex-wrap items-center justify-between gap-2">
        {props.showSearch !== false ? (
          <SearchInput value={globalFilter} onChange={handleSearch} placeholder={props.searchPlaceholder} testId="data-table-search" />
        ) : <span />}
        <div className="flex items-center gap-2">
          <ColumnVisibility table={table} />
          {props.exportFileName ? <DataExportAction filename={props.exportFileName} rows={exportRows} columns={exportColumns} /> : null}
        </div>
      </div>
      {props.enableSelection && props.bulkActions ? (
        <BulkActions count={selectedRows.length} onClear={function () { setRowSelection({}); }}>{props.bulkActions(selectedRows)}</BulkActions>
      ) : null}
      {props.loading ? (
        <LoadingState label="Loading rows..." rows={3} />
      ) : pageRows.length === 0 ? (
        props.emptyState || <EmptyState title="No results" description="No rows match the current filters." />
      ) : (
        <div className="overflow-hidden rounded-lg border">
          <Table>
            <TableHeader>
              {table.getHeaderGroups().map(function (headerGroup) {
                return (
                  <TableRow key={headerGroup.id}>
                    {headerGroup.headers.map(function (header) {
                      const canSort = header.column.getCanSort();
                      const sorted = header.column.getIsSorted();
                      return (
                        <TableHead key={header.id} aria-sort={sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : undefined}>
                          {canSort ? (
                            <Button type="button" variant="ghost" size="sm" className="-ml-2 h-7 gap-1 px-2" onClick={function () { header.column.toggleSorting(sorted === "asc"); }}>
                              <table.FlexRender header={header} />
                              {sorted === "asc" ? <ArrowUp className="size-3.5" aria-hidden="true" /> : sorted === "desc" ? <ArrowDown className="size-3.5" aria-hidden="true" /> : <ArrowUpDown className="size-3.5 opacity-50" aria-hidden="true" />}
                            </Button>
                          ) : <table.FlexRender header={header} />}
                        </TableHead>
                      );
                    })}
                  </TableRow>
                );
              })}
            </TableHeader>
            <TableBody>
              {pageRows.map(function (row) {
                return (
                  <TableRow
                    key={row.id}
                    data-state={row.getIsSelected() ? "selected" : undefined}
                    data-clickable={props.onRowClick ? "true" : undefined}
                    tabIndex={props.onRowClick ? 0 : undefined}
                    className={cn(props.onRowClick && "cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50")}
                    onClick={props.onRowClick ? function (event) { handleRowClick(event, row.original); } : undefined}
                    onKeyDown={props.onRowClick ? function (event) { handleRowKeyDown(event, row.original); } : undefined}
                  >
                    {row.getVisibleCells().map(function (cell) {
                      return <TableCell key={cell.id}><table.FlexRender cell={cell} /></TableCell>;
                    })}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
      <Pagination
        page={pagination.pageIndex}
        pageCount={server ? server.pageCount : table.getPageCount()}
        onPageChange={function (page) {
          if (server) server.onPaginationChange({ ...pagination, pageIndex: page });
          else table.setPageIndex(page);
        }}
        pageSize={pagination.pageSize}
        onPageSizeChange={function (size) {
          if (server) server.onPaginationChange({ pageIndex: 0, pageSize: size });
          else table.setPageSize(size);
        }}
        pageSizeOptions={props.pageSizeOptions}
        disabled={props.loading}
      />
    </div>
  );
}
