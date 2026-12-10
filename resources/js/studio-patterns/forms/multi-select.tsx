
import { useState } from "react";
import { ChevronDown } from "lucide-react";
import { Badge } from "@/studio/components/ui/badge";
import { cn } from "cn";
import type { SelectOption } from "./searchable-select";

export interface MultiSelectProps {
  options: SelectOption[];
  values: string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  disabled?: boolean;
  testId?: string;
}

export function MultiSelect(props: MultiSelectProps) {
  const [open, setOpen] = useState(false);
  function toggle(value: string) {
    if (props.values.indexOf(value) >= 0) props.onChange(props.values.filter(function (v) { return v !== value; }));
    else props.onChange(props.values.concat([value]));
  }
  return (
    <div className="relative">
      <button
        type="button"
        role="combobox"
        aria-expanded={open}
        aria-haspopup="listbox"
        disabled={props.disabled}
        aria-label={props.placeholder || "Select"}
        data-testid={props.testId || "multi-select"}
        className="border-input bg-transparent hover:bg-accent flex min-h-8 w-full items-center justify-between gap-2 rounded-lg border px-2.5 py-1 text-sm disabled:opacity-50"
        onClick={function () { setOpen(!open); }}
      >
        <span className="flex flex-wrap gap-1">
          {props.values.length === 0 ? <span className="text-muted-foreground">{props.placeholder || "Select..."}</span> : props.values.map(function (v) {
            const opt = props.options.find(function (o) { return o.value === v; });
            return <Badge key={v} variant="secondary">{opt ? opt.label : v}</Badge>;
          })}
        </span>
        <ChevronDown className="size-4 shrink-0 opacity-50" aria-hidden="true" />
      </button>
      {open ? (
        <div className="bg-popover text-popover-foreground absolute top-full z-50 mt-1 w-full rounded-lg border shadow-md">
          {/* biome-ignore lint/a11y/noNoninteractiveElementToInteractiveRole: options are native buttons inside, keyboard focus stays on real controls */}
          <ul role="listbox" aria-multiselectable="true" className="max-h-52 overflow-y-auto p-1">
            {props.options.map(function (option) {
              const checked = props.values.indexOf(option.value) >= 0;
              return (
                <li key={option.value}>
                  <button type="button" role="option" aria-selected={checked} className={cn("hover:bg-accent flex w-full cursor-pointer items-center gap-2 rounded-md px-2 py-1.5 text-left text-sm")} onClick={function () { toggle(option.value); }}>
                    <input type="checkbox" checked={checked} readOnly tabIndex={-1} className="accent-[var(--primary)]" />
                    {option.label}
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
