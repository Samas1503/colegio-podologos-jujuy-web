/**
 * Rutas esperadas bajo /v1. Es un borrador para alinear con
 * gestion-profesionales-api. No es el contrato publicado de la API.
 */
export const rutasApi = {
  sesion: "/v1/auth/sesion",
  padron: "/v1/padron",
  verificacion: (matricula: string) => `/v1/verificacion/${encodeURIComponent(matricula)}`,
  profesionales: "/v1/profesionales",
  legajos: "/v1/legajos",
  documentacionPendiente: "/v1/documentacion/pendiente",
  disponibilidad: "/v1/disponibilidad",
  turnos: "/v1/turnos",
  cursos: "/v1/cursos",
  eventos: "/v1/eventos",
  historiasClinicas: "/v1/historias-clinicas",
  movimientos: "/v1/movimientos",
  cuotas: "/v1/cuotas",
} as const;
