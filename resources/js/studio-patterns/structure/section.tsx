
import type { ReactNode } from "react";
import { cn } from "cn";

export interface SectionProps {
  title?: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function Section(props: SectionProps) {
  return (
    <section className={cn("flex flex-col gap-3", props.className)}>
      {props.title ? (
        <div className="flex flex-wrap items-start justify-between gap-2">
          <div>
            <h2 className="font-semibold">{props.title}</h2>
            {props.description ? <p className="text-muted-foreground text-sm">{props.description}</p> : null}
          </div>
          {props.actions}
        </div>
      ) : null}
      {props.children}
    </section>
  );
}
