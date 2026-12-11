import { describe, expect, it } from "vitest";
import {
  hrefEdicionSitioPublico,
  hrefNuevoSitioPublico,
  hrefSitioPublico,
  leerTipoContenido,
  leerTipoSitioPublico,
  primerParametro,
} from "./sitio-publico";

describe("primerParametro", () => {
  it("devuelve el valor suelto tal cual", () => {
    expect(primerParametro("curso")).toBe("curso");
    expect(primerParametro(undefined)).toBeUndefined();
  });

  it("usa el primer valor cuando el parámetro viene repetido", () => {
    expect(primerParametro(["evento", "curso"])).toBe("evento");
  });
});

describe("leerTipoContenido", () => {
  it("lee cada tipo del contrato", () => {
    for (const tipo of ["curso", "evento", "autoridad", "legislacion"] as const) {
      expect(leerTipoContenido({ tipo })).toBe(tipo);
    }
  });

  it("descarta tipos desconocidos o vacíos", () => {
    expect(leerTipoContenido({ tipo: "noticia" })).toBeUndefined();
    expect(leerTipoContenido({ tipo: "" })).toBeUndefined();
    expect(leerTipoContenido({})).toBeUndefined();
  });
});

describe("leerTipoSitioPublico", () => {
  it("sin `tipo` abre la pestaña de cursos", () => {
    expect(leerTipoSitioPublico({})).toBe("curso");
  });

  it("lee la pestaña pedida", () => {
    expect(leerTipoSitioPublico({ tipo: "legislacion" })).toBe("legislacion");
  });

  it("un tipo inválido cae en cursos", () => {
    expect(leerTipoSitioPublico({ tipo: "otro" })).toBe("curso");
  });
});

describe("hrefSitioPublico", () => {
  it("arma la URL de la pestaña", () => {
    expect(hrefSitioPublico("curso")).toBe("/panel/sitio-publico?tipo=curso");
    expect(hrefSitioPublico("autoridad")).toBe("/panel/sitio-publico?tipo=autoridad");
  });

  it("conserva la pestaña en la vista de eliminados", () => {
    expect(hrefSitioPublico("evento", { eliminados: true })).toBe(
      "/panel/sitio-publico?tipo=evento&eliminados=1",
    );
  });
});

describe("hrefNuevoSitioPublico", () => {
  it("sin tipo apunta al alta general", () => {
    expect(hrefNuevoSitioPublico()).toBe("/panel/sitio-publico/nuevo");
  });

  it("con tipo conserva la pestaña de origen", () => {
    expect(hrefNuevoSitioPublico("evento")).toBe("/panel/sitio-publico/nuevo?tipo=evento");
  });
});

describe("hrefEdicionSitioPublico", () => {
  it("arma la URL de edición por id", () => {
    expect(hrefEdicionSitioPublico("80000000-0000-4000-8000-000000000003")).toBe(
      "/panel/sitio-publico/80000000-0000-4000-8000-000000000003",
    );
  });
});
