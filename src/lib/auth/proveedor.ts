import "server-only";

/**
 * Credenciales del ingreso real: identificador (username, DNI o correo — el
 * backend detecta el tipo) y contraseña propia.
 */
export type CredencialesIngreso = {
  tipo: "contrasena";
  identificador: string;
  contrasena: string;
};

export type ResultadoIngreso = {
  token: string;
  expiraEn: string | null;
  /** true si el backend todavía espera que la persona resuelva su contraseña inicial. */
  debeOfrecerCambio: boolean;
};

/**
 * Punto único de autenticación del frontend. Hoy hay un solo proveedor: el ingreso
 * propio del backend (`POST /v1/auth/ingreso`). El ingreso con Google (ADR 0023 del
 * backend) llega como flujo aparte, no por esta interfaz de contraseña.
 */
export interface ProveedorAuth {
  readonly nombre: "propio";
  iniciarSesion(credenciales: CredencialesIngreso): Promise<ResultadoIngreso>;
}

export async function obtenerProveedorAuth(): Promise<ProveedorAuth> {
  const { crearProveedorPropio } = await import("@/lib/auth/proveedor-propio");
  return crearProveedorPropio();
}
