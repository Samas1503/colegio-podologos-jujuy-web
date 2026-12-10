import { io } from "next/cache";
import { ErrorApi, SIN_CONEXION, leerProblema } from "@/lib/api/errores";

export { ErrorApi } from "@/lib/api/errores";

export type OpcionesClienteApi = {
  baseUrl: string;
  tenantSlug: string;
  obtenerToken?: () => Promise<string | null>;
  /**
   * Cabeceras extra por request. En el servidor de Next reenvía la IP y el agente del usuario
   * (`X-Forwarded-For`, `User-Agent`) para la auditoría del backend, que solo las acepta si
   * el servidor de Next figura como proxy confiable.
   */
  obtenerCabeceras?: () => Promise<Record<string, string>>;
  fetchImpl?: typeof fetch;
};

/** UUID v4 para `X-Request-Id`: el backend solo acepta UUID v4 y si no, genera uno propio. */
export function nuevoRequestId() {
  return crypto.randomUUID();
}

export type OpcionesSolicitud = Omit<RequestInit, "body"> & {
  /** Se serializa como JSON. */
  cuerpo?: unknown;
  /** Formulario multipart. No poner Content-Type: el navegador/fetch agrega el boundary. */
  formData?: FormData;
  /** Clave de idempotencia para POST que la declaran (por ejemplo, emitir credencial). */
  idempotencia?: string;
};

export function crearClienteApi(opciones: OpcionesClienteApi) {
  const base = opciones.baseUrl.replace(/\/+$/, "");

  async function solicitar<T>(ruta: string, init: OpcionesSolicitud = {}): Promise<T> {
    const { cuerpo, formData, idempotencia, ...resto } = init;
    const url = new URL(ruta.replace(/^\//, ""), `${base}/`);
    const headers = new Headers(resto.headers);
    headers.set("Accept", "application/json, application/problem+json");
    headers.set("X-Tenant-Slug", opciones.tenantSlug);
    if (cuerpo !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
    if (idempotencia) headers.set("Idempotency-Key", idempotencia);
    if (opciones.obtenerCabeceras) {
      for (const [clave, valor] of Object.entries(await opciones.obtenerCabeceras())) {
        headers.set(clave, valor);
      }
    }

    const token = opciones.obtenerToken ? await opciones.obtenerToken() : null;
    if (token) headers.set("Authorization", `Bearer ${token}`);

    // Correlation id: el mismo valor viaja en la auditoría del backend y en el error visible.
    // `await io()` lo excluye del prerender: con partialPrefetching ni cookies() ni headers()
    // alcanzan para habilitar un valor aleatorio (ver blocking-prerender-crypto). En el
    // navegador, en una request real y dentro de `use cache` io() resuelve enseguida.
    await io();
    if (!headers.has("X-Request-Id")) headers.set("X-Request-Id", nuevoRequestId());
    const requestId = headers.get("X-Request-Id") as string;

    let respuesta: Response;
    try {
      respuesta = await (opciones.fetchImpl ?? fetch)(url, {
        cache: "no-store",
        ...resto,
        headers,
        body: formData ?? (cuerpo === undefined ? undefined : JSON.stringify(cuerpo)),
      });
    } catch {
      throw new ErrorApi(0, ruta, { codigo: SIN_CONEXION, requestId });
    }

    if (!respuesta.ok) {
      const cuerpoError = await respuesta.json().catch(() => null);
      const problema = leerProblema(cuerpoError, respuesta.status) ?? {};
      problema.requestId ??= respuesta.headers.get("X-Request-Id") ?? requestId;
      throw new ErrorApi(respuesta.status, ruta, problema);
    }

    if (respuesta.status === 204) return undefined as T;
    const texto = await respuesta.text();
    return (texto ? JSON.parse(texto) : undefined) as T;
  }

  return { solicitar };
}

export type ClienteApi = ReturnType<typeof crearClienteApi>;
