
import { cloneElement, isValidElement, useId, type ReactElement, type ReactNode } from "react";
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
  const generatedId = useId().replace(/:/g, "");
  const descriptionId = props.description ? "field-description-" + generatedId : undefined;
  const errorId = props.error ? "field-error-" + generatedId : undefined;
  const describedBy = [descriptionId, errorId].filter(Boolean).join(" ") || undefined;
  let child = props.children;
  if (isValidElement(child) && (describedBy || props.error)) {
    const existing = (child.props as { "aria-describedby"?: string })["aria-describedby"];
    const mergedDescribedBy = [existing, describedBy].filter(Boolean).join(" ") || undefined;
    child = cloneElement(child as ReactElement<Record<string, unknown>>, {
      "aria-describedby": mergedDescribedBy,
      ...(props.error ? { "aria-invalid": true } : {}),
    });
  }
  return (
    <div className={cn("flex flex-col gap-1.5", props.className)}>
      <Label htmlFor={props.id}>
        {props.label}
        {props.required ? <span className="text-destructive" aria-hidden="true"> *</span> : null}
      </Label>
      {child}
      {props.description ? <p id={descriptionId} className="text-muted-foreground text-xs">{props.description}</p> : null}
      {props.error ? (
        <p id={errorId} role="alert" className="text-destructive text-xs">{props.error}</p>
      ) : null}
    </div>
  );
}
