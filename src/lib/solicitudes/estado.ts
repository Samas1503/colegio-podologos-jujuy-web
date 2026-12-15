import type { EstadoSolicitudMatriculacion } from "@/lib/api/tipos";

/** Texto textual exacto de los estados internos (RN-3.15). */
export const ETIQUETA_ESTADO_SOLICITUD: Record<EstadoSolicitudMatriculacion, string> = {
  nueva: "Nueva",
  observada: "Observada",
  aprobada: "Aprobada",
  rechazada: "Rechazada",
};

/** Transiciones visibles exactas del backend: desde nueva todo; desde observada solo aprobar o rechazar. */
export function transicionesVisibles(estado: EstadoSolicitudMatriculacion) {
  if (estado === "nueva") return { puedeAprobar: true, puedeObservar: true, puedeRechazar: true };
  if (estado === "observada")
    return { puedeAprobar: true, puedeObservar: false, puedeRechazar: true };
  return { puedeAprobar: false, puedeObservar: false, puedeRechazar: false };
}

/** Las pestañas del filtro, en el orden de la spec. */
export const FILTROS_ESTADO_SOLICITUD = [
  { valor: undefined, etiqueta: "Todas" },
  { valor: "nueva" as const, etiqueta: "Nuevas" },
  { valor: "observada" as const, etiqueta: "Observadas" },
  { valor: "aprobada" as const, etiqueta: "Aprobadas" },
  { valor: "rechazada" as const, etiqueta: "Rechazadas" },
];
