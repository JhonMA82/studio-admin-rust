
import { Skeleton as HostSkeleton } from "@/studio/components/ui/skeleton";

export interface SkeletonProps {
  className?: string;
}

export function Skeleton(props: SkeletonProps) {
  return <HostSkeleton className={props.className} />;
}
