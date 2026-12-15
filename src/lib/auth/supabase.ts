import "server-only";
import { cookies } from "next/headers";
import { createServerClient, type CookieOptions } from "@supabase/ssr";

/**
 * Cliente de Supabase Auth del lado del servidor (ADR 0007: ingreso con Google).
 * Las cookies del flujo PKCE viven en cookies httpOnly del servidor de Next; el
 * navegador nunca ve tokens. Si el entorno no está configurado, `supabaseConfigurado`
 * es falso y la pantalla de ingreso no ofrece el botón.
 */
export function supabaseConfigurado(): boolean {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL.length > 0 &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY &&
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY.length > 0,
  );
}

export async function crearClienteSupabaseServidor() {
  const almacen = await cookies();
  return createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
    {
      cookies: {
        get(nombre: string) {
          return almacen.get(nombre)?.value;
        },
        set(nombre: string, valor: string, opciones: CookieOptions) {
          try {
            almacen.set(nombre, valor, opciones);
          } catch {
            // Fuera de un route handler o action no se puede escribir: el intercambio
            // del código vive en `/ingresar/callback`, que sí puede.
          }
        },
        remove(nombre: string, opciones: CookieOptions) {
          try {
            almacen.delete({ name: nombre, ...opciones });
          } catch {
            // Igual que `set`: solo los route handlers y actions escriben cookies.
          }
        },
      },
    },
  );
}
