import { CircleCheck, CircleX, Clock, TriangleAlert } from "lucide-react";
import type { EstadoDocumento, SituacionDocumento } from "@/lib/api/tipos";
import {
  TEXTOS_ESTADO_DOCUMENTO,
  TEXTOS_SITUACION_DOCUMENTO,
} from "@/lib/documentacion/circuito";

const ESTILOS: Record<EstadoDocumento, string> = {
  presentado: "text-primary",
  aprobado: "text-exito",
  observado: "text-advertencia",
  rechazado: "text-error",
};

const ICONOS: Record<EstadoDocumento, typeof CircleCheck> = {
  presentado: Clock,
  aprobado: CircleCheck,
  observado: TriangleAlert,
  rechazado: CircleX,
};

/**
 * Estado del documento siempre con ícono y texto, nunca solo color (RN-1.15).
 * El amarillo de «Observado» usa el token de alerta verificado sobre fondo claro.
 */
export function InsigniaEstadoDocumento({
  estado,
  className = "",
}: {
  estado: EstadoDocumento;
  className?: string;
}) {
  const Icono = ICONOS[estado];
  return (
    <span className={`inline-flex items-center gap-1.5 font-bold ${ESTILOS[estado]} ${className}`}>
      <Icono aria-hidden="true" className="size-5 shrink-0" />
      {TEXTOS_ESTADO_DOCUMENTO[estado]}
    </span>
  );
}

const ESTILOS_SITUACION: Record<SituacionDocumento | "aprobado", string> = {
  aprobado: "text-exito",
  en_revision: "text-primary",
  observado: "text-advertencia",
  rechazado: "text-error",
  sin_presentar: "text-muted-foreground",
};

const ICONOS_SITUACION: Record<SituacionDocumento | "aprobado", typeof CircleCheck> = {
  aprobado: CircleCheck,
  en_revision: Clock,
  observado: TriangleAlert,
  rechazado: CircleX,
  sin_presentar: CircleX,
};

/** Situación derivada de un tipo requerido, con «Aprobado» como caso cubierto. */
export function InsigniaSituacionDocumento({
  situacion,
  className = "",
}: {
  situacion: SituacionDocumento | "aprobado";
  className?: string;
}) {
  const Icono = ICONOS_SITUACION[situacion];
  const texto = situacion === "aprobado" ? "Aprobado" : TEXTOS_SITUACION_DOCUMENTO[situacion];
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold ${ESTILOS_SITUACION[situacion]} ${className}`}
    >
      <Icono aria-hidden="true" className="size-5 shrink-0" />
      {texto}
    </span>
  );
}
