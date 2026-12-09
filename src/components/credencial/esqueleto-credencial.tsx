import { Skeleton } from "@/components/ui/skeleton";
import { ZonaCargando } from "@/components/estados/zona-cargando";

/**
 * Skeleton con la forma de la pieza de credencial (encabezado verde, matrícula grande y QR),
 * no un spinner solo. Misma proporción 85:55 que la pieza real.
 */
export function EsqueletoCredencial({
  etiqueta = "Cargando la credencial…",
}: {
  etiqueta?: string;
}) {
  return (
    <ZonaCargando etiqueta={etiqueta}>
      <div className="flex aspect-[85/55] w-full max-w-md flex-col overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex flex-col gap-1 border-b-4 border-oro bg-marca-oscura px-[4%] py-[2%]">
          <Skeleton className="h-3.5 w-3/4 bg-primary-foreground/30" />
          <Skeleton className="h-3 w-1/4 bg-primary-foreground/30" />
        </div>
        <div className="flex flex-1 items-center gap-[3%] px-[4%] py-[2%]">
          <div className="flex flex-1 flex-col gap-2">
            <Skeleton className="h-4 w-4/5" />
            <Skeleton className="h-7 w-1/2" />
            <Skeleton className="h-3 w-2/5" />
          </div>
          <Skeleton className="aspect-square w-1/4 shrink-0" />
        </div>
      </div>
    </ZonaCargando>
  );
}
