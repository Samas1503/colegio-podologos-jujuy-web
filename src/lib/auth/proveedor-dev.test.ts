import { afterEach, describe, expect, it, vi } from "vitest";
import { crearProveedorDev } from "@/lib/auth/proveedor-dev";

function fetchSimulado(respuesta: unknown, estado = 200) {
  return vi.fn(async () => {
    return new Response(JSON.stringify(respuesta), {
      status: estado,
      headers: { "Content-Type": "application/json" },
    });
  }) as unknown as typeof fetch;
}

describe("proveedor de ingreso dev", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("pide el token a /v1/auth/dev/sesion con la clave de usuario y lo mapea", async () => {
    const fetchMock = fetchSimulado({
      accessToken: "token-ficticio",
      expiraEn: "2030-01-01T00:00:00.000Z",
    });
    const proveedor = crearProveedorDev({ fetchImpl: fetchMock });

    const resultado = await proveedor.iniciarSesion({ tipo: "dev", usuario: "secretaria" });

    expect(resultado).toEqual({ token: "token-ficticio", expiraEn: "2030-01-01T00:00:00.000Z" });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, init] = (fetchMock as unknown as ReturnType<typeof vi.fn>).mock.calls[0] as [
      URL,
      RequestInit,
    ];
    expect(String(url)).toContain("/v1/auth/dev/sesion");
    expect(init.method).toBe("POST");
    expect(JSON.parse(String(init.body))).toEqual({ usuario: "secretaria" });
    expect(new Headers(init.headers).get("X-Tenant-Slug")).toBe("colegio-podologos-jujuy");
  });

  it("rechaza claves que no son de usuarios de prueba", async () => {
    const proveedor = crearProveedorDev({ fetchImpl: fetchSimulado({}) });
    await expect(
      proveedor.iniciarSesion({
        tipo: "dev",
        usuario: "no-existe" as never,
      }),
    ).rejects.toThrow(/usuarios de prueba/);
  });

  it("no existe en producción", async () => {
    vi.stubEnv("NODE_ENV", "production");
    const proveedor = crearProveedorDev({ fetchImpl: fetchSimulado({}) });
    await expect(proveedor.iniciarSesion({ tipo: "dev", usuario: "secretaria" })).rejects.toThrow(
      /no está disponible en producción/,
    );
  });

  it("propaga el ErrorApi si el backend falla", async () => {
    const fetchError = fetchSimulado({ codigo: "SOLICITUD_INVALIDA" }, 400);
    const proveedor = crearProveedorDev({ fetchImpl: fetchError });
    await expect(
      proveedor.iniciarSesion({ tipo: "dev", usuario: "secretaria" }),
    ).rejects.toMatchObject({ estado: 400 });
  });
});
