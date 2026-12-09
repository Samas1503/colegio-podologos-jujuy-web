/**
 * Variables públicas. Nunca leer acá una clave de servicio ni un secreto.
 * Los vacíos de desarrollo tienen un valor local para que el build no dependa de un .env.
 * Next solo inyecta en el navegador las `NEXT_PUBLIC_*` leídas de forma literal
 * (`process.env.NEXT_PUBLIC_X`): no usar `process.env[nombre]`.
 */
function valor(leido: string | undefined, valorPorDefecto: string) {
  return leido && leido.length > 0 ? leido : valorPorDefecto;
}

export function entornoPublico() {
  return {
    urlApi: valor(process.env.NEXT_PUBLIC_API_BASE_URL, "http://localhost:3001").replace(
      /\/+$/,
      "",
    ),
    tenant: valor(process.env.NEXT_PUBLIC_TENANT_SLUG, "colegio-podologos-jujuy"),
    urlApp: valor(process.env.NEXT_PUBLIC_APP_URL, "http://localhost:3000"),
  };
}
