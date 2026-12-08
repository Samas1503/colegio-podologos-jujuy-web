import { describe, expect, it } from "vitest";
import { esRutaPublica, politicaDeRuta } from "@/lib/auth/politica-rutas";

describe("política de rutas", () => {
  it("deja público el padrón y la verificación", () => {
    expect(esRutaPublica("/padron")).toBe(true);
    expect(esRutaPublica("/verificar/0000")).toBe(true);
    expect(esRutaPublica("/reservar")).toBe(true);
  });

  it("marca el panel para los roles del Colegio", () => {
    const politica = politicaDeRuta("/panel/legajos");
    expect(politica?.roles).toEqual(["presidencia", "secretaria", "tesoreria", "comision"]);
  });

  it("marca el espacio profesional para el matriculado", () => {
    expect(politicaDeRuta("/profesional/mi-agenda")?.roles).toEqual(["matriculado"]);
    expect(politicaDeRuta("/profesional/")?.prefijo).toBe("/profesional");
  });
});
