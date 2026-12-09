/**
 * Códigos de rol del backend (`membresias.rol`). El paciente no tiene cuenta: reserva con DNI.
 * «Matriculado» es solo palabra de interfaz: el código es `profesional`.
 * Los permisos finos de comisión, finanzas y del propio profesional siguen abiertos.
 */
export const ROLES = ["presidencia", "secretaria", "tesoreria", "comision", "profesional"] as const;

export type Rol = (typeof ROLES)[number];

export const ROLES_PANEL = [
  "presidencia",
  "secretaria",
  "tesoreria",
  "comision",
] as const satisfies readonly Rol[];

export const ROLES_PROFESIONAL = ["profesional"] as const satisfies readonly Rol[];

/** Leen legajos según la spec del backend (etapa 1). `comision` queda abierto. */
export const ROLES_LECTURA_LEGAJOS = [
  "presidencia",
  "secretaria",
  "tesoreria",
] as const satisfies readonly Rol[];

/** Crean y editan legajos, cambian la habilitación y emiten o revocan credenciales. */
export const ROLES_GESTION_LEGAJOS = [
  "presidencia",
  "secretaria",
] as const satisfies readonly Rol[];

export const ETIQUETA_ROL: Record<Rol, string> = {
  presidencia: "presidencia",
  secretaria: "secretaría",
  tesoreria: "tesorería",
  comision: "comisión",
  profesional: "profesional matriculado",
};

export function esRol(valor: unknown): valor is Rol {
  return typeof valor === "string" && (ROLES as readonly string[]).includes(valor);
}

export function tieneAlgunRol(roles: readonly Rol[], permitidos: readonly Rol[]) {
  return roles.some((rol) => permitidos.includes(rol));
}
