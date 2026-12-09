import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/lib/api/errores";

// El action vive en el servidor: se prueba con la cookie, la navegación y el proveedor simulados.
const simulados = vi.hoisted(() => ({
  guardarTokenSesion: vi.fn(),
  iniciarSesion: vi.fn(),
}));
const { guardarTokenSesion, iniciarSesion } = simulados;

vi.mock("@/lib/auth/cookie", () => ({
  guardarTokenSesion: simulados.guardarTokenSesion,
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECCION:${url}`);
  },
}));

vi.mock("@/lib/auth/proveedor", () => ({
  obtenerProveedorAuth: async () => ({ nombre: "dev", iniciarSesion: simulados.iniciarSesion }),
}));

import { ingresar } from "@/lib/auth/ingresar";

function formulario(datos: Record<string, string>) {
  const formData = new FormData();
  for (const [clave, valor] of Object.entries(datos)) formData.set(clave, valor);
  return formData;
}

describe("action ingresar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    iniciarSesion.mockResolvedValue({ token: "token-ficticio", expiraEn: null });
  });

  it("rechaza el envío sin usuario de prueba válido", async () => {
    const estado = await ingresar(null, formulario({}));
    expect(estado?.error).toMatch(/Elija un usuario de prueba/);
    expect(iniciarSesion).not.toHaveBeenCalled();
  });

  it("guarda el token en la cookie y redirige al panel para secretaría", async () => {
    await expect(ingresar(null, formulario({ usuario: "secretaria" }))).rejects.toThrow(
      "REDIRECCION:/panel",
    );
    expect(guardarTokenSesion).toHaveBeenCalledWith("token-ficticio", null);
  });

  it("lleva a /profesional con las claves de profesional", async () => {
    await expect(ingresar(null, formulario({ usuario: "profesional-sin-legajo" }))).rejects.toThrow(
      "REDIRECCION:/profesional",
    );
  });

  it("respeta un volver interno y descarta uno externo", async () => {
    await expect(
      ingresar(null, formulario({ usuario: "secretaria", volver: "/panel/legajos?q=ana" })),
    ).rejects.toThrow("REDIRECCION:/panel/legajos?q=ana");

    await expect(
      ingresar(null, formulario({ usuario: "secretaria", volver: "//ejemplo.invalid" })),
    ).rejects.toThrow("REDIRECCION:/panel");
  });

  it("traduce el error de la API sin exponer el token", async () => {
    iniciarSesion.mockRejectedValue(
      new ErrorApi(0, "/v1/auth/dev/sesion", { codigo: "SIN_CONEXION" }),
    );
    const estado = await ingresar(null, formulario({ usuario: "secretaria" }));
    expect(estado?.error).toMatch(/comunicarnos con el sistema/);
    expect(JSON.stringify(estado)).not.toContain("token-ficticio");
  });

  it("usa el mensaje por defecto ante un error desconocido", async () => {
    iniciarSesion.mockRejectedValue(new Error("falla interna"));
    const estado = await ingresar(null, formulario({ usuario: "secretaria" }));
    expect(estado).toEqual({ error: "No pudimos iniciar la sesión. Intente de nuevo." });
  });
});
