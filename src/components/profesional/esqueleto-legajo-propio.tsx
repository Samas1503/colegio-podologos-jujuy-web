import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/** Skeleton con la forma de los datos principales del legajo y la documentación propia. */
export function EsqueletoLegajoPropio() {
  return (
    <ZonaCargando etiqueta="Cargando su legajo…">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
          <Skeleton className="h-7 w-56" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-5 w-40" />
          <Skeleton className="h-7 w-36 rounded-full" />
        </div>
        <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
          <Skeleton className="h-6 w-52" />
          <Skeleton className="h-5 w-64" />
          <Skeleton className="h-5 w-48" />
        </div>
      </div>
    </ZonaCargando>
  );
}
