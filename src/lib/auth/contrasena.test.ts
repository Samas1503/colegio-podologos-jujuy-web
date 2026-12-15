import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/lib/api/errores";

const simulados = vi.hoisted(() => ({
  cambiarContrasena: vi.fn(),
  mantenerContrasenaInicial: vi.fn(),
}));

vi.mock("@/lib/api/servidor", () => ({
  apiServidor: () => ({
    cambiarContrasena: simulados.cambiarContrasena,
    mantenerContrasenaInicial: simulados.mantenerContrasenaInicial,
  }),
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECCION:${url}`);
  },
}));

import { cambiarContrasena, mantenerContrasenaInicial } from "@/lib/auth/contrasena";
import { problemaContrasenaNueva } from "@/lib/auth/reglas-contrasena";

function formulario(datos: Record<string, string>) {
  const formData = new FormData();
  for (const [clave, valor] of Object.entries(datos)) formData.set(clave, valor);
  return formData;
}

const VALIDOS = {
  contrasenaActual: "x7#Km2pQ",
  contrasenaNueva: "nueva-Clave123",
  contrasenaRepetida: "nueva-Clave123",
  volver: "/profesional",
};

describe("problemaContrasenaNueva", () => {
  it("acepta una contraseña con 8 caracteres, letra, número y especial", () => {
    expect(problemaContrasenaNueva("nueva-Clave123")).toBeNull();
    expect(problemaContrasenaNueva("a1!bcdef")).toBeNull();
  });

  it("rechaza cortas, sin letra, sin número o sin especial", () => {
    expect(problemaContrasenaNueva("a1!bcd")).toMatch(/8 caracteres/);
    expect(problemaContrasenaNueva("12345678!")).toMatch(/una letra/);
    expect(problemaContrasenaNueva("abcdefgh!")).toMatch(/un número/);
    expect(problemaContrasenaNueva("abcdefg12")).toMatch(/carácter especial/);
  });
});

describe("action cambiarContrasena", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    simulados.cambiarContrasena.mockResolvedValue(undefined);
  });

  it("valida en el servidor antes de llamar a la API", async () => {
    const estado = await cambiarContrasena(
      null,
      formulario({ ...VALIDOS, contrasenaNueva: "corta" }),
    );
    expect(estado?.error).toMatch(/8 caracteres/);
    expect(simulados.cambiarContrasena).not.toHaveBeenCalled();
  });

  it("exige que la repetición coincida", async () => {
    const estado = await cambiarContrasena(
      null,
      formulario({ ...VALIDOS, contrasenaRepetida: "otra-Cosa123" }),
    );
    expect(estado?.error).toMatch(/repetición no coincide/);
    expect(simulados.cambiarContrasena).not.toHaveBeenCalled();
  });

  it("exige que la nueva sea distinta de la actual", async () => {
    const estado = await cambiarContrasena(
      null,
      formulario({
        ...VALIDOS,
        contrasenaNueva: VALIDOS.contrasenaActual,
        contrasenaRepetida: VALIDOS.contrasenaActual,
      }),
    );
    expect(estado?.error).toMatch(/distinta de la actual/);
    expect(simulados.cambiarContrasena).not.toHaveBeenCalled();
  });

  it("con datos válidos llama a la API y redirige al volver seguro", async () => {
    await expect(cambiarContrasena(null, formulario(VALIDOS))).rejects.toThrow(
      "REDIRECCION:/profesional",
    );
    expect(simulados.cambiarContrasena).toHaveBeenCalledWith("x7#Km2pQ", "nueva-Clave123");
  });

  it("un 401 informa que la actual no es correcta", async () => {
    simulados.cambiarContrasena.mockRejectedValue(
      new ErrorApi(401, "/v1/auth/cambiar-contrasena", { codigo: "NO_AUTENTICADO" }),
    );
    const estado = await cambiarContrasena(null, formulario(VALIDOS));
    expect(estado?.error).toMatch(/contraseña actual no es correcta/);
  });

  it("un 422 repite las reglas incluida la del DNI que solo conoce el backend", async () => {
    simulados.cambiarContrasena.mockRejectedValue(
      new ErrorApi(422, "/v1/auth/cambiar-contrasena", { codigo: "REGLA_DE_NEGOCIO" }),
    );
    const estado = await cambiarContrasena(null, formulario(VALIDOS));
    expect(estado?.error).toMatch(/no sea su DNI/);
  });
});

describe("action mantenerContrasenaInicial", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    simulados.mantenerContrasenaInicial.mockResolvedValue(undefined);
  });

  it("confirma en la API y redirige al volver seguro", async () => {
    await expect(mantenerContrasenaInicial(null, formulario({ volver: "/panel" }))).rejects.toThrow(
      "REDIRECCION:/panel",
    );
    expect(simulados.mantenerContrasenaInicial).toHaveBeenCalled();
  });

  it("un 422 (marca ya resuelta) sigue adelante igual", async () => {
    simulados.mantenerContrasenaInicial.mockRejectedValue(
      new ErrorApi(422, "/v1/auth/mantener-contrasena-inicial", { codigo: "REGLA_DE_NEGOCIO" }),
    );
    await expect(mantenerContrasenaInicial(null, formulario({ volver: "/panel" }))).rejects.toThrow(
      "REDIRECCION:/panel",
    );
  });

  it("otros errores se muestran sin redirigir", async () => {
    simulados.mantenerContrasenaInicial.mockRejectedValue(
      new ErrorApi(0, "/v1/auth/mantener-contrasena-inicial", { codigo: "SIN_CONEXION" }),
    );
    const estado = await mantenerContrasenaInicial(null, formulario({ volver: "/panel" }));
    expect(estado?.error).toBeTruthy();
  });
});
