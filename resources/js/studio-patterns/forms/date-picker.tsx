
import { useId } from "react";
import { Input } from "@/studio/components/ui/input";
import { FormField } from "./form-field";

export interface DatePickerProps {
  id?: string;
  label?: string;
  value: string;
  onChange: (value: string) => void;
  min?: string;
  max?: string;
  disabled?: boolean;
  required?: boolean;
  error?: string;
}

export function DatePicker(props: DatePickerProps) {
  const generatedId = useId().replace(/:/g, "");
  const inputId = props.id || generatedId;
  const input = (
    <Input
      id={inputId}
      type="date"
      value={props.value}
      min={props.min}
      max={props.max}
      disabled={props.disabled}
      required={props.required}
      onChange={function (e) { props.onChange(e.target.value); }}
    />
  );
  if (!props.label) return input;
  return <FormField id={inputId} label={props.label} error={props.error} required={props.required}>{input}</FormField>;
}
