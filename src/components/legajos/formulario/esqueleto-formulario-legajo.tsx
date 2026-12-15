import { Skeleton } from "@/components/ui/skeleton";

/** Skeleton con la forma del formulario de legajo: campos principales, fieldset y botón. */
export function EsqueletoFormularioLegajo() {
  return (
    <div className="flex flex-col gap-6" aria-hidden="true">
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-40" />
        <Skeleton className="h-12 w-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-28" />
        <Skeleton className="h-5 w-72" />
        <Skeleton className="h-12 w-full" />
      </div>
      <div className="flex flex-col gap-2">
        <Skeleton className="h-6 w-56" />
        <Skeleton className="h-12 w-full" />
      </div>
      <Skeleton className="h-64 w-full rounded-2xl" />
      <Skeleton className="h-12 w-40" />
    </div>
  );
}
