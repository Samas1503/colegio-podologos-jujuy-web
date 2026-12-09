import { EsqueletoCredencial } from "@/components/credencial/esqueleto-credencial";
import { Skeleton } from "@/components/ui/skeleton";

/** Skeleton con la forma de la pieza, el QR y los botones de acción; no un spinner solo. */
export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3">
        <Skeleton className="h-5 w-72" />
        <Skeleton className="h-9 w-80" />
      </div>
      <EsqueletoCredencial />
      <div className="flex gap-3">
        <Skeleton className="h-12 w-52" />
        <Skeleton className="h-12 w-56" />
      </div>
    </div>
  );
}
