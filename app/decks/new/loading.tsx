import { Skeleton } from "@/components/ui/skeleton";

export default function NewDeckLoading() {
  return (
    <div className="mx-auto w-full max-w-6xl px-4 py-8">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div>
          <Skeleton className="mb-4 h-10 w-full" />
          <div className="space-y-2">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        </div>
        <Skeleton className="h-96 w-full rounded-lg lg:h-[28rem]" />
      </div>
    </div>
  );
}
