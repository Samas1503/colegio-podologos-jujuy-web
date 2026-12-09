import { CircleCheck, CircleDashed, CircleX } from "lucide-react";
import type { EstadoRegistro } from "@/lib/api/tipos";
import { cn } from "@/lib/utils";

export const ETIQUETA_ESTADO_REGISTRO: Record<EstadoRegistro, string> = {
  pendiente: "Pendiente de validar",
  validado: "Validado",
  rechazado: "Rechazado",
};

const ESTILO: Record<EstadoRegistro, string> = {
  pendiente: "border-advertencia/40 bg-advertencia-fondo text-advertencia",
  validado: "border-exito/40 bg-exito-fondo text-exito",
  rechazado: "border-error/40 bg-error-fondo text-error",
};

const ICONO = {
  pendiente: CircleDashed,
  validado: CircleCheck,
  rechazado: CircleX,
} as const;

/** Estado del registro con texto e ícono: nunca solo color. */
export function EstadoRegistroInsignia({
  estado,
  className,
}: {
  estado: EstadoRegistro;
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
      {ETIQUETA_ESTADO_REGISTRO[estado]}
    </span>
  );
}
