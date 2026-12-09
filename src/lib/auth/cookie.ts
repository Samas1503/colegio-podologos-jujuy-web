import "server-only";
import { cookies } from "next/headers";

/** Cookie que guarda solo el token emitido por el backend. Nunca se lee desde el navegador. */
export const NOMBRE_COOKIE_SESION = "cp_sesion";

/** Duración por defecto si el backend no informa vencimiento: 8 horas. */
const DURACION_POR_DEFECTO_S = 8 * 60 * 60;

export async function leerTokenSesion(): Promise<string | null> {
  return (await cookies()).get(NOMBRE_COOKIE_SESION)?.value ?? null;
}

/** Solo en Server Actions o Route Handlers. */
export async function guardarTokenSesion(token: string, expiraEn?: string | null) {
  const vence = expiraEn ? Date.parse(expiraEn) : Number.NaN;
  const maxAge = Number.isFinite(vence)
    ? Math.max(60, Math.floor((vence - Date.now()) / 1000))
    : DURACION_POR_DEFECTO_S;
  (await cookies()).set(NOMBRE_COOKIE_SESION, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge,
  });
}

/** Solo en Server Actions o Route Handlers. */
export async function borrarTokenSesion() {
  (await cookies()).delete(NOMBRE_COOKIE_SESION);
}
