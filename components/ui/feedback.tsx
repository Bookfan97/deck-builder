import { cn } from "cn";

// Shared error pattern (prefactor, NDA-389): one announcement role, one look,
// optional inline retry. Server-safe: no hooks, no client directive.
export function ErrorState({
  message,
  onRetry,
  className,
  children,
}: {
  message: string;
  onRetry?: () => void;
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <p role="alert" className={cn("text-sm text-destructive", className)}>
      {message}
      {children}
      {onRetry && (
        <button
          type="button"
          onClick={onRetry}
          className="ml-2 font-medium underline underline-offset-4"
        >
          Try again
        </button>
      )}
    </p>
  );
}

// Shared empty pattern (prefactor, NDA-389): lists announce politely.
export function EmptyState({
  message,
  className,
}: {
  message: string;
  className?: string;
}) {
  return (
    <p role="status" className={cn("text-sm text-muted-foreground", className)}>
      {message}
    </p>
  );
}
