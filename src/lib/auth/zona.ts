import type { Sesion } from "@/lib/api/tipos";
import { tieneAlgunRol, ROLES_PROFESIONAL } from "@/lib/auth/roles";

/** Zona inicial según los roles de la sesión: profesional a su espacio, el resto al panel. */
export function zonaPorDefecto(sesion: Sesion | null): "/profesional" | "/panel" {
  return sesion && tieneAlgunRol(sesion.roles, ROLES_PROFESIONAL) ? "/profesional" : "/panel";
}
