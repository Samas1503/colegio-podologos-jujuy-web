import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/** Skeleton con la forma de las tarjetas, las pestañas de estado, el buscador y las filas. */
export function EsqueletoListaLegajos() {
  return (
    <ZonaCargando etiqueta="Cargando los legajos…">
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="h-36 rounded-2xl" />
        ))}
      </div>
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <Skeleton className="h-12 w-full rounded-full md:max-w-xl" />
        <Skeleton className="h-12 w-full rounded-lg md:w-96" />
      </div>
      <Skeleton className="h-5 w-56" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-24 w-full rounded-2xl md:h-16" />
      ))}
    </ZonaCargando>
  );
}
