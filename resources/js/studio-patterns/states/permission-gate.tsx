
import type { ReactNode } from "react";

export interface PermissionGateProps {
  permissions: string[];
  userPermissions?: string[];
  requireAll?: boolean;
  fallback?: ReactNode;
  children: ReactNode;
}

export function PermissionGate(props: PermissionGateProps) {
  const owned = props.userPermissions || [];
  const allowed = props.requireAll
    ? props.permissions.every(function (p) { return owned.indexOf(p) >= 0; })
    : props.permissions.some(function (p) { return owned.indexOf(p) >= 0; });
  if (!allowed) return props.fallback || null;
  return <>{props.children}</>;
}
