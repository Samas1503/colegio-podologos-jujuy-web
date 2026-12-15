/**
 * Textos de la actividad reciente del panel de inicio (RN-1.22): tipo de evento
 * en texto claro, sin actor, IP, dispositivo ni diff. La lista de tipos es la
 * lista blanca del backend; lo desconocido se muestra genérico sin inventar.
 */

const TEXTOS_EVENTO: Record<string, string> = {
  "legajo.crear": "Se creó un legajo",
  "documento.presentar": "Se presentó documentación",
  "documento.aprobar": "Se aprobó un documento",
  "documento.observar": "Se observó un documento",
  "documento.rechazar": "Se rechazó un documento",
  "credencial.emitir": "Se emitió una credencial",
  "credencial.revocar": "Se revocó una credencial",
  "formacion.validar": "Se validó una formación",
  "profesional.exportar": "Se exportaron legajos",
};

export const TEXTO_EVENTO_DESCONOCIDO = "Actividad del sistema";

export function textoEventoActividad(tipo: string): string {
  return TEXTOS_EVENTO[tipo] ?? TEXTO_EVENTO_DESCONOCIDO;
}
