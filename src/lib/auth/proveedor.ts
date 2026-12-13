import "server-only";
import { entornoServidor } from "@/config/entorno-servidor";
import type { UsuarioDev } from "@/lib/api/tipos";

/**
 * Credenciales de ingreso según el proveedor. `dev` es el selector de usuario ficticio del
 * backend local; `contrasena` queda para Supabase Auth (correo y contraseña reales).
 */
export type CredencialesIngreso =
  | { tipo: "dev"; usuario: UsuarioDev; clave?: string }
  | { tipo: "contrasena"; email: string; contrasena: string };

export type ResultadoIngreso = {
  token: string;
  expiraEn: string | null;
};

/**
 * Punto único de autenticación del frontend. El driver `dev` pide un token al backend local
 * (`AUTH_DRIVER=dev`). El driver `supabase` usará `@supabase/ssr` (no instalado en esta fase)
 * detrás de esta misma interfaz: la pantalla de ingreso y las actions no cambian.
 */
export interface ProveedorAuth {
  readonly nombre: "dev" | "supabase";
  iniciarSesion(credenciales: CredencialesIngreso): Promise<ResultadoIngreso>;
}

export async function obtenerProveedorAuth(): Promise<ProveedorAuth> {
  if (entornoServidor().proveedorAuth === "supabase") {
    const { crearProveedorSupabase } = await import("@/lib/auth/proveedor-supabase");
    return crearProveedorSupabase();
  }
  const { crearProveedorDev } = await import("@/lib/auth/proveedor-dev");
  return crearProveedorDev();
}
