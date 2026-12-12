import { describe, expect, it } from "vitest";
import { permisosDeSesion, tienePermiso } from "@/lib/auth/permisos";

describe("permisos", () => {
  it("deriva de los roles si la API no los manda", () => {
    expect(tienePermiso({ roles: ["tesoreria"] }, "profesionales.leer")).toBe(true);
    expect(tienePermiso({ roles: ["tesoreria"] }, "credenciales.emitir")).toBe(false);
    expect(tienePermiso({ roles: ["tesoreria"] }, "profesionales.leer_datos_personales")).toBe(
      false,
    );
    expect(tienePermiso({ roles: ["paciente"] }, "profesionales.leer")).toBe(false);
  });

  it("si la API manda permisos, mandan esos y se ignoran los desconocidos", () => {
    const sesion = { roles: ["presidencia" as const], permisos: ["profesionales.leer", "x.y"] };
    expect([...permisosDeSesion(sesion)]).toEqual(["profesionales.leer"]);
    expect(tienePermiso(sesion, "credenciales.emitir")).toBe(false);
  });

  it("traduce los objetos `{codigo, alcance}` que devuelve el backend", () => {
    const sesion = {
      roles: ["secretaria" as const],
      permisos: [
        { codigo: "profesional.leer", alcance: "si" },
        { codigo: "profesional.actualizar", alcance: "si" },
        { codigo: "usuario.leer", alcance: "si" },
        { codigo: "usuario.validar", alcance: "si" },
        { codigo: "credencial.emitir", alcance: "si" },
        { codigo: "desconocido.accion", alcance: "si" },
      ],
    };
    expect(tienePermiso(sesion, "profesionales.leer")).toBe(true);
    expect(tienePermiso(sesion, "profesionales.editar")).toBe(true);
    expect(tienePermiso(sesion, "usuarios.leer")).toBe(true);
    expect(tienePermiso(sesion, "usuarios.validar")).toBe(true);
    expect(tienePermiso(sesion, "credenciales.emitir")).toBe(true);
    expect(tienePermiso(sesion, "auditoria.leer")).toBe(false);
  });

  it("el alcance propio habilita las rutas personales, no la administración general", () => {
    const sesion = {
      roles: ["profesional" as const],
      permisos: [
        { codigo: "profesional.leer", alcance: "propio" },
        { codigo: "credencial.leer", alcance: "propio" },
      ],
    };
    expect(tienePermiso(sesion, "legajo_propio.leer")).toBe(true);
    expect(tienePermiso(sesion, "credencial_propia.leer")).toBe(true);
    expect(tienePermiso(sesion, "profesionales.leer")).toBe(false);
    expect(tienePermiso(sesion, "credenciales.leer")).toBe(false);
  });

  it("el tablero de estadísticas es de los cuatro roles del panel", () => {
    for (const rol of [
      "presidencia",
      "secretaria",
      "tesoreria",
      "administrador_institucion",
    ] as const) {
      expect(tienePermiso({ roles: [rol] }, "estadisticas.leer")).toBe(true);
    }
    expect(tienePermiso({ roles: ["profesional"] }, "estadisticas.leer")).toBe(false);
    expect(
      tienePermiso(
        { roles: ["tesoreria"], permisos: [{ codigo: "estadistica.leer", alcance: "si" }] },
        "estadisticas.leer",
      ),
    ).toBe(true);
  });

  it("sin sesión no hay permisos", () => {
    expect(tienePermiso(null, "profesionales.leer")).toBe(false);
  });
});
