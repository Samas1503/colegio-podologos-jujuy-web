import { SITIO } from "@/config/sitio";

/**
 * Fuente única del aviso de verificación pública (RN-3.21): portada, `/verificar`,
 * `/verificar/[token]` y `/padron` comparten estos textos para que no diverjan.
 * El número de ley sale de `SITIO.ley` (configurable; 5784/18 confirmada en la reunión
 * del 2026-12-13) y se presenta con la plantilla exacta de la spec.
 */
export const INTRODUCCION_VERIFICACION =
  "La verificación es pública, gratuita y no exige registrarse.";

export const PASOS_VERIFICACION = [
  "Pida al profesional su credencial del Colegio.",
  "Escanee el código QR de la credencial con el teléfono o abra la dirección de verificación.",
  "Compruebe que la verificación confirme la habilitación y que el nombre y la matrícula coincidan con quien atiende.",
  "Si tiene dudas, busque la matrícula en el padrón público.",
] as const;

const numeroDeLey = SITIO.ley.replace(/^Ley\s+/i, "");

/** «El Colegio fue creado por la Ley N.º 5784/18 de la Provincia de Jujuy.» (plantilla RN-3.21). */
export const RENGLON_LEY = `El Colegio fue creado por la Ley N.º ${numeroDeLey} de la Provincia de Jujuy.`;

/** Recordatorio compacto debajo del resultado de `/verificar/[token]`. */
export const RECORDATORIO_RESULTADO =
  "Confirme que el nombre y la matrícula coincidan con quien atiende. Si tiene dudas, busque la matrícula en el padrón público.";

/** Aviso compacto bajo la introducción de `/padron`. */
export const AVISO_PADRON =
  "Antes de atenderse, verifique la credencial: escanee el QR, compruebe la habilitación y confirme que nombre y matrícula coincidan con quien atiende.";

/** Referencia al padrón cuando la persona no tiene la credencial a mano. */
export const REFERENCIA_PADRON =
  "Si no tiene la credencial a mano, busque la matrícula en el padrón público.";
