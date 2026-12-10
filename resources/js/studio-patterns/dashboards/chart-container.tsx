
import type { ReactNode } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/studio/components/ui/card";
import { cn } from "cn";

export interface ChartContainerProps {
  title: string;
  description?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function ChartContainer(props: ChartContainerProps) {
  return (
    <Card className={props.className} data-testid="chart-container">
      <CardHeader className="flex flex-row flex-wrap items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <CardTitle>{props.title}</CardTitle>
          {props.description ? <CardDescription>{props.description}</CardDescription> : null}
        </div>
        {props.action}
      </CardHeader>
      <CardContent className={cn("min-h-48")}>{props.children}</CardContent>
    </Card>
  );
}
