import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/** Skeleton con la forma del legajo propio: cabecera de perfil y grilla de contenido + aside. */
export function EsqueletoLegajoPropio() {
  return (
    <ZonaCargando etiqueta="Cargando su legajo…">
      <div className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 sm:flex-row sm:gap-6 sm:p-6">
        <Skeleton className="size-16 shrink-0 rounded-full sm:size-32" />
        <div className="flex flex-1 flex-col gap-3">
          <Skeleton className="h-9 w-56 max-w-full" />
          <div className="flex gap-2">
            <Skeleton className="h-8 w-32 rounded-full" />
            <Skeleton className="h-8 w-24 rounded-full" />
          </div>
          <Skeleton className="h-5 w-64 max-w-full" />
          <Skeleton className="h-5 w-48" />
        </div>
      </div>
      <div className="grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div className="flex flex-col gap-6">
          <div className="flex flex-col gap-3">
            <Skeleton className="h-7 w-52" />
            {[0, 1].map((i) => (
              <Skeleton key={i} className="h-20 w-full rounded-xl" />
            ))}
          </div>
        </div>
        <div className="flex flex-col gap-6">
          <Skeleton className="h-44 w-full rounded-2xl" />
          <Skeleton className="h-56 w-full rounded-2xl" />
        </div>
      </div>
    </ZonaCargando>
  );
}
