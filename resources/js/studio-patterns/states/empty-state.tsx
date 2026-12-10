
import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import { cn } from "cn";

export interface EmptyStateProps {
  title: string;
  description?: string;
  action?: ReactNode;
  icon?: ReactNode;
  className?: string;
}

export function EmptyState(props: EmptyStateProps) {
  return (
    <div className={cn("flex flex-col items-center justify-center gap-2 rounded-lg border border-dashed p-8 text-center", props.className)} data-testid="empty-state">
      <span className="text-muted-foreground">{props.icon || <Inbox className="size-8" aria-hidden="true" />}</span>
      <p className="font-medium">{props.title}</p>
      {props.description ? <p className="text-muted-foreground max-w-sm text-sm">{props.description}</p> : null}
      {props.action}
    </div>
  );
}
