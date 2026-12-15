import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/lib/api/errores";

const simulados = vi.hoisted(() => ({ getMe: vi.fn(), token: "token" as string | null }));

vi.mock("@/lib/api/servidor", () => ({ apiServidor: () => ({ getMe: simulados.getMe }) }));
vi.mock("@/lib/auth/cookie", () => ({ leerTokenSesion: async () => simulados.token }));

import { evaluarAccesoCuenta } from "./acceso-cuenta";

const sesionBase = {
  userId: "u",
  tenant: { id: "t", slug: "s", nombre: "Colegio" },
  roles: ["profesional"],
  profesionalId: "p",
  permisos: [],
};

describe("evaluarAccesoCuenta (RN-0.18)", () => {
  beforeEach(() => {
    vi.resetAllMocks();
    simulados.token = "token";
  });

  it("sin token es sin sesión", async () => {
    simulados.token = null;
    expect(await evaluarAccesoCuenta()).toEqual({ estado: "sin-sesion" });
  });

  it("401 es sin sesión y 403 es sin acceso uniforme", async () => {
    simulados.getMe.mockRejectedValueOnce(new ErrorApi(401, "/v1/auth/me", {}));
    expect(await evaluarAccesoCuenta()).toEqual({ estado: "sin-sesion" });
    simulados.getMe.mockRejectedValueOnce(new ErrorApi(403, "/v1/auth/me", {}));
    expect(await evaluarAccesoCuenta()).toEqual({ estado: "sin-acceso" });
  });

  it("200 validada habilita la zona", async () => {
    simulados.getMe.mockResolvedValue(sesionBase);
    const acceso = await evaluarAccesoCuenta();
    expect(acceso.estado).toBe("validada");
  });

  it("200 con membresía pendiente es en revisión", async () => {
    simulados.getMe.mockResolvedValue({
      ...sesionBase,
      membresia: { estadoValidacion: "pendiente" },
    });
    expect(await evaluarAccesoCuenta()).toEqual({ estado: "en-revision" });
  });

  it("sin el campo membresia se considera validada (runtime actual)", async () => {
    simulados.getMe.mockResolvedValue(sesionBase);
    const acceso = await evaluarAccesoCuenta();
    expect(acceso.estado).toBe("validada");
  });

  it("un error de red no inventa estados", async () => {
    simulados.getMe.mockRejectedValue(new Error("corte"));
    expect(await evaluarAccesoCuenta()).toEqual({ estado: "error" });
  });
});
