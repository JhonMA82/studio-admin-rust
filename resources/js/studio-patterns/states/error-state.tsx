
import { Alert, AlertDescription, AlertTitle } from "@/studio/components/ui/alert";
import { Button } from "@/studio/components/ui/button";

export interface ErrorStateProps {
  title?: string;
  description: string;
  onRetry?: () => void;
}

export function ErrorState(props: ErrorStateProps) {
  return (
    <Alert variant="destructive" data-testid="error-state">
      <AlertTitle>{props.title || "Something went wrong"}</AlertTitle>
      <AlertDescription>
        <span className="flex flex-col gap-2 text-foreground">
          <span>{props.description}</span>
          {props.onRetry ? (
            <span>
              <Button type="button" size="sm" variant="outline" onClick={props.onRetry}>Try again</Button>
            </span>
          ) : null}
        </span>
      </AlertDescription>
    </Alert>
  );
}
