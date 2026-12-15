import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/lib/api/errores";

// El action vive en el servidor: se prueba con la cookie, la API y la navegación simuladas.
const simulados = vi.hoisted(() => ({
  guardarTokenSesion: vi.fn(),
  solicitar: vi.fn(),
}));
const { guardarTokenSesion, solicitar } = simulados;

vi.mock("@/lib/auth/cookie", () => ({
  guardarTokenSesion: simulados.guardarTokenSesion,
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECCION:${url}`);
  },
}));

vi.mock("@/lib/api/cliente", () => ({
  crearClienteApi: () => ({ solicitar: simulados.solicitar }),
}));

vi.mock("@/lib/api/servidor", () => ({
  cabecerasDelUsuario: async () => ({}),
}));

vi.mock("@/config/entorno", () => ({
  entornoPublico: () => ({ tenant: "tenant-ficticio" }),
}));

vi.mock("@/config/entorno-servidor", () => ({
  entornoServidor: () => ({ urlApi: "http://api-ficticia.invalid" }),
}));

import { ingresarContrasena } from "@/lib/auth/ingresar-contrasena";

function formulario(datos: Record<string, string>) {
  const formData = new FormData();
  for (const [clave, valor] of Object.entries(datos)) formData.set(clave, valor);
  return formData;
}

const ingresoBase = {
  accessToken: "token-ficticio",
  expiraEn: "2026-12-15T00:00:00.000Z",
  debeOfrecerCambio: false,
};

describe("action ingresarContrasena", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    solicitar.mockResolvedValue(ingresoBase);
  });

  it("rechaza el envío vacío sin llamar a la API", async () => {
    const estado = await ingresarContrasena(null, formulario({}));
    expect(estado?.error).toMatch(/Ingrese su identificador/);
    expect(solicitar).not.toHaveBeenCalled();
  });

  it("un 401 de la API muestra el mensaje de credenciales sin revelar cuál falló", async () => {
    solicitar.mockRejectedValue(new ErrorApi(401, "/v1/auth/ingreso"));
    const estado = await ingresarContrasena(
      null,
      formulario({ identificador: "mpardo", contrasena: "incorrecta" }),
    );
    expect(estado?.error).toBe("El identificador o la contraseña no son correctos.");
    expect(guardarTokenSesion).not.toHaveBeenCalled();
  });

  it("con la marca de primer ingreso activa redirige a /primer-ingreso", async () => {
    solicitar.mockResolvedValue({ ...ingresoBase, debeOfrecerCambio: true });
    await expect(
      ingresarContrasena(null, formulario({ identificador: "mpardo", contrasena: "inicial1!" })),
    ).rejects.toThrow("REDIRECCION:/primer-ingreso");
    expect(guardarTokenSesion).toHaveBeenCalledWith("token-ficticio", ingresoBase.expiraEn);
  });

  it("conserva el destino volver al pasar por primer ingreso", async () => {
    solicitar.mockResolvedValue({ ...ingresoBase, debeOfrecerCambio: true });
    await expect(
      ingresarContrasena(
        null,
        formulario({ identificador: "mpardo", contrasena: "inicial1!", volver: "/panel/legajos" }),
      ),
    ).rejects.toThrow("REDIRECCION:/primer-ingreso?volver=%2Fpanel%2Flegajos");
  });

  it("sin marca, secretaría va al panel y un profesional a su espacio", async () => {
    solicitar.mockResolvedValueOnce(ingresoBase).mockResolvedValueOnce({
      userId: "u",
      tenant: { id: "t", slug: "s", nombre: "n" },
      roles: ["secretaria"],
      profesionalId: null,
    });
    await expect(
      ingresarContrasena(null, formulario({ identificador: "mpardo", contrasena: "inicial1!" })),
    ).rejects.toThrow("REDIRECCION:/panel");

    vi.clearAllMocks();
    solicitar.mockResolvedValueOnce(ingresoBase).mockResolvedValueOnce({
      userId: "u",
      tenant: { id: "t", slug: "s", nombre: "n" },
      roles: ["profesional"],
      profesionalId: "p",
    });
    await expect(
      ingresarContrasena(
        null,
        formulario({ identificador: "profesional", contrasena: "inicial1!" }),
      ),
    ).rejects.toThrow("REDIRECCION:/profesional");
  });

  it("un volver externo no sale del sitio", async () => {
    solicitar.mockResolvedValueOnce(ingresoBase).mockResolvedValueOnce({
      userId: "u",
      tenant: { id: "t", slug: "s", nombre: "n" },
      roles: ["secretaria"],
      profesionalId: null,
    });
    await expect(
      ingresarContrasena(
        null,
        formulario({
          identificador: "mpardo",
          contrasena: "inicial1!",
          volver: "//ejemplo.invalid",
        }),
      ),
    ).rejects.toThrow("REDIRECCION:/panel");
  });
});
