/**
 * Variables públicas. Nunca leer acá una clave de servicio ni un secreto.
 * Los vacíos de desarrollo tienen un valor local para que el build no dependa de un .env.
 */
function leer(nombre: string, valorPorDefecto: string) {
  const valor = process.env[nombre];
  return valor && valor.length > 0 ? valor : valorPorDefecto;
}

export function entornoPublico() {
  return {
    urlApi: leer("NEXT_PUBLIC_API_BASE_URL", "http://localhost:3001"),
    tenant: leer("NEXT_PUBLIC_TENANT_SLUG", "colegio-podologos-jujuy"),
    urlApp: leer("NEXT_PUBLIC_APP_URL", "http://localhost:3000"),
    urlSupabase: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
    claveAnonSupabase: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  };
}
