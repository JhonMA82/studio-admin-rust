
import { useEffect, useRef, useState } from "react";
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const columns = props.table.getAllLeafColumns().filter(function (c) { return c.getCanHide(); });

  useEffect(function () {
    if (!open) return;
    function onPointerDown(event: Event) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        if (buttonRef.current) buttonRef.current.focus();
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return function () {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  if (columns.length === 0) return null;
  return (
    <div ref={containerRef} className="relative">
      <Button ref={buttonRef} type="button" variant="outline" size="sm" aria-expanded={open} aria-haspopup="true" data-testid="column-visibility-button" onClick={function () { setOpen(!open); }}>
        <Columns3 className="size-3.5" aria-hidden="true" />
        {props.label || "Columns"}
      </Button>
      {open ? (
        <fieldset aria-label={props.label || "Columns"} className="bg-popover text-popover-foreground absolute top-full right-0 z-50 mt-1 m-0 w-48 rounded-lg border p-2 shadow-md">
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
        </fieldset>
      ) : null}
    </div>
  );
}
