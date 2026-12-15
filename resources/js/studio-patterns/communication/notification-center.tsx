
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Bell } from "lucide-react";
import { Button } from "@/studio/components/ui/button";

export interface NotificationItemData {
  id: string;
  title: string;
  description?: string;
  time?: string;
  read?: boolean;
}

export interface NotificationCenterProps {
  notifications: NotificationItemData[];
  onMarkRead?: (id: string) => void;
  onMarkAllRead?: () => void;
  label?: string;
}

export function NotificationItem(props: { item: NotificationItemData; onMarkRead?: (id: string) => void }) {
  const item = props.item;
  return (
    <button
      type="button"
      className="hover:bg-accent flex w-full flex-col gap-0.5 rounded-md px-3 py-2 text-left"
      onClick={function () { if (props.onMarkRead && !item.read) props.onMarkRead(item.id); }}
    >
      <span className="flex items-center gap-2 text-sm font-medium">
        {!item.read ? <span className="size-2 shrink-0 rounded-full bg-[var(--destructive)]" aria-hidden="true" /> : null}
        {item.title}
        {item.time ? <span className="text-muted-foreground ml-auto text-xs font-normal">{item.time}</span> : null}
      </span>
      {item.description ? <span className="text-muted-foreground text-sm">{item.description}</span> : null}
    </button>
  );
}

export function NotificationCenter(props: NotificationCenterProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const unread = props.notifications.filter(function (n) { return !n.read; }).length;

  useEffect(function () {
    if (!open) return;
    function onPointerDown(event: Event) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) setOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        if (buttonRef.current) buttonRef.current.focus();
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    document.addEventListener("touchstart", onPointerDown);
    document.addEventListener("keydown", onKeyDown);
    return function () {
      document.removeEventListener("mousedown", onPointerDown);
      document.removeEventListener("touchstart", onPointerDown);
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  let panel: ReactNode = null;
  if (open) {
    panel = (
      <div role="dialog" aria-label={props.label || "Notifications"} className="absolute top-full right-0 z-50 mt-2 w-80 rounded-lg border bg-popover text-popover-foreground shadow-md" data-testid="notification-panel">
        <div className="flex items-center justify-between border-b px-3 py-2">
          <span className="text-sm font-medium">{props.label || "Notifications"}</span>
          {props.onMarkAllRead ? (
            <Button type="button" size="sm" variant="ghost" onClick={props.onMarkAllRead}>Mark all read</Button>
          ) : null}
        </div>
        <div className="flex max-h-80 flex-col overflow-y-auto p-1">
          {props.notifications.length === 0 ? (
            <p className="text-muted-foreground px-3 py-4 text-sm">No notifications.</p>
          ) : props.notifications.map(function (item) {
            return <NotificationItem key={item.id} item={item} onMarkRead={props.onMarkRead} />;
          })}
        </div>
      </div>
    );
  }
  return (
    <div ref={containerRef} className="relative">
      <Button ref={buttonRef} type="button" variant="outline" size="icon" aria-label={unread > 0 ? "Notifications, " + unread + " unread" : "Notifications"} aria-expanded={open} aria-haspopup="dialog" data-testid="notification-center-button" onClick={function () { setOpen(!open); }}>
        <Bell className="size-4" />
        {unread > 0 ? (
          <span className="bg-destructive absolute -top-1 -right-1 size-2.5 rounded-full" aria-hidden="true" />
        ) : null}
      </Button>
      {panel}
    </div>
  );
}
