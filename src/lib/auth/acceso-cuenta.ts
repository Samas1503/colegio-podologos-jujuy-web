import "server-only";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi } from "@/lib/api/errores";
import type { Sesion } from "@/lib/api/tipos";
import { leerTokenSesion } from "@/lib/auth/cookie";
import { esRol } from "@/lib/auth/roles";
import { normalizarPermisosApi } from "@/lib/auth/permisos";

/**
 * Estado de acceso de la cuenta después del ingreso con Google (RN-0.18). La decisión
 * sale solo de `/v1/auth/me`: 403 uniforme es «sin acceso» (no se distingue «sin
 * precarga» de «conflicto bloqueado», porque el backend no lo revela y la interfaz
 * tampoco); 200 con membresía pendiente es «en revisión»; 200 validada habilita la zona.
 */
export type AccesoCuenta =
  | { estado: "sin-sesion" }
  | { estado: "sin-acceso" }
  | { estado: "en-revision" }
  | { estado: "validada"; sesion: Sesion }
  | { estado: "error" };

export async function evaluarAccesoCuenta(): Promise<AccesoCuenta> {
  if (!(await leerTokenSesion())) return { estado: "sin-sesion" };
  try {
    const cruda = await apiServidor().getMe();
    const sesion: Sesion = {
      ...cruda,
      roles: (cruda.roles as unknown[]).filter(esRol),
      permisos: normalizarPermisosApi(cruda.permisos),
    };
    // El runtime todavía no publica `membresia`: sin el campo se considera validada
    // y el aviso de revisión se activa solo cuando el backend lo entregue (RN-0.18).
    const estadoValidacion = (cruda as { membresia?: { estadoValidacion?: string } }).membresia
      ?.estadoValidacion;
    if (estadoValidacion === "pendiente") return { estado: "en-revision" };
    return { estado: "validada", sesion };
  } catch (error) {
    if (esErrorApi(error) && error.estado === 401) return { estado: "sin-sesion" };
    if (esErrorApi(error) && error.estado === 403) return { estado: "sin-acceso" };
    return { estado: "error" };
  }
}
