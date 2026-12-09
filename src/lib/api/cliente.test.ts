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

    await cliente.solicitar(rutasApi.verificacion("tok_en-0"));

    expect(fetchImpl).toHaveBeenCalledOnce();
    const [url, init] = fetchImpl.mock.calls[0] as [URL, RequestInit];
    expect(url.toString()).toBe("http://localhost:3001/v1/verificacion/tok_en-0");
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

  it("traduce un problem+json en ErrorApi con código y requestId", async () => {
    const fetchImpl = vi
      .fn()
      .mockResolvedValue(
        respuesta(409, { status: 409, codigo: "MATRICULA_DUPLICADA", requestId: "req-1" }),
      );
    const cliente = crearClienteApi({
      baseUrl: "http://localhost:3001",
      tenantSlug: "colegio-podologos-jujuy",
      fetchImpl,
    });

    const error = await cliente
      .solicitar(rutasApi.profesionales, { method: "POST", cuerpo: { matricula: "MP-0000" } })
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(ErrorApi);
    expect(error).toMatchObject({ estado: 409, codigo: "MATRICULA_DUPLICADA", requestId: "req-1" });
    const init = (fetchImpl.mock.calls[0] as [URL, RequestInit])[1];
    expect(init.body).toBe(JSON.stringify({ matricula: "MP-0000" }));
    expect(new Headers(init.headers).get("Content-Type")).toBe("application/json");
  });

  it("manda Idempotency-Key cuando se pide", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuesta(201, { id: "x" }));
    const cliente = crearClienteApi({ baseUrl: "http://a", tenantSlug: "t", fetchImpl });
    await cliente.solicitar("/v1/x", { method: "POST", idempotencia: "clave-1" });
    const headers = new Headers((fetchImpl.mock.calls[0] as [URL, RequestInit])[1].headers);
    expect(headers.get("Idempotency-Key")).toBe("clave-1");
  });

  it("convierte una falla de red en ErrorApi con estado 0", async () => {
    const fetchImpl = vi.fn().mockRejectedValue(new TypeError("fetch failed"));
    const cliente = crearClienteApi({ baseUrl: "http://a", tenantSlug: "t", fetchImpl });
    await expect(cliente.solicitar("/v1/x")).rejects.toMatchObject({
      estado: 0,
      codigo: "SIN_CONEXION",
    });
  });

  it("traduce un error HTTP en ErrorApi", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuesta(404, { mensaje: "no" }));
    const cliente = crearClienteApi({
      baseUrl: "http://localhost:3001",
      tenantSlug: "colegio-podologos-jujuy",
      fetchImpl,
    });

    await expect(cliente.solicitar(rutasApi.tenantActual)).rejects.toMatchObject({
      name: "ErrorApi",
      estado: 404,
      ruta: rutasApi.tenantActual,
    } satisfies Partial<ErrorApi>);
  });
});

describe("correlation id", () => {
  it("manda X-Request-Id UUID v4 y lo deja en el error si la API no devuelve otro", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuesta(500, { status: 500 }));
    const cliente = crearClienteApi({ baseUrl: "http://a", tenantSlug: "t", fetchImpl });
    const error = (await cliente.solicitar("/v1/x").catch((e: unknown) => e)) as ErrorApi;
    const enviado = new Headers((fetchImpl.mock.calls[0] as [URL, RequestInit])[1].headers).get(
      "X-Request-Id",
    );
    expect(enviado).toMatch(
      /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/,
    );
    expect(error.requestId).toBe(enviado);
  });

  it("agrega las cabeceras del usuario", async () => {
    const fetchImpl = vi.fn().mockResolvedValue(respuesta(204));
    const cliente = crearClienteApi({
      baseUrl: "http://a",
      tenantSlug: "t",
      fetchImpl,
      obtenerCabeceras: async () => ({ "X-Forwarded-For": "203.0.113.7" }),
    });
    await cliente.solicitar("/v1/x");
    const h = new Headers((fetchImpl.mock.calls[0] as [URL, RequestInit])[1].headers);
    expect(h.get("X-Forwarded-For")).toBe("203.0.113.7");
  });
});
