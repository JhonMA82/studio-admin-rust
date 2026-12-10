
import { cn } from "cn";

export interface ActivityFeedItem {
  id: string;
  title: string;
  description?: string;
  time?: string;
}

export interface ActivityFeedProps {
  items: ActivityFeedItem[];
  emptyLabel?: string;
  className?: string;
}

export function ActivityFeed(props: ActivityFeedProps) {
  if (props.items.length === 0) {
    return <p className={cn("text-muted-foreground text-sm", props.className)} data-testid="activity-feed-empty">{props.emptyLabel || "No recent activity."}</p>;
  }
  return (
    <ul className={cn("flex flex-col", props.className)} data-testid="activity-feed">
      {props.items.map(function (item) {
        return (
          <li key={item.id} className="flex gap-3 border-b py-3 last:border-b-0">
            <span className="mt-1.5 size-2 shrink-0 rounded-full" style={{ backgroundColor: "var(--chart-2)" }} aria-hidden="true" />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="text-sm font-medium">{item.title}</span>
              {item.description ? <span className="text-muted-foreground text-sm">{item.description}</span> : null}
            </span>
            {item.time ? <span className="text-muted-foreground shrink-0 text-xs">{item.time}</span> : null}
          </li>
        );
      })}
    </ul>
  );
}
