
import { Loader2 } from "lucide-react";
import { Skeleton } from "@/studio/components/ui/skeleton";
import { cn } from "cn";

export interface LoadingStateProps {
  label?: string;
  rows?: number;
  className?: string;
}

export function LoadingState(props: LoadingStateProps) {
  const rows = props.rows || 0;
  return (
    <div role="status" aria-label={props.label || "Loading"} className={cn("flex flex-col items-center gap-3 p-6", props.className)} data-testid="loading-state">
      <Loader2 className="size-6 animate-spin" aria-hidden="true" />
      <span className="text-muted-foreground text-sm">{props.label || "Loading..."}</span>
      {rows > 0 ? (
        <div className="flex w-full max-w-md flex-col gap-2" aria-hidden="true">
          {Array.from({ length: rows }).map(function (_, i) {
            // biome-ignore lint/suspicious/noArrayIndexKey: decorative skeleton rows in fixed order
            return <Skeleton key={i} className="h-4 w-full" />;
          })}
        </div>
      ) : null}
    </div>
  );
}
