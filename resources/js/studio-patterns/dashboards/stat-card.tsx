
import type { ReactNode } from "react";
import { TrendingDown, TrendingUp } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/studio/components/ui/card";

export interface StatCardProps {
  title: string;
  value: string;
  delta?: number;
  description?: string;
  icon?: ReactNode;
  className?: string;
}

export function StatCard(props: StatCardProps) {
  const positive = (props.delta || 0) >= 0;
  return (
    <Card className={props.className}>
      <CardHeader className="flex flex-row items-center justify-between gap-2 pb-2">
        <CardTitle className="text-muted-foreground text-sm font-medium">{props.title}</CardTitle>
        {props.icon}
      </CardHeader>
      <CardContent className="flex flex-col gap-1">
        <span className="text-2xl font-semibold">{props.value}</span>
        <span className="flex items-center gap-2 text-xs">
          {props.delta !== undefined ? (
            <span className="inline-flex items-center gap-1 font-medium" style={{ color: positive ? "var(--success)" : "var(--destructive)" }}>
              {positive ? <TrendingUp className="size-3.5" aria-hidden="true" /> : <TrendingDown className="size-3.5" aria-hidden="true" />}
              {positive ? "+" : ""}{props.delta}%
            </span>
          ) : null}
          {props.description ? <span className="text-muted-foreground">{props.description}</span> : null}
        </span>
      </CardContent>
    </Card>
  );
}
