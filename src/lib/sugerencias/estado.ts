import type { EstadoSugerencia } from "@/lib/api/tipos";

/** Texto visible de los estados (anexo RN-3Q.U5: nunca solo color). */
export const ETIQUETA_ESTADO_SUGERENCIA: Record<EstadoSugerencia, string> = {
  nueva: "Nueva",
  en_revision: "En revisión",
  respondida: "Respondida",
  cerrada: "Cerrada",
};

export const ETIQUETA_TIPO_SUGERENCIA = {
  queja: "Queja",
  sugerencia: "Sugerencia",
} as const;

/** Transiciones visibles exactas de la máquina del backend (RN-3Q.4). */
export function transicionesSugerencia(estado: EstadoSugerencia) {
  if (estado === "nueva") return { puedeRevisar: true, puedeResponder: false, puedeCerrar: true };
  if (estado === "en_revision")
    return { puedeRevisar: false, puedeResponder: true, puedeCerrar: true };
  if (estado === "respondida")
    return { puedeRevisar: false, puedeResponder: false, puedeCerrar: true };
  return { puedeRevisar: false, puedeResponder: false, puedeCerrar: false };
}

export const LARGO_MINIMO_TEXTO = 10;
export const LARGO_MAXIMO_TEXTO = 5000;
