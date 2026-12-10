
import { Alert, AlertDescription, AlertTitle } from "@/studio/components/ui/alert";

export type InlineAlertVariant = "default" | "destructive" | "success" | "warning" | "info";

export interface InlineAlertProps {
  title?: string;
  description: string;
  variant?: InlineAlertVariant;
}

export function InlineAlert(props: InlineAlertProps) {
  return (
    <Alert variant={props.variant || "default"}>
      {props.title ? <AlertTitle>{props.title}</AlertTitle> : null}
      <AlertDescription>{props.description}</AlertDescription>
    </Alert>
  );
}
