import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { politicaDeRuta } from "@/lib/auth/politica-rutas";

// Debe coincidir con NOMBRE_COOKIE_SESION de src/lib/auth/cookie.ts (ese módulo es solo servidor).
const COOKIE_SESION = "cp_sesion";

/**
 * Chequeo optimista: sin cookie de sesión, una zona privada redirige al ingreso con `volver`.
 * No valida el token ni el rol: eso lo hacen los layouts y las actions con `requerirRoles()`,
 * y el backend con 401/403.
 */
export function proxy(request: NextRequest) {
  const politica = politicaDeRuta(request.nextUrl.pathname);
  if (politica && !request.cookies.has(COOKIE_SESION)) {
    const destino = new URL("/ingresar", request.url);
    destino.searchParams.set("volver", `${request.nextUrl.pathname}${request.nextUrl.search}`);
    return NextResponse.redirect(destino);
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/panel/:path*", "/profesional/:path*"],
};
