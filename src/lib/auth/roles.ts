/**
 * Códigos de rol del backend (`membresias.rol`). Lista final del 2026-12-09: el rol `comision`
 * se eliminó por decisión del responsable. El público entra sin sesión.
 * «Matriculado» es solo palabra de interfaz: el código es `profesional`.
 * `paciente` no usa el portal en estas etapas; `administrador_plataforma` no tiene zona propia.
 */
export const ROLES = [
  "presidencia",
  "secretaria",
  "tesoreria",
  "administrador_institucion",
  "profesional",
  "paciente",
  "administrador_plataforma",
] as const;

export type Rol = (typeof ROLES)[number];

export const ROLES_PANEL = [
  "presidencia",
  "secretaria",
  "tesoreria",
  "administrador_institucion",
] as const satisfies readonly Rol[];

export const ROLES_PROFESIONAL = ["profesional"] as const satisfies readonly Rol[];

/** Leen legajos según la spec del backend (etapa 1). */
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
  administrador_institucion: "administración de la institución",
  profesional: "profesional matriculado",
  paciente: "paciente",
  administrador_plataforma: "administración de la plataforma",
};

export function esRol(valor: unknown): valor is Rol {
  return typeof valor === "string" && (ROLES as readonly string[]).includes(valor);
}

export function tieneAlgunRol(roles: readonly Rol[], permitidos: readonly Rol[]) {
  return roles.some((rol) => permitidos.includes(rol));
}
