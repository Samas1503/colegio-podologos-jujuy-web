import { Skeleton } from "@/components/ui/skeleton";

/** Skeleton con la forma del listado de contenidos del panel (no un spinner solo). */
export function EsqueletoListaContenidos() {
  return (
    <div className="flex flex-col gap-4" aria-hidden="true">
      <div className="flex flex-wrap gap-3">
        <Skeleton className="h-12 w-40" />
        <Skeleton className="h-12 w-40" />
      </div>
      {[0, 1, 2].map((n) => (
        <div key={n} className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
          <Skeleton className="h-7 w-2/3" />
          <Skeleton className="h-5 w-1/3" />
          <div className="flex gap-3">
            <Skeleton className="h-12 w-28" />
            <Skeleton className="h-12 w-28" />
          </div>
        </div>
      ))}
      <span className="sr-only">Cargando contenidos…</span>
    </div>
  );
}

/** Skeleton con la forma del formulario de edición. */
export function EsqueletoFormularioContenido() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-12 w-full" />
      <Skeleton className="h-48 w-full" />
      <div className="flex gap-3">
        <Skeleton className="h-12 w-40" />
        <Skeleton className="h-12 w-40" />
      </div>
      <span className="sr-only">Cargando el formulario…</span>
    </div>
  );
}
