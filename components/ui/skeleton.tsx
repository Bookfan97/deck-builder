import { cn } from "cn";

// Shared pulse block for route loading states (prefactor, NDA-389).
// Decoration only, hidden from assistive tech; routes pair it with real
// status text where one exists.
export function Skeleton({ className }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={cn("animate-pulse rounded-md bg-muted motion-reduce:animate-none", className)}
    />
  );
}
