"use server";

import { redirect } from "next/navigation";
import { borrarTokenSesion } from "@/lib/auth/cookie";

/**
 * Borra la cookie y vuelve al ingreso. El token del driver dev vence solo en el backend.
 * Con el proveedor externo la sesión de Supabase también se cierra, así «ingresar con
 * otra cuenta» muestra el selector de Google en vez de reingresar automático.
 */
export async function cerrarSesion() {
  try {
    const { crearClienteSupabaseServidor, supabaseConfigurado } = await import(
      "@/lib/auth/supabase"
    );
    if (supabaseConfigurado()) {
      const supabase = await crearClienteSupabaseServidor();
      await supabase.auth.signOut();
    }
  } catch {
    // Si el proveedor no está configurado o falla, la cookie propia se borra igual.
  }
  await borrarTokenSesion();
  redirect("/ingresar?salida=1");
}
