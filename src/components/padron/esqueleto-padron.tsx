import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/** Skeleton con la forma del buscador, el contador de resultados y las filas del padrón. */
export function EsqueletoPadron() {
  return (
    <ZonaCargando etiqueta="Cargando el padrón…">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 md:flex-row md:items-end">
        <Skeleton className="h-12 flex-1 rounded-lg" />
        <Skeleton className="h-12 w-full rounded-lg md:w-64" />
        <Skeleton className="h-12 w-full rounded-lg md:w-28" />
      </div>
      <Skeleton className="h-5 w-64" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <Skeleton key={i} className="h-24 w-full rounded-2xl md:h-14" />
      ))}
    </ZonaCargando>
  );
}
