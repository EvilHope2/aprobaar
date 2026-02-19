import { Skeleton } from "@/components/ui/skeleton";

export function CoursesSkeletonGrid() {
  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, idx) => (
        <div key={idx} className="space-y-3 rounded-xl border p-4">
          <Skeleton className="h-28 w-full rounded-md" />
          <Skeleton className="h-4 w-2/3" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-24" />
        </div>
      ))}
    </div>
  );
}


