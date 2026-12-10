
import { useState } from "react";
import { Columns3 } from "lucide-react";
import type { ReactTable, RowData } from "@tanstack/react-table";
import { Button } from "@/studio/components/ui/button";
import type { PatternsTableFeatures } from "./table-features";

export interface ColumnVisibilityProps<TData extends RowData> {
  table: ReactTable<PatternsTableFeatures, TData>;
  label?: string;
}

export function ColumnVisibility<TData extends RowData>(props: ColumnVisibilityProps<TData>) {
  const [open, setOpen] = useState(false);
  const columns = props.table.getAllLeafColumns().filter(function (c) { return c.getCanHide(); });
  if (columns.length === 0) return null;
  return (
    <div className="relative">
      <Button type="button" variant="outline" size="sm" aria-expanded={open} aria-haspopup="true" data-testid="column-visibility-button" onClick={function () { setOpen(!open); }}>
        <Columns3 className="size-3.5" aria-hidden="true" />
        {props.label || "Columns"}
      </Button>
      {open ? (
        <div className="bg-popover text-popover-foreground absolute top-full right-0 z-50 mt-1 w-48 rounded-lg border p-2 shadow-md" data-testid="column-visibility-panel">
          <div className="flex flex-col gap-1">
            {columns.map(function (column) {
              const label = typeof column.columnDef.header === "string" ? column.columnDef.header : column.id;
              return (
                <label key={column.id} className="hover:bg-accent flex cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-sm">
                  <input type="checkbox" className="accent-[var(--primary)]" checked={column.getIsVisible()} onChange={function (e) { column.toggleVisibility(e.target.checked); }} />
                  {label}
                </label>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
