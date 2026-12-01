import { Skeleton } from "@/shadcn/components/skeleton";

// Dos filas de placas con el tamaño de las horas (`Badge` con «13:30»)
// mientras se cargan; sin pulso con movimiento reducido.
export default function HourSkeleton() {
  return (
    <div role="status" aria-busy="true">
      <span className="sr-only">Cargando horas disponibles…</span>
      <div
        aria-hidden="true"
        className="mt-3 grid grid-cols-5 place-items-center gap-3"
      >
        {Array.from({ length: 10 }).map((_, index) => (
          <Skeleton
            key={index}
            className="h-5 w-12 rounded-4xl motion-reduce:animate-none"
          />
        ))}
      </div>
    </div>
  );
}
