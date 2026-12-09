import { describe, expect, it } from "vitest";
import { esRutaPublica, politicaDeRuta, rutaDeVueltaSegura } from "@/lib/auth/politica-rutas";

describe("política de rutas", () => {
  it("deja público el padrón y la verificación", () => {
    expect(esRutaPublica("/padron")).toBe(true);
    expect(esRutaPublica("/verificar/0000")).toBe(true);
    expect(esRutaPublica("/reservar")).toBe(true);
  });

  it("marca el panel para los roles del Colegio", () => {
    const politica = politicaDeRuta("/panel/legajos");
    expect(politica?.roles).toEqual([
      "presidencia",
      "secretaria",
      "tesoreria",
      "administrador_institucion",
    ]);
  });

  it("marca el espacio profesional para el rol profesional", () => {
    expect(politicaDeRuta("/profesional/mi-agenda")?.roles).toEqual(["profesional"]);
    expect(politicaDeRuta("/profesional/")?.prefijo).toBe("/profesional");
  });
});

describe("ruta de vuelta", () => {
  it("acepta rutas internas", () => {
    expect(rutaDeVueltaSegura("/panel/legajos?q=ana")).toBe("/panel/legajos?q=ana");
  });

  it("rechaza rutas externas o raras", () => {
    for (const valor of [
      "//ejemplo.invalid",
      "https://ejemplo.invalid",
      "/\\ejemplo",
      "",
      null,
      "/ingresar",
    ]) {
      expect(rutaDeVueltaSegura(valor)).toBe("/panel");
    }
  });
});
