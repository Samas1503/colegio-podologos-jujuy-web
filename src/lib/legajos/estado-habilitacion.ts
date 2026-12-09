import { ESTADOS_HABILITACION, type EstadoHabilitacion } from "@/lib/api/tipos";

/** Textos visibles del estado. El estado nunca se comunica solo con color. */
export const ETIQUETA_ESTADO_HABILITACION: Record<EstadoHabilitacion, string> = {
  habilitado: "Habilitado",
  no_habilitado: "No habilitado",
  pendiente: "Pendiente de revisión",
};

export function esEstadoHabilitacion(valor: unknown): valor is EstadoHabilitacion {
  return typeof valor === "string" && (ESTADOS_HABILITACION as readonly string[]).includes(valor);
}
