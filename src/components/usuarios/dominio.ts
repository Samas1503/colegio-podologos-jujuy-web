import { ESTADOS_REGISTRO, type EstadoRegistro } from "@/lib/api/tipos";
import type { Rol } from "@/lib/auth/roles";

/** Roles que la administración de la institución puede dar o retirar: nunca roles de plataforma. */
export const ROLES_ASIGNABLES = [
  "presidencia",
  "secretaria",
  "tesoreria",
  "profesional",
] as const satisfies readonly Rol[];

export type RolAsignable = (typeof ROLES_ASIGNABLES)[number];

export function esRolAsignable(valor: unknown): valor is RolAsignable {
  return typeof valor === "string" && (ROLES_ASIGNABLES as readonly string[]).includes(valor);
}

/** Lee la pestaña de la URL; cualquier valor desconocido vuelve a la vista conservadora. */
export function leerEstadoRegistro(valor: unknown): EstadoRegistro {
  const crudo = Array.isArray(valor) ? valor[0] : valor;
  return (ESTADOS_REGISTRO as readonly string[]).includes(String(crudo))
    ? (crudo as EstadoRegistro)
    : "pendiente";
}

export function hrefUsuarios(estado: EstadoRegistro) {
  return estado === "pendiente" ? "/panel/usuarios" : `/panel/usuarios?estadoRegistro=${estado}`;
}

/** Roles asignables que la cuenta todavía no tiene. */
export function rolesDisponiblesParaAsignar(roles: readonly Rol[]) {
  return ROLES_ASIGNABLES.filter((rol) => !roles.includes(rol));
}

/** Solo se retiran roles dentro del alcance de la institución. */
export function rolesRetirables(roles: readonly Rol[]) {
  return roles.filter(esRolAsignable);
}
