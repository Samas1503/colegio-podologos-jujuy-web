import "server-only";
import type { ProveedorAuth } from "@/lib/auth/proveedor";

/**
 * Punto de extensión para Supabase Auth (correo y contraseña reales).
 * TODO(etapa-1): implementar con @supabase/ssr y cookies httpOnly.
 */
export function crearProveedorSupabase(): ProveedorAuth {
  return {
    nombre: "supabase",
    async iniciarSesion() {
      throw new Error("Supabase Auth todavía no está configurado");
    },
  };
}
