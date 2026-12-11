import { describe, expect, it } from "vitest";
import { aniosParaFiltro, hrefConFiltrosDocumentacion, leerFiltrosDocumentacion } from "./filtros";

describe("leerFiltrosDocumentacion", () => {
  it("devuelve vacío sin parámetros", () => {
    expect(leerFiltrosDocumentacion({})).toEqual({});
  });

  it("lee un año válido", () => {
    expect(leerFiltrosDocumentacion({ anio: "2026" })).toEqual({ anio: 2026 });
  });

  it("descarta años que no son enteros razonables", () => {
    expect(leerFiltrosDocumentacion({ anio: "abc" })).toEqual({});
    expect(leerFiltrosDocumentacion({ anio: "2026.5" })).toEqual({});
    expect(leerFiltrosDocumentacion({ anio: "1999" })).toEqual({});
    expect(leerFiltrosDocumentacion({ anio: "99999" })).toEqual({});
  });

  it("lee el tipo de documento y recorta espacios", () => {
    expect(leerFiltrosDocumentacion({ tipoDocumentoId: "  abc-123  " })).toEqual({
      tipoDocumentoId: "abc-123",
    });
  });

  it("descarta un tipo vacío", () => {
    expect(leerFiltrosDocumentacion({ tipoDocumentoId: "" })).toEqual({});
    expect(leerFiltrosDocumentacion({ tipoDocumentoId: "   " })).toEqual({});
  });

  it("lee un estado de habilitación válido y descarta otros", () => {
    expect(leerFiltrosDocumentacion({ estadoHabilitacion: "habilitado" })).toEqual({
      estadoHabilitacion: "habilitado",
    });
    expect(leerFiltrosDocumentacion({ estadoHabilitacion: "inventado" })).toEqual({});
  });

  it("usa el primer valor cuando el parámetro viene repetido", () => {
    expect(leerFiltrosDocumentacion({ anio: ["2025", "2024"] })).toEqual({ anio: 2025 });
  });
});

describe("hrefConFiltrosDocumentacion", () => {
  it("sin filtros va a la vista de documentación de legajos", () => {
    expect(hrefConFiltrosDocumentacion({})).toBe("/panel/legajos?vista=documentacion");
  });

  it("conserva la vista y las claves presentes", () => {
    expect(hrefConFiltrosDocumentacion({ anio: 2026, estadoHabilitacion: "no_habilitado" })).toBe(
      "/panel/legajos?vista=documentacion&anio=2026&estadoHabilitacion=no_habilitado",
    );
  });
});

describe("aniosParaFiltro", () => {
  it("devuelve el año actual y los cinco anteriores en orden descendente", () => {
    expect(aniosParaFiltro(2026)).toEqual([2026, 2025, 2024, 2023, 2022, 2021]);
  });
});
