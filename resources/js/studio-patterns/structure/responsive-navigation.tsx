
import type { ReactNode } from "react";
import { cn } from "cn";

export interface ResponsiveNavItem {
  id: string;
  label: string;
  url: string;
  active?: boolean;
}

export interface ResponsiveNavigationProps {
  items: ResponsiveNavItem[];
  label?: string;
  className?: string;
  renderItem?: (item: ResponsiveNavItem, className: string) => ReactNode;
}

export function ResponsiveNavigation(props: ResponsiveNavigationProps) {
  const navLabel = props.label || "Primary";
  return (
    <nav aria-label={navLabel} data-testid="responsive-navigation" className={cn("flex gap-1 overflow-x-auto", props.className)}>
      {props.items.map(function (item) {
        const cls = cn(
          "hover:bg-accent hover:text-accent-foreground inline-flex shrink-0 items-center rounded-md px-2.5 py-1.5 text-sm whitespace-nowrap",
          item.active && "bg-accent text-accent-foreground font-medium",
        );
        if (props.renderItem) return <span key={item.id}>{props.renderItem(item, cls)}</span>;
        return (
          <a key={item.id} href={item.url} aria-current={item.active ? "page" : undefined} className={cls}>
            {item.label}
          </a>
        );
      })}
    </nav>
  );
}
