import { Skeleton } from "@/shadcn/components/skeleton";
import CardSkeleton from "./CardSkeleton";

export default function SkeletonCards() {
  return (
    <div role="status" aria-label="Cargando productos...">
      <div aria-hidden="true" className="mb-2">
        <Skeleton className="h-8 w-44 md:h-9" />
        <Skeleton className="mt-4 ml-2 h-6 w-3/4 max-w-xl" />
      </div>
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 8 }).map((value, index) => (
          <CardSkeleton key={index} />
        ))}
      </div>
      <div className="mt-10 mb-5 flex justify-center" aria-hidden="true">
        <Skeleton className="h-10 w-48" />
      </div>
    </div>
  );
}
