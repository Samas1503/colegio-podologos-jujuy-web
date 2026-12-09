import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/** Skeleton con la forma del buscador, el filtro de estado y las filas de la lista. */
export function EsqueletoListaLegajos() {
  return (
    <ZonaCargando etiqueta="Cargando los legajos…">
      <div className="flex flex-col gap-4 md:flex-row">
        <Skeleton className="h-12 flex-1 rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg md:w-56" />
        <Skeleton className="h-12 w-full rounded-lg md:w-28" />
      </div>
      <Skeleton className="h-5 w-56" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-24 w-full rounded-xl md:h-14" />
      ))}
    </ZonaCargando>
  );
}
