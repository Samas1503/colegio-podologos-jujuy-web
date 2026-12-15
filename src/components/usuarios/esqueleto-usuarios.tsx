import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";

/** Skeleton con la forma de pestañas, tarjetas en mobile y tabla desde md. */
export function EsqueletoUsuarios() {
  return (
    <ZonaCargando etiqueta="Cargando usuarios…">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Skeleton className="h-12 w-full rounded-full sm:w-32" />
        <Skeleton className="h-12 w-full rounded-full sm:w-32" />
        <Skeleton className="h-12 w-full rounded-full sm:w-32" />
      </div>
      <div className="flex flex-col gap-3 md:hidden">
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-56 rounded-2xl" />
        ))}
      </div>
      <div className="hidden flex-col gap-2 md:flex">
        <Skeleton className="h-12 rounded-2xl" />
        {[1, 2, 3].map((n) => (
          <Skeleton key={n} className="h-20 rounded-2xl" />
        ))}
      </div>
    </ZonaCargando>
  );
}
