
import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { Input } from "@/studio/components/ui/input";
import { cn } from "cn";

export interface SelectOption {
  value: string;
  label: string;
}

export interface SearchableSelectProps {
  options: SelectOption[];
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  testId?: string;
}

export function SearchableSelect(props: SearchableSelectProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const containerRef = useRef<HTMLDivElement | null>(null);
  const triggerRef = useRef<HTMLButtonElement | null>(null);
  const listboxId = useId().replace(/:/g, "");
  const selected = props.options.find(function (o) { return o.value === props.value; });
  const filtered = props.options.filter(function (o) { return o.label.toLowerCase().indexOf(query.toLowerCase()) >= 0; });

  function close(restoreFocus: boolean) {
    setOpen(false);
    setQuery("");
    if (restoreFocus && triggerRef.current) triggerRef.current.focus();
  }

  useEffect(function () {
    if (!open) return;
    function onPointerDown(event: Event) {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        setOpen(false);
        setQuery("");
        if (triggerRef.current) triggerRef.current.focus();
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

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        aria-controls={open ? listboxId : undefined}
        disabled={props.disabled}
        aria-label={props.placeholder || (selected ? selected.label : "Select")}
        data-testid={props.testId || "searchable-select"}
        className="border-input bg-transparent hover:bg-accent flex h-8 w-full items-center justify-between gap-2 rounded-lg border px-2.5 text-sm disabled:opacity-50"
        onClick={function () { setOpen(!open); if (open) setQuery(""); }}
        onKeyDown={function (e) {
          if (e.key === "ArrowDown" && !open) {
            e.preventDefault();
            setOpen(true);
          } else if (e.key === "Escape" && open) {
            e.preventDefault();
            close(true);
          }
        }}
      >
        <span className={cn("truncate", !selected && "text-muted-foreground")}>{selected ? selected.label : props.placeholder || "Select..."}</span>
        <ChevronDown className="size-4 shrink-0 opacity-50" aria-hidden="true" />
      </button>
      {open ? (
        <div className="bg-popover text-popover-foreground absolute top-full z-50 mt-1 w-full rounded-lg border shadow-md">
          <div className="border-b p-2">
            <Input autoFocus value={query} aria-controls={listboxId} placeholder={props.searchPlaceholder || "Search..."} onChange={function (e) { setQuery(e.target.value); }} onKeyDown={function (e) { if (e.key === "Escape") { e.preventDefault(); close(true); } }} />
          </div>
          {/* biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: options are native buttons inside, keyboard focus stays on real controls */}
          <ul id={listboxId} role="listbox" className="max-h-52 overflow-y-auto p-1">
            {filtered.map(function (option) {
              const active = option.value === props.value;
              return (
                <li key={option.value} role="presentation">
                  <button
                    type="button"
                    role="option"
                    aria-selected={active}
                    className="hover:bg-accent flex w-full items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm"
                    onClick={function () { props.onChange(option.value); close(true); }}
                  >
                    <span className="flex-1">{option.label}</span>
                    {active ? <Check className="size-4" aria-hidden="true" /> : null}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 ? <li role="presentation" className="text-muted-foreground px-2 py-3 text-sm">No results.</li> : null}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
