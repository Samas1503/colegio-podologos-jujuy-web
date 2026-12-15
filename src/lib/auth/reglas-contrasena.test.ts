import { describe, expect, it } from "vitest";
import { esContrasenaCompuestaValida } from "@/lib/auth/reglas-contrasena";

describe("esContrasenaCompuestaValida", () => {
  it("acepta una contraseña con 8 caracteres, letra, número y especial", () => {
    expect(esContrasenaCompuestaValida("abcd123!")).toBe(true);
    expect(esContrasenaCompuestaValida("Clave-2026")).toBe(true);
  });

  it("rechaza cortas, o sin letra, número o especial", () => {
    expect(esContrasenaCompuestaValida("ab12!")).toBe(false);
    expect(esContrasenaCompuestaValida("1234567!")).toBe(false);
    expect(esContrasenaCompuestaValida("abcdefg!")).toBe(false);
    expect(esContrasenaCompuestaValida("abcd1234")).toBe(false);
  });

  it("solo acepta especiales del set seguro", () => {
    expect(esContrasenaCompuestaValida("abcd1234~")).toBe(false);
    for (const especial of ["!", "@", "#", "$", "%", "&", "*", "?", "-", "_"]) {
      expect(esContrasenaCompuestaValida(`abcd123${especial}`)).toBe(true);
    }
  });
});
