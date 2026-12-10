
import { Search, X } from "lucide-react";
import { Button } from "@/studio/components/ui/button";
import { Input } from "@/studio/components/ui/input";
import { cn } from "cn";

export interface SearchInputProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  disabled?: boolean;
  testId?: string;
  className?: string;
}

export function SearchInput(props: SearchInputProps) {
  return (
    <div className={cn("relative w-full max-w-sm", props.className)}>
      <Search className="text-muted-foreground pointer-events-none absolute top-1/2 left-2.5 size-4 -translate-y-1/2" aria-hidden="true" />
      <Input
        type="search"
        data-testid={props.testId || "search-input"}
        value={props.value}
        disabled={props.disabled}
        placeholder={props.placeholder || "Search..."}
        className="pl-8 pr-8"
        onChange={function (e) { props.onChange(e.target.value); }}
      />
      {props.value ? (
        <Button type="button" variant="ghost" size="icon-sm" aria-label="Clear search" className="absolute top-1/2 right-1 -translate-y-1/2" onClick={function () { props.onChange(""); }}>
          <X className="size-3.5" />
        </Button>
      ) : null}
    </div>
  );
}
