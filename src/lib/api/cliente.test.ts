import { describe, expect, it, vi } from "vitest";
import { ErrorApi, crearClienteApi } from "@/lib/api/cliente";
import { rutasApi } from "@/lib/api/rutas";

function respuesta(estado: number, cuerpo?: unknown) {
  return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), {
    status: estado,
    headers: cuerpo === undefined ? undefined : { "Content-Type": "application/json" },
  });
}

describe("cliente de la API", () => {
  it("pide la ruta v1 con el tenant y sin autorización si no hay token", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuesta(200, { ok: true }));
    const cliente = crearClienteApi({
      baseUrl: "http://localhost:3001/",
      tenantSlug: "colegio-podologos-jujuy",
      fetchImpl,
    });

    await cliente.solicitar(rutasApi.verificacion("0000"));

    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0] as [URL, RequestInit];
    expect(url.toString()).toBe("http://localhost:3001/v1/verificacion/0000");
    const headers = new Headers(init.headers);
    expect(headers.get("X-Tenant-Slug")).toBe("colegio-podologos-jujuy");
    expect(headers.get("Authorization")).toBeNull();
  });

  it("agrega el token solo cuando existe", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuesta(204));
    const cliente = crearClienteApi({
      baseUrl: "http://localhost:3001",
      tenantSlug: "colegio-podologos-jujuy",
      obtenerToken: async () => "token-de-prueba",
      fetchImpl,
    });

    await cliente.solicitar(rutasApi.sesion);

    const headers = new Headers((fetchImpl.mock.calls[0] as [URL, RequestInit])[1].headers);
    expect(headers.get("Authorization")).toBe("Bearer token-de-prueba");
  });

  it("traduce un error HTTP en ErrorApi", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuesta(404, { mensaje: "no" }));
    const cliente = crearClienteApi({
      baseUrl: "http://localhost:3001",
      tenantSlug: "colegio-podologos-jujuy",
      fetchImpl,
    });

    await expect(cliente.solicitar(rutasApi.padron)).rejects.toMatchObject({
      name: "ErrorApi",
      estado: 404,
      ruta: rutasApi.padron,
    } satisfies Partial<ErrorApi>);
  });
});
