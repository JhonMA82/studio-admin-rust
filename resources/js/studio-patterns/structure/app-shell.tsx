
import type { ReactNode } from "react";
import { cn } from "cn";

export interface AppShellProps {
  sidebar?: ReactNode;
  header?: ReactNode;
  secondary?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AppShell(props: AppShellProps) {
  return (
    <div data-testid="app-shell" className={cn("bg-background text-foreground flex min-h-[480px] w-full", props.className)}>
      {props.sidebar}
      <div className="flex min-w-0 flex-1 flex-col">
        {props.header}
        {props.secondary}
        <main className="min-h-0 flex-1 overflow-x-hidden p-4">{props.children}</main>
      </div>
    </div>
  );
}
