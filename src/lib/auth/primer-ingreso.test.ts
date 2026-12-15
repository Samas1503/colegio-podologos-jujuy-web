import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/lib/api/errores";

const simulados = vi.hoisted(() => ({
  cambiarContrasena: vi.fn(),
  mantenerContrasenaInicial: vi.fn(),
  obtenerSesion: vi.fn(),
}));

vi.mock("@/lib/api/servidor", () => ({
  apiServidor: () => ({
    cambiarContrasena: simulados.cambiarContrasena,
    mantenerContrasenaInicial: simulados.mantenerContrasenaInicial,
  }),
  cabecerasDelUsuario: async () => ({}),
}));

vi.mock("@/lib/auth/sesion", () => ({
  obtenerSesion: simulados.obtenerSesion,
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECCION:${url}`);
  },
}));

import { cambiarContrasena, mantenerContrasenaInicial } from "@/lib/auth/primer-ingreso";

function formulario(datos: Record<string, string>) {
  const formData = new FormData();
  for (const [clave, valor] of Object.entries(datos)) formData.set(clave, valor);
  return formData;
}

const sesionSecretaria = {
  userId: "u",
  tenant: { id: "t", slug: "s", nombre: "n" },
  roles: ["secretaria"],
  profesionalId: null,
};

describe("action mantenerContrasenaInicial", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    simulados.mantenerContrasenaInicial.mockResolvedValue(undefined);
    simulados.obtenerSesion.mockResolvedValue(sesionSecretaria);
  });

  it("resuelve la marca en el backend y redirige a la zona del rol", async () => {
    await expect(mantenerContrasenaInicial(formulario({}))).rejects.toThrow("REDIRECCION:/panel");
    expect(simulados.mantenerContrasenaInicial).toHaveBeenCalledOnce();
  });

  it("si la marca ya no estaba (422) sigue igual, sin error", async () => {
    simulados.mantenerContrasenaInicial.mockRejectedValue(
      new ErrorApi(422, "/v1/auth/mantener-contrasena-inicial"),
    );
    await expect(mantenerContrasenaInicial(formulario({}))).rejects.toThrow("REDIRECCION:/panel");
  });
});

describe("action cambiarContrasena", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    simulados.cambiarContrasena.mockResolvedValue(undefined);
    simulados.obtenerSesion.mockResolvedValue(sesionSecretaria);
  });

  const datosValidos = {
    contrasenaActual: "inicial1!",
    contrasenaNueva: "nueva-clave1!",
    confirmacion: "nueva-clave1!",
  };

  it("rechaza la confirmación que no coincide sin llamar a la API", async () => {
    const estado = await cambiarContrasena(
      null,
      formulario({ ...datosValidos, confirmacion: "otra-clave1!" }),
    );
    expect(estado?.error).toMatch(/no coincide/);
    expect(simulados.cambiarContrasena).not.toHaveBeenCalled();
  });

  it("rechaza una contraseña nueva que no cumple la composición", async () => {
    const estado = await cambiarContrasena(
      null,
      formulario({ ...datosValidos, contrasenaNueva: "corta", confirmacion: "corta" }),
    );
    expect(estado?.error).toMatch(/al menos 8 caracteres/);
    expect(simulados.cambiarContrasena).not.toHaveBeenCalled();
  });

  it("un 401 de la API se traduce a contraseña actual incorrecta", async () => {
    simulados.cambiarContrasena.mockRejectedValue(new ErrorApi(401, "/v1/auth/ingreso"));
    const estado = await cambiarContrasena(null, formulario(datosValidos));
    expect(estado?.error).toBe("La contraseña actual no es correcta.");
  });

  it("un 422 de la API se traduce a las reglas de composición", async () => {
    simulados.cambiarContrasena.mockRejectedValue(
      new ErrorApi(422, "/v1/auth/mantener-contrasena-inicial"),
    );
    const estado = await cambiarContrasena(null, formulario(datosValidos));
    expect(estado?.error).toMatch(/no cumple las reglas/);
  });

  it("con cambio exitoso redirige a la zona del rol", async () => {
    await expect(cambiarContrasena(null, formulario(datosValidos))).rejects.toThrow(
      "REDIRECCION:/panel",
    );
    expect(simulados.cambiarContrasena).toHaveBeenCalledWith({
      contrasenaActual: "inicial1!",
      contrasenaNueva: "nueva-clave1!",
    });
  });
});
