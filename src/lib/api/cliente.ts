import { ErrorApi, SIN_CONEXION, leerProblema } from "@/lib/api/errores";

export { ErrorApi } from "@/lib/api/errores";

export type OpcionesClienteApi = {
  baseUrl: string;
  tenantSlug: string;
  obtenerToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
};

export type OpcionesSolicitud = Omit<RequestInit, "body"> & {
  /** Se serializa como JSON. */
  cuerpo?: unknown;
  /** Clave de idempotencia para POST que la declaran (por ejemplo, emitir credencial). */
  idempotencia?: string;
};

export function crearClienteApi(opciones: OpcionesClienteApi) {
  const base = opciones.baseUrl.replace(/\/+$/, "");

  async function solicitar<T>(ruta: string, init: OpcionesSolicitud = {}): Promise<T> {
    const { cuerpo, idempotencia, ...resto } = init;
    const url = new URL(ruta.replace(/^\//, ""), `${base}/`);
    const headers = new Headers(resto.headers);
    headers.set("Accept", "application/json, application/problem+json");
    headers.set("X-Tenant-Slug", opciones.tenantSlug);
    if (cuerpo !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (idempotencia) headers.set("Idempotency-Key", idempotencia);

    const token = opciones.obtenerToken ? await opciones.obtenerToken() : null;
    if (token) headers.set("Authorization", `Bearer ${token}`);

    let respuesta: Response;
    try {
      respuesta = await (opciones.fetchImpl ?? fetch)(url, {
        cache: "no-store",
        ...resto,
        headers,
        body: cuerpo === undefined ? undefined : JSON.stringify(cuerpo),
      });
    } catch {
      throw new ErrorApi(0, ruta, { codigo: SIN_CONEXION });
    }

    if (!respuesta.ok) {
      const cuerpoError = await respuesta.json().catch(() => null);
      throw new ErrorApi(respuesta.status, ruta, leerProblema(cuerpoError, respuesta.status));
    }

    if (respuesta.status === 204) return undefined as T;
    const texto = await respuesta.text();
    return (texto ? JSON.parse(texto) : undefined) as T;
  }

  return { solicitar };
}

export type ClienteApi = ReturnType<typeof crearClienteApi>;
