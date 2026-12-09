import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";

export function CargandoZona() {
  return (
    <ZonaCargando etiqueta="Verificando su sesión…">
      <Skeleton className="h-16 w-full rounded-xl" />
      <Skeleton className="h-10 w-2/3" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </ZonaCargando>
  );
}
