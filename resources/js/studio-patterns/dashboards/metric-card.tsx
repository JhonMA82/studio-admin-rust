
import { cn } from "cn";
import { StatCard } from "./stat-card";

export interface MetricCardProps {
  title: string;
  value: string;
  change?: number;
  description?: string;
  spark?: number[];
  className?: string;
}

export function MetricCard(props: MetricCardProps) {
  const max = props.spark && props.spark.length ? Math.max.apply(null, props.spark.concat([1])) : 1;
  return (
    <div className={cn("relative", props.className)}>
      <StatCard title={props.title} value={props.value} delta={props.change} description={props.description} />
      {props.spark && props.spark.length > 0 ? (
        <div className="pointer-events-none absolute right-4 bottom-4 flex h-10 items-end gap-1" aria-hidden="true">
          {props.spark.map(function (v, i) {
            // biome-ignore lint/suspicious/noArrayIndexKey: decorative static bars rendered in fixed order
            return <span key={i} className="w-2 rounded-t" style={{ height: Math.max(12, Math.round((v / max) * 100)) + "%", backgroundColor: "var(--chart-" + ((i % 5) + 1) + ")" }} />;
          })}
        </div>
      ) : null}
    </div>
  );
}
