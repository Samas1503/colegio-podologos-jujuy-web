import { CircleCheck, CircleDashed, CircleX } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EstadoHabilitacion } from "@/lib/api/tipos";
import { ETIQUETA_ESTADO_HABILITACION } from "@/lib/legajos/estado-habilitacion";

const ESTILO: Record<EstadoHabilitacion, string> = {
  habilitado: "border-exito/40 bg-exito-fondo text-exito",
  no_habilitado: "border-error/40 bg-error-fondo text-error",
  pendiente: "border-advertencia/40 bg-advertencia-fondo text-advertencia",
};

const ICONO = { habilitado: CircleCheck, no_habilitado: CircleX, pendiente: CircleDashed };

/** Estado con texto e ícono: nunca solo color. */
export function EstadoHabilitacionInsignia({
  estado,
  className,
}: {
  estado: EstadoHabilitacion;
  className?: string;
}) {
  const Icono = ICONO[estado];
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-base font-bold whitespace-nowrap",
        ESTILO[estado],
        className,
      )}
    >
      <Icono aria-hidden="true" className="size-4" />
      {ETIQUETA_ESTADO_HABILITACION[estado]}
    </span>
  );
}
