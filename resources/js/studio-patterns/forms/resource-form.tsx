
import type { FormEvent, ReactNode } from "react";
import { Alert, AlertDescription, AlertTitle } from "@/studio/components/ui/alert";
import { Button } from "@/studio/components/ui/button";

export interface ResourceFormProps {
  children: ReactNode;
  onSubmit: () => void;
  onCancel?: () => void;
  submitLabel?: string;
  cancelLabel?: string;
  loading?: boolean;
  errors?: string[];
  testId?: string;
}

export function ResourceForm(props: ResourceFormProps) {
  return (
    <form
      data-testid={props.testId || "resource-form"}
      className="flex flex-col gap-4"
      onSubmit={function (e: FormEvent) {
        e.preventDefault();
        if (!props.loading) props.onSubmit();
      }}
    >
      {props.errors && props.errors.length > 0 ? (
        <Alert variant="destructive">
          <AlertTitle>Please fix the following</AlertTitle>
          <AlertDescription>
            <ul className="list-disc pl-4">
              {props.errors.map(function (err, index) {
                // biome-ignore lint/suspicious/noArrayIndexKey: duplicate error strings are possible; position disambiguates
                return <li key={err + "-" + index}>{err}</li>;
              })}
            </ul>
          </AlertDescription>
        </Alert>
      ) : null}
      <div className="flex flex-col gap-4">{props.children}</div>
      <div className="flex justify-end gap-2">
        {props.onCancel ? (
          <Button type="button" variant="outline" disabled={props.loading} onClick={props.onCancel}>{props.cancelLabel || "Cancel"}</Button>
        ) : null}
        <Button type="submit" disabled={props.loading}>{props.loading ? "Saving..." : props.submitLabel || "Save"}</Button>
      </div>
    </form>
  );
}
