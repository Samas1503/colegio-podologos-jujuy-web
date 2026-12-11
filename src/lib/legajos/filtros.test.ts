import { describe, expect, it } from "vitest";
import { hrefConFiltros, hrefCsvLegajos, leerFiltrosLegajos, leerVistaLegajos } from "./filtros";

describe("leerVistaLegajos", () => {
  it("sin `vista` muestra la lista", () => {
    expect(leerVistaLegajos({})).toBe("lista");
  });

  it("`vista=documentacion` muestra la documentación pendiente", () => {
    expect(leerVistaLegajos({ vista: "documentacion" })).toBe("documentacion");
  });

  it("cualquier otro valor de `vista` cae en la lista", () => {
    expect(leerVistaLegajos({ vista: "inventada" })).toBe("lista");
    expect(leerVistaLegajos({ vista: "" })).toBe("lista");
  });

  it("usa el primer valor cuando `vista` viene repetida", () => {
    expect(leerVistaLegajos({ vista: ["documentacion", "lista"] })).toBe("documentacion");
  });
});

describe("leerFiltrosLegajos", () => {
  it("sin parámetros devuelve un objeto vacío", () => {
    expect(leerFiltrosLegajos({})).toEqual({});
  });

  it("lee q recortado cuando tiene entre 2 y 50 caracteres", () => {
    expect(leerFiltrosLegajos({ q: "  ana  " })).toEqual({ q: "ana" });
  });

  it("q de un carácter no se envía y avisa el mínimo", () => {
    expect(leerFiltrosLegajos({ q: "a" })).toEqual({
      errorQ: "Escriba al menos 2 caracteres.",
    });
  });

  it("q de más de 50 caracteres no se envía y avisa el máximo", () => {
    expect(leerFiltrosLegajos({ q: "a".repeat(51) })).toEqual({
      errorQ: "Use 50 caracteres o menos.",
    });
  });

  it("q de exactamente 50 caracteres es válido", () => {
    const q = "a".repeat(50);
    expect(leerFiltrosLegajos({ q })).toEqual({ q });
  });

  it("q vacío o solo espacios no genera filtro ni error", () => {
    expect(leerFiltrosLegajos({ q: "" })).toEqual({});
    expect(leerFiltrosLegajos({ q: "   " })).toEqual({});
  });

  it("toma el primer valor cuando q viene repetido", () => {
    expect(leerFiltrosLegajos({ q: ["ana", "otro"] })).toEqual({ q: "ana" });
  });

  it("recorta antes de medir: un carácter con espacios también avisa", () => {
    expect(leerFiltrosLegajos({ q: "  a  " })).toEqual({
      errorQ: "Escriba al menos 2 caracteres.",
    });
  });

  it("acepta cada estado de habilitación conocido", () => {
    for (const estadoHabilitacion of ["habilitado", "no_habilitado", "pendiente"] as const) {
      expect(leerFiltrosLegajos({ estadoHabilitacion })).toEqual({ estadoHabilitacion });
    }
  });

  it("descarta un estado desconocido", () => {
    expect(leerFiltrosLegajos({ estadoHabilitacion: "inventado" })).toEqual({});
  });

  it("combina q y estado", () => {
    expect(leerFiltrosLegajos({ q: "ana", estadoHabilitacion: "pendiente" })).toEqual({
      q: "ana",
      estadoHabilitacion: "pendiente",
    });
  });

  it("ignora el cursor aunque venga en la URL", () => {
    expect(leerFiltrosLegajos({ cursor: "abc" })).toEqual({});
  });
});

describe("hrefConFiltros", () => {
  it("sin filtros devuelve la ruta limpia", () => {
    expect(hrefConFiltros({})).toBe("/panel/legajos");
  });

  it("incluye q y estado presentes", () => {
    expect(hrefConFiltros({ q: "ana", estadoHabilitacion: "no_habilitado" })).toBe(
      "/panel/legajos?q=ana&estadoHabilitacion=no_habilitado",
    );
  });

  it("escapa caracteres especiales de q", () => {
    expect(hrefConFiltros({ q: "an maría" })).toBe(
      `/panel/legajos?${new URLSearchParams({ q: "an maría" }).toString()}`,
    );
  });

  it("omite claves vacías", () => {
    expect(hrefConFiltros({ q: undefined, estadoHabilitacion: "habilitado" })).toBe(
      "/panel/legajos?estadoHabilitacion=habilitado",
    );
  });
});

describe("hrefCsvLegajos", () => {
  it("sin filtros apunta a la ruta limpia", () => {
    expect(hrefCsvLegajos({})).toBe("/api/legajos/csv");
  });

  it("lleva los mismos filtros que la lista", () => {
    expect(hrefCsvLegajos({ q: "MP-0", estadoHabilitacion: "no_habilitado" })).toBe(
      "/api/legajos/csv?q=MP-0&estadoHabilitacion=no_habilitado",
    );
  });
});
