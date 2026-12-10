
import type { ReactNode } from "react";
import { cn } from "cn";

export type DashboardGridColumns = 1 | 2 | 3 | 4;

const COL_CLASSES: Record<DashboardGridColumns, string> = {
  1: "grid-cols-1",
  2: "grid-cols-1 md:grid-cols-2",
  3: "grid-cols-1 md:grid-cols-2 xl:grid-cols-3",
  4: "grid-cols-1 md:grid-cols-2 xl:grid-cols-4",
};

export interface DashboardGridProps {
  children: ReactNode;
  columns?: DashboardGridColumns;
  className?: string;
}

export function DashboardGrid(props: DashboardGridProps) {
  const cols = props.columns || 2;
  return <div className={cn("grid gap-4", COL_CLASSES[cols], props.className)}>{props.children}</div>;
}
