
import type { ComponentType, ReactNode } from "react";
import { ChevronRight } from "lucide-react";
import { cn } from "cn";

export interface BreadcrumbItemDef {
  label: string;
  href?: string;
}

export interface BreadcrumbsProps {
  items: BreadcrumbItemDef[];
  className?: string;
  linkComponent?: ComponentType<{ href: string; className?: string; children: ReactNode }>;
}

export function Breadcrumbs(props: BreadcrumbsProps) {
  const LinkComp = props.linkComponent || AnchorLink;
  return (
    <nav aria-label="Breadcrumb" className={cn("flex items-center gap-1 text-sm", props.className)}>
      <ol className="flex flex-wrap items-center gap-1">
        {props.items.map(function (item, index) {
          const last = index === props.items.length - 1;
          return (
            <li key={item.label + "-" + index} className="flex items-center gap-1">
              {index > 0 ? <ChevronRight className="text-muted-foreground size-3.5" aria-hidden="true" /> : null}
              {last || !item.href ? (
                <span aria-current={last ? "page" : undefined} className={last ? "font-medium" : "text-muted-foreground"}>{item.label}</span>
              ) : (
                <LinkComp href={item.href} className="text-muted-foreground hover:text-foreground">{item.label}</LinkComp>
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function AnchorLink(props: { href: string; className?: string; children: ReactNode }) {
  return <a href={props.href} className={props.className}>{props.children}</a>;
}
