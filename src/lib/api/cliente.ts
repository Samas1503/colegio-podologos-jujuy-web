export type OpcionesClienteApi = {
  baseUrl: string;
  tenantSlug: string;
  obtenerToken?: () => Promise<string | null>;
  fetchImpl?: typeof fetch;
};

export class ErrorApi extends Error {
  readonly estado: number;
  readonly ruta: string;

  constructor(estado: number, ruta: string) {
    super(`La API respondió ${estado} en ${ruta}`);
    this.name = "ErrorApi";
    this.estado = estado;
    this.ruta = ruta;
  }
}

export function crearClienteApi(opciones: OpcionesClienteApi) {
  const base = opciones.baseUrl.replace(/\/$/, "");

  async function solicitar<T>(ruta: string, init?: RequestInit): Promise<T> {
    const url = new URL(ruta.replace(/^\//, ""), `${base}/`);
    const headers = new Headers(init?.headers);
    headers.set("Accept", "application/json");
    headers.set("X-Tenant-Slug", opciones.tenantSlug);

    if (init?.body !== undefined && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    const token = opciones.obtenerToken ? await opciones.obtenerToken() : null;
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }

    const respuesta = await (opciones.fetchImpl ?? fetch)(url, { ...init, headers });

    if (!respuesta.ok) {
      throw new ErrorApi(respuesta.status, ruta);
    }

    if (respuesta.status === 204) {
      return undefined as T;
    }

    return (await respuesta.json()) as T;
  }

  return { solicitar };
}
