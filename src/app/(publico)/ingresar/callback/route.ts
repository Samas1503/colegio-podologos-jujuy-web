import { NextResponse } from "next/server";
import { cookies } from "next/headers";
import { entornoPublico } from "@/config/entorno";
import { crearClienteSupabaseServidor } from "@/lib/auth/supabase";
import { guardarTokenSesion, borrarTokenSesion } from "@/lib/auth/cookie";
import { rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";

/**
 * Retorno de OAuth (ADR 0007): intercambia el código en el servidor, guarda el token
 * de acceso del proveedor en la cookie de sesión propia (el backend lo verifica) y
 * vuelve a `/ingresar`, donde el estado de `/v1/auth/me` decide la zona. El parámetro
 * `volver` solo se usa si es una ruta interna segura.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const codigo = url.searchParams.get("code");
  const destinoBase = entornoPublico().urlApp;

  if (!codigo) {
    return NextResponse.redirect(new URL("/ingresar?error=google", destinoBase));
  }

  const supabase = await crearClienteSupabaseServidor();
  const { data, error } = await supabase.auth.exchangeCodeForSession(codigo);

  if (error || !data.session?.access_token) {
    await borrarTokenSesion().catch(() => undefined);
    return NextResponse.redirect(new URL("/ingresar?error=google", destinoBase));
  }

  await guardarTokenSesion(
    data.session.access_token,
    data.session.expires_at ? new Date(data.session.expires_at * 1000).toISOString() : null,
  );

  const almacen = await cookies();
  const volverSeguro = rutaDeVueltaSegura(almacen.get("cp_volver")?.value ?? "", "");
  const destino = volverSeguro
    ? `/ingresar?volver=${encodeURIComponent(volverSeguro)}`
    : "/ingresar";

  // El retorno de OAuth muestra «Terminando el ingreso…» en role="status" mientras el
  // navegador completa la navegación: la redirección es del documento, no silenciosa.
  const html = `<!doctype html><html lang="es"><head><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=${destino}"><title>Terminando el ingreso…</title></head><body><p role="status">Terminando el ingreso…</p><script>location.replace(${JSON.stringify(destino)});</script></body></html>`;
  const respuesta = new NextResponse(html, {
    headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" },
  });
  respuesta.cookies.delete("cp_volver");
  return respuesta;
}
