"use server";

import { redirect } from "next/navigation";
import { borrarTokenSesion } from "@/lib/auth/cookie";

/**
 * Borra la cookie y vuelve al ingreso. El token vence solo en el backend.
 */
export async function cerrarSesion() {
  await borrarTokenSesion();
  redirect("/ingresar?salida=1");
}
