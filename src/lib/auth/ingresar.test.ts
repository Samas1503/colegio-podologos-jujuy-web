import { beforeEach, describe, expect, it, vi } from "vitest";
import { ErrorApi } from "@/lib/api/errores";

// El action vive en el servidor: se prueba con la cookie, la navegación, el proveedor
// y la consulta de roles simulados.
const simulados = vi.hoisted(() => ({
  guardarTokenSesion: vi.fn(),
  iniciarSesion: vi.fn(),
  solicitar: vi.fn(),
}));
const { guardarTokenSesion, iniciarSesion, solicitar } = simulados;

vi.mock("@/lib/auth/cookie", () => ({
  guardarTokenSesion: simulados.guardarTokenSesion,
}));

vi.mock("next/navigation", () => ({
  redirect: (url: string) => {
    throw new Error(`REDIRECCION:${url}`);
  },
}));

vi.mock("@/lib/auth/proveedor", () => ({
  obtenerProveedorAuth: async () => ({ nombre: "propio", iniciarSesion: simulados.iniciarSesion }),
}));

vi.mock("@/lib/api/cliente", () => ({
  crearClienteApi: () => ({ solicitar: simulados.solicitar }),
  ErrorApi,
}));

import { ingresar } from "@/lib/auth/ingresar";

function formulario(datos: Record<string, string>) {
  const formData = new FormData();
  for (const [clave, valor] of Object.entries(datos)) formData.set(clave, valor);
  return formData;
}

const CREDENCIALES = { identificador: "mpardo", contrasena: "x7#Km2pQ" };

describe("action ingresar", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    iniciarSesion.mockResolvedValue({
      token: "token-ficticio",
      expiraEn: null,
      debeOfrecerCambio: false,
    });
    solicitar.mockResolvedValue({
      userId: "u-1",
      tenant: "colegio-podologos-jujuy",
      roles: ["secretaria"],
      profesionalId: null,
    });
  });

  it("rechaza el envío sin identificador o sin contraseña", async () => {
    const sinIdentificador = await ingresar(null, formulario({ contrasena: "x" }));
    expect(sinIdentificador?.error).toMatch(/Escriba su usuario, DNI o correo/);
    const sinContrasena = await ingresar(null, formulario({ identificador: "mpardo" }));
    expect(sinContrasena?.error).toMatch(/Escriba su usuario, DNI o correo/);
    expect(iniciarSesion).not.toHaveBeenCalled();
  });

  it("guarda el token en la cookie y redirige al panel con roles de staff", async () => {
    await expect(ingresar(null, formulario(CREDENCIALES))).rejects.toThrow("REDIRECCION:/panel");
    expect(iniciarSesion).toHaveBeenCalledWith({
      tipo: "contrasena",
      identificador: "mpardo",
      contrasena: "x7#Km2pQ",
    });
    expect(guardarTokenSesion).toHaveBeenCalledWith("token-ficticio", null);
  });

  it("lleva a /profesional cuando los roles incluyen profesional", async () => {
    solicitar.mockResolvedValue({
      userId: "u-2",
      tenant: "colegio-podologos-jujuy",
      roles: ["profesional"],
      profesionalId: "p-1",
    });
    await expect(ingresar(null, formulario(CREDENCIALES))).rejects.toThrow(
      "REDIRECCION:/profesional",
    );
  });

  it("recorta espacios del identificador", async () => {
    await expect(
      ingresar(null, formulario({ ...CREDENCIALES, identificador: "  mpardo  " })),
    ).rejects.toThrow("REDIRECCION:");
    expect(iniciarSesion).toHaveBeenCalledWith(
      expect.objectContaining({ identificador: "mpardo" }),
    );
  });

  it("respeta un volver interno y descarta uno externo", async () => {
    await expect(
      ingresar(null, formulario({ ...CREDENCIALES, volver: "/panel/legajos?q=ana" })),
    ).rejects.toThrow("REDIRECCION:/panel/legajos?q=ana");
    await expect(
      ingresar(null, formulario({ ...CREDENCIALES, volver: "//ejemplo.invalid" })),
    ).rejects.toThrow("REDIRECCION:/panel");
  });

  it("con contraseña inicial pasa por /primer-ingreso conservando el destino", async () => {
    iniciarSesion.mockResolvedValue({
      token: "token-ficticio",
      expiraEn: null,
      debeOfrecerCambio: true,
    });
    await expect(
      ingresar(null, formulario({ ...CREDENCIALES, volver: "/panel/legajos" })),
    ).rejects.toThrow("REDIRECCION:/primer-ingreso?volver=%2Fpanel%2Flegajos");
  });

  it("un 401 del backend muestra el mensaje uniforme de credenciales", async () => {
    iniciarSesion.mockRejectedValue(
      new ErrorApi(401, "/v1/auth/ingreso", { codigo: "NO_AUTENTICADO" }),
    );
    const estado = await ingresar(null, formulario(CREDENCIALES));
    expect(estado?.error).toMatch(/no coinciden/);
    expect(estado?.error).not.toMatch(/usuario desconocido|contraseña errada/);
    expect(guardarTokenSesion).not.toHaveBeenCalled();
  });

  it("un 429 avisa que espere sin culpar a las credenciales", async () => {
    iniciarSesion.mockRejectedValue(
      new ErrorApi(429, "/v1/auth/ingreso", { codigo: "DEMASIADAS_SOLICITUDES" }),
    );
    const estado = await ingresar(null, formulario(CREDENCIALES));
    expect(estado?.error).toMatch(/demasiad|Espere/i);
  });

  it("si falla la consulta de roles no guarda la cookie: el reintento queda limpio", async () => {
    solicitar.mockRejectedValue(new ErrorApi(0, "/v1/auth/me", { codigo: "SIN_CONEXION" }));
    const estado = await ingresar(null, formulario(CREDENCIALES));
    expect(estado?.error).toBeTruthy();
    expect(guardarTokenSesion).not.toHaveBeenCalled();
  });
});
