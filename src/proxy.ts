import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { politicaDeRuta } from "@/lib/auth/politica-rutas";

/**
 * Marca las zonas que van a exigir rol. No autentica y no autoriza.
 * La sesión real se resuelve en el servidor cuando exista el contrato de /v1/auth.
 */
export function proxy(request: NextRequest) {
  const politica = politicaDeRuta(request.nextUrl.pathname);
  const respuesta = NextResponse.next();
  respuesta.headers.set("x-colegio-guardia", politica ? "pendiente" : "publica");
  if (politica) {
    respuesta.headers.set("x-colegio-roles", politica.roles.join(","));
  }
  return respuesta;
}

export const config = {
  matcher: ["/panel/:path*", "/profesional/:path*"],
};
