
import type { ReactNode } from "react";
import { Button } from "@/studio/components/ui/button";
import { cn } from "cn";

export interface FilterBarProps {
  children: ReactNode;
  onReset?: () => void;
  resetLabel?: string;
  className?: string;
}

export function FilterBar(props: FilterBarProps) {
  return (
    <div className={cn("flex flex-wrap items-end gap-2", props.className)}>
      {props.children}
      {props.onReset ? (
        <Button type="button" variant="ghost" size="sm" onClick={props.onReset}>{props.resetLabel || "Reset filters"}</Button>
      ) : null}
    </div>
  );
}
