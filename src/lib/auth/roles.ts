/**
 * Roles nombrados en la propuesta. El paciente no tiene cuenta: reserva con DNI.
 * Los permisos finos de comisión, finanzas y del propio matriculado siguen abiertos.
 */
export const ROLES = ["presidencia", "secretaria", "tesoreria", "comision", "matriculado"] as const;

export type Rol = (typeof ROLES)[number];

export const ROLES_PANEL = [
  "presidencia",
  "secretaria",
  "tesoreria",
  "comision",
] as const satisfies readonly Rol[];

export const ROLES_PROFESIONAL = ["matriculado"] as const satisfies readonly Rol[];

export const ETIQUETA_ROL: Record<Rol, string> = {
  presidencia: "presidencia",
  secretaria: "secretaría",
  tesoreria: "tesorería",
  comision: "comisión",
  matriculado: "profesional matriculado",
};
