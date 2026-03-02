import { Skeleton } from "@/components/ui/skeleton";

type SectionSkeletonProps = {
  count?: number;
};

export function SectionSkeleton({ count = 8 }: SectionSkeletonProps) {
  return (
    <div className="grid grid-cols-2 gap-4 md:grid-cols-4 xl:grid-cols-6">
      {Array.from({ length: count }).map((_, index) => (
        <div
          key={index}
          className="overflow-hidden rounded-2xl border border-border/70 bg-card p-3"
        >
          <Skeleton className="aspect-[4/5] w-full rounded-xl" />
          <Skeleton className="mt-3 h-4 w-3/4" />
          <Skeleton className="mt-2 h-4 w-1/2" />
          <Skeleton className="mt-2 h-8 w-full rounded-lg" />
        </div>
      ))}
    </div>
  );
}
