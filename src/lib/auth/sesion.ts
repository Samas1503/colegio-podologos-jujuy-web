import "server-only";
import { cache } from "react";
import { redirect } from "next/navigation";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi } from "@/lib/api/errores";
import type { Sesion } from "@/lib/api/tipos";
import { leerTokenSesion } from "@/lib/auth/cookie";
import { esRol, tieneAlgunRol, type Rol } from "@/lib/auth/roles";
import { normalizarPermisosApi, tienePermiso, type Permiso } from "@/lib/auth/permisos";

/**
 * Sesión actual según `GET /v1/auth/me`, una sola vez por request.
 * Devuelve null si no hay cookie o el backend responde 401. Otros errores se propagan.
 * Los roles salen de la API, nunca del token ni de `user_metadata`.
 */
export const obtenerSesion = cache(async (): Promise<Sesion | null> => {
  if (!(await leerTokenSesion())) return null;
  try {
    const sesion = await apiServidor().getMe();
    return {
      ...sesion,
      roles: (sesion.roles as unknown[]).filter(esRol),
      permisos: normalizarPermisosApi(sesion.permisos),
    };
  } catch (error) {
    if (esErrorApi(error) && error.estado === 401) return null;
    throw error;
  }
});

export type Acceso =
  | { estado: "permitido"; sesion: Sesion }
  | { estado: "sin-permiso"; sesion: Sesion };

/**
 * Guardia de servidor para layouts, páginas y Server Actions.
 * Sin sesión redirige a `/ingresar` (con `volver` si se indica). Con sesión y sin rol devuelve
 * `sin-permiso`: la pantalla muestra el estado correspondiente. El backend vuelve a decidir.
 */
export async function requerirRoles(permitidos: readonly Rol[], volver?: string): Promise<Acceso> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect(volver ? `/ingresar?volver=${encodeURIComponent(volver)}` : "/ingresar");
  }
  return tieneAlgunRol(sesion.roles, permitidos)
    ? { estado: "permitido", sesion }
    : { estado: "sin-permiso", sesion };
}

/**
 * Guardia por permiso (preferida para páginas y actions nuevas). Mismo contrato que
 * `requerirRoles`: sin sesión redirige al ingreso; sin el permiso devuelve `sin-permiso`.
 */
export async function requerirPermiso(permiso: Permiso, volver?: string): Promise<Acceso> {
  const sesion = await obtenerSesion();
  if (!sesion) {
    redirect(volver ? `/ingresar?volver=${encodeURIComponent(volver)}` : "/ingresar");
  }
  return tienePermiso(sesion, permiso)
    ? { estado: "permitido", sesion }
    : { estado: "sin-permiso", sesion };
}
