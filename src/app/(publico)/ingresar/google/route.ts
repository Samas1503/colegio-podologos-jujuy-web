import { NextResponse } from "next/server";
import { entornoPublico } from "@/config/entorno";
import { crearClienteSupabaseServidor, supabaseConfigurado } from "@/lib/auth/supabase";

/**
 * Inicio del ingreso con Google (ADR 0007): pide al proveedor la URL de OAuth con el
 * callback del servidor y redirige. El verificador PKCE queda en una cookie httpOnly.
 * `volver` no viaja a Google: se guarda en una cookie propia de corto alcance y el
 * callback la valida como ruta interna antes de usarla (RN-0.19, redirecciones cerradas).
 */
export async function GET(request: Request) {
  if (!supabaseConfigurado()) {
    return NextResponse.redirect(new URL("/ingresar", entornoPublico().urlApp));
  }

  const entrada = new URL(request.url);
  const volver = entrada.searchParams.get("volver") ?? "";

  const supabase = await crearClienteSupabaseServidor();
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: {
      redirectTo: `${entornoPublico().urlApp}/ingresar/callback`,
      queryParams: { prompt: "select_account" },
    },
  });

  if (error || !data.url) {
    return NextResponse.redirect(new URL("/ingresar?error=google", entornoPublico().urlApp));
  }

  const respuesta = NextResponse.redirect(data.url);
  if (volver) {
    respuesta.cookies.set("cp_volver", volver, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/ingresar",
      maxAge: 10 * 60,
    });
  }
  return respuesta;
}
