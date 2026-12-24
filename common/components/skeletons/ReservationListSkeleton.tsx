import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/shadcn/components/card";
import { Skeleton } from "@/shadcn/components/skeleton";

export default function ReservationListSkeleton() {
  return (
    <div
      role="status"
      aria-label="Cargando reservas..."
      className="flex flex-col gap-6"
    >
      <div className="flex flex-col gap-2" aria-hidden="true">
        <div className="flex h-[50px] w-full items-center rounded-2xl border border-white/10 bg-zinc-950/55 p-1">
          <div className="flex flex-1 items-center justify-center border-r border-white/10 py-2.5">
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="flex flex-1 items-center justify-center py-2.5">
            <Skeleton className="h-4 w-20" />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 3 }).map((_, index) => (
            <Card
              key={index}
              className="mt-2 h-full rounded-2xl border border-white/10 bg-zinc-950/80 shadow-2xl ring-1 ring-white/5 ring-inset"
            >
              <CardHeader>
                <div className="flex items-center gap-2">
                  <Skeleton className="h-4 w-28" />
                  <Skeleton className="h-4 w-12" />
                </div>
                <div className="mt-2 flex items-center gap-3">
                  <Skeleton className="size-12 shrink-0 rounded-full" />
                  <Skeleton className="h-5 w-36" />
                </div>
              </CardHeader>
              <CardContent className="flex-1">
                <div className="mb-4 flex items-center gap-2">
                  <Skeleton className="h-[22px] w-16 rounded-full" />
                  <Skeleton className="h-4 w-8" />
                </div>
                <Skeleton className="h-4 w-4/5" />
              </CardContent>
              <CardFooter>
                <Skeleton className="h-5 w-28" />
              </CardFooter>
            </Card>
          ))}
        </div>
      </div>
    </div>
  );
}
