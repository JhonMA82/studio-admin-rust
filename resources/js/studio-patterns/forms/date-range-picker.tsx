
import { DatePicker } from "./date-picker";

export interface DateRangePickerProps {
  from: string;
  to: string;
  onChange: (range: { from: string; to: string }) => void;
  fromLabel?: string;
  toLabel?: string;
  disabled?: boolean;
}

export function DateRangePicker(props: DateRangePickerProps) {
  return (
    <div className="flex flex-wrap gap-3">
      <div className="min-w-44 flex-1">
        <DatePicker label={props.fromLabel || "From"} value={props.from} max={props.to || undefined} disabled={props.disabled} onChange={function (v) { props.onChange({ from: v, to: props.to }); }} />
      </div>
      <div className="min-w-44 flex-1">
        <DatePicker label={props.toLabel || "To"} value={props.to} min={props.from || undefined} disabled={props.disabled} onChange={function (v) { props.onChange({ from: props.from, to: v }); }} />
      </div>
    </div>
  );
}
