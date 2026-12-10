
import type { ReactNode } from "react";
import { Button } from "@/studio/components/ui/button";

export interface BulkActionsProps {
  count: number;
  onClear?: () => void;
  children?: ReactNode;
}

export function BulkActions(props: BulkActionsProps) {
  if (props.count <= 0) return null;
  return (
    <div className="bg-accent text-accent-foreground flex flex-wrap items-center gap-2 rounded-lg px-3 py-2" data-testid="bulk-actions" role="status">
      <span className="text-sm font-medium">{props.count} selected</span>
      {props.children}
      {props.onClear ? (
        <Button type="button" size="sm" variant="ghost" className="ml-auto" onClick={props.onClear}>Clear selection</Button>
      ) : null}
    </div>
  );
}
