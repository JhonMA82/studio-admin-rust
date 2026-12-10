
import { Command, CommandDialog, CommandEmpty, CommandGroup, CommandInput, CommandItem, CommandList } from "@/studio/components/ui/command";

export interface CommandPaletteItem {
  id: string;
  label: string;
  group?: string;
  hint?: string;
}

export interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: CommandPaletteItem[];
  onSelect: (item: CommandPaletteItem) => void;
  placeholder?: string;
}

export function CommandPalette(props: CommandPaletteProps) {
  const groups: Array<{ name: string; items: CommandPaletteItem[] }> = [];
  for (const item of props.items) {
    const name = item.group || "General";
    let group = groups.find(function (g) { return g.name === name; });
    if (!group) {
      group = { name: name, items: [] };
      groups.push(group);
    }
    group.items.push(item);
  }
  return (
    <CommandDialog open={props.open} onOpenChange={props.onOpenChange}>
      <Command>
        <CommandInput placeholder={props.placeholder || "Search commands..."} />
        <CommandList>
          <CommandEmpty>No results found.</CommandEmpty>
          {groups.map(function (group) {
            return (
              <CommandGroup key={group.name} heading={group.name}>
                {group.items.map(function (item) {
                  return (
                    <CommandItem
                      key={item.id}
                      value={item.label}
                      onSelect={function () {
                        props.onOpenChange(false);
                        props.onSelect(item);
                      }}
                    >
                      <span className="flex-1">{item.label}</span>
                      {item.hint ? <span className="text-muted-foreground text-xs">{item.hint}</span> : null}
                    </CommandItem>
                  );
                })}
              </CommandGroup>
            );
          })}
        </CommandList>
      </Command>
    </CommandDialog>
  );
}
