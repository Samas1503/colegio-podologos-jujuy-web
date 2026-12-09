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

  it("sin sesión no hay permisos", () => {
    expect(tienePermiso(null, "profesionales.leer")).toBe(false);
  });
});
