import { EsqueletoCredencial } from "@/components/credencial/esqueleto-credencial";
import { Skeleton } from "@/components/ui/skeleton";

/** Skeleton con la forma de la pieza propia, la matrícula y el QR; no un spinner solo. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <Skeleton className="h-9 w-56" />
      <EsqueletoCredencial etiqueta="Cargando su credencial…" />
      <Skeleton className="h-12 w-52" />
    </div>
  );
}
