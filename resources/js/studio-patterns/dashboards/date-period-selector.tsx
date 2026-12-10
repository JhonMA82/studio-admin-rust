
import { NativeSelect, NativeSelectOption } from "@/studio/components/ui/native-select";

export interface DatePeriodOption {
  value: string;
  label: string;
}

export const DEFAULT_PERIOD_OPTIONS: DatePeriodOption[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "12m", label: "Last 12 months" },
];

export interface DatePeriodSelectorProps {
  value: string;
  onChange: (value: string) => void;
  options?: DatePeriodOption[];
  disabled?: boolean;
  testId?: string;
}

export function DatePeriodSelector(props: DatePeriodSelectorProps) {
  const options = props.options || DEFAULT_PERIOD_OPTIONS;
  return (
    <NativeSelect aria-label="Date period" data-testid={props.testId || "date-period-selector"} value={props.value} disabled={props.disabled} onChange={function (e) { props.onChange(e.target.value); }}>
      {options.map(function (opt) { return <NativeSelectOption key={opt.value} value={opt.value}>{opt.label}</NativeSelectOption>; })}
    </NativeSelect>
  );
}
