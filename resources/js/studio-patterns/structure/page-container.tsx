
import type { ReactNode } from "react";
import { cn } from "cn";

export interface PageContainerProps {
  children: ReactNode;
  className?: string;
}

export function PageContainer(props: PageContainerProps) {
  return <div className={cn("@container/main flex w-full flex-col gap-4 md:gap-6", props.className)}>{props.children}</div>;
}
