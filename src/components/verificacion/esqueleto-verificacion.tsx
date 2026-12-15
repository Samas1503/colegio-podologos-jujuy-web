import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/** Skeleton con la forma de la pieza de credencial y el sello, no un spinner solo. */
export function EsqueletoVerificacion() {
  return (
    <ZonaCargando etiqueta="Verificando la credencial…">
      <div className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card">
        <div className="flex flex-col gap-2 bg-marca-oscura px-5 pt-4 pb-3">
          <Skeleton className="h-4 w-24 bg-primary-foreground/30" />
          <Skeleton className="h-6 w-56 bg-primary-foreground/30" />
        </div>
        <div className="h-1 bg-oro" />
        <div className="flex flex-col gap-4 px-5 py-5">
          <Skeleton className="h-8 w-44" />
          <Skeleton className="h-5 w-32" />
          <Skeleton className="h-7 w-52" />
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-9 w-32" />
          <Skeleton className="h-5 w-40" />
        </div>
      </div>
    </ZonaCargando>
  );
}
