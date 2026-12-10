
import type { ReactNode } from "react";
import { Label } from "@/studio/components/ui/label";
import { cn } from "cn";

export interface FormFieldProps {
  id?: string;
  label: string;
  description?: string;
  error?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}

export function FormField(props: FormFieldProps) {
  return (
    <div className={cn("flex flex-col gap-1.5", props.className)}>
      <Label htmlFor={props.id}>
        {props.label}
        {props.required ? <span className="text-destructive" aria-hidden="true"> *</span> : null}
      </Label>
      {props.children}
      {props.description ? <p className="text-muted-foreground text-xs">{props.description}</p> : null}
      {props.error ? (
        <p role="alert" className="text-destructive text-xs">{props.error}</p>
      ) : null}
    </div>
  );
}
