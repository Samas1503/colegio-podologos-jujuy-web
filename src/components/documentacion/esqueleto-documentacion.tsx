import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/** Skeleton con la forma de los filtros, el contador y las filas de faltantes. */
export function EsqueletoDocumentacion() {
  return (
    <ZonaCargando etiqueta="Cargando la documentación…">
      <div className="flex flex-col gap-4 md:flex-row">
        <Skeleton className="h-12 flex-1 rounded-xl" />
        <Skeleton className="h-12 flex-1 rounded-xl" />
        <Skeleton className="h-12 flex-1 rounded-xl" />
        <Skeleton className="h-12 w-full rounded-xl md:w-28" />
      </div>
      <Skeleton className="h-5 w-72" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-28 w-full rounded-2xl md:h-14" />
      ))}
    </ZonaCargando>
  );
}
