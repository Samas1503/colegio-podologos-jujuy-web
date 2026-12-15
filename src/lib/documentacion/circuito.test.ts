import { describe, expect, it } from "vitest";
import type { Documento, TipoDocumento } from "@/lib/api/tipos";
import {
  accionesDeRevision,
  esMotivoValido,
  filaActivaDe,
  puedeRePresentar,
  situacionDeTipo,
  textoSituacion,
  tiposPresentables,
  TEXTOS_ESTADO_DOCUMENTO,
  TEXTOS_SITUACION_DOCUMENTO,
} from "./circuito";

const tipo = (id: string, codigo: string, obligatorio = true): TipoDocumento => ({
  id,
  codigo,
  nombre: `Nombre de ${codigo}`,
  obligatorio,
});

const doc = (
  id: string,
  tipoDocumentoId: string,
  estado: Documento["estado"],
  anio: number | null = 2026,
): Documento => ({
  id,
  profesionalId: "p1",
  tipoDocumento: { id: tipoDocumentoId, codigo: "X", nombre: "X" },
  estado,
  anio,
  presentadoEn: "2026-03-10T12:00:00.000Z",
  archivoId: null,
  motivoRevision: null,
  revisadoEn: null,
});

describe("accionesDeRevision", () => {
  it("desde presentado ofrece las tres acciones", () => {
    expect(accionesDeRevision("presentado")).toEqual(["aprobar", "observar", "rechazar"]);
  });

  it("desde aprobado solo se puede corregir hacia observado o rechazado", () => {
    expect(accionesDeRevision("aprobado")).toEqual(["observar", "rechazar"]);
  });

  it("observado y rechazado no tienen acciones de revisión", () => {
    expect(accionesDeRevision("observado")).toEqual([]);
    expect(accionesDeRevision("rechazado")).toEqual([]);
  });
});

describe("puedeRePresentar", () => {
  it("solo filas en revisión u observadas", () => {
    expect(puedeRePresentar("presentado")).toBe(true);
    expect(puedeRePresentar("observado")).toBe(true);
    expect(puedeRePresentar("aprobado")).toBe(false);
    expect(puedeRePresentar("rechazado")).toBe(false);
  });
});

describe("tiposPresentables", () => {
  const tipos = [tipo("t1", "DNI"), tipo("t2", "SEGURO"), tipo("t3", "FOTO", false)];

  it("excluye los tipos con fila activa del año", () => {
    const documentos = [doc("d1", "t1", "presentado"), doc("d2", "t2", "aprobado")];
    expect(tiposPresentables(tipos, documentos).map((t) => t.id)).toEqual(["t3"]);
  });

  it("un tipo solo rechazado vuelve a ser presentable", () => {
    const documentos = [doc("d1", "t1", "rechazado")];
    expect(tiposPresentables(tipos, documentos).map((t) => t.id)).toEqual(["t1", "t2", "t3"]);
  });

  it("un observado no es presentable de nuevo: se corrige sobre la misma fila", () => {
    const documentos = [doc("d1", "t1", "observado")];
    expect(tiposPresentables(tipos, documentos).map((t) => t.id)).toEqual(["t2", "t3"]);
  });

  it("una fila de otro año también bloquea: la cobertura es independiente del año", () => {
    const documentos = [doc("d1", "t1", "aprobado", 2024)];
    expect(tiposPresentables(tipos, documentos).map((t) => t.id)).toEqual(["t2", "t3"]);
  });
});

describe("situacionDeTipo", () => {
  it("deriva la situación del tipo según sus filas", () => {
    expect(situacionDeTipo([], "t1")).toBe("sin_presentar");
    expect(situacionDeTipo([doc("d1", "t1", "presentado")], "t1")).toBe("en_revision");
    expect(situacionDeTipo([doc("d1", "t1", "observado")], "t1")).toBe("observado");
    expect(situacionDeTipo([doc("d1", "t1", "rechazado")], "t1")).toBe("rechazado");
    expect(situacionDeTipo([doc("d1", "t1", "aprobado")], "t1")).toBe("aprobado");
  });

  it("aprobado gana aunque haya un rechazado viejo", () => {
    const documentos = [doc("d1", "t1", "rechazado"), doc("d2", "t1", "aprobado")];
    expect(situacionDeTipo(documentos, "t1")).toBe("aprobado");
  });
});

describe("filaActivaDe", () => {
  it("devuelve la fila activa del tipo y año", () => {
    const observado = doc("d1", "t1", "observado");
    expect(filaActivaDe([observado], "t1")?.id).toBe("d1");
  });

  it("el rechazado no es fila activa", () => {
    expect(filaActivaDe([doc("d1", "t1", "rechazado")], "t1")).toBeUndefined();
  });
});

describe("textos visibles", () => {
  it("estados con el texto exacto de la spec", () => {
    expect(TEXTOS_ESTADO_DOCUMENTO.presentado).toBe("Presentado, en revisión");
    expect(TEXTOS_ESTADO_DOCUMENTO.aprobado).toBe("Aprobado");
    expect(TEXTOS_ESTADO_DOCUMENTO.observado).toBe("Observado");
    expect(TEXTOS_ESTADO_DOCUMENTO.rechazado).toBe("Rechazado");
  });

  it("situaciones con su texto", () => {
    expect(TEXTOS_SITUACION_DOCUMENTO.sin_presentar).toBe("Sin presentar");
    expect(textoSituacion("aprobado")).toBe("Aprobado");
    expect(textoSituacion("en_revision")).toBe("En revisión");
  });
});

describe("esMotivoValido", () => {
  it("de 2 a 500 caracteres sin espacios alrededor", () => {
    expect(esMotivoValido("La imagen está borrosa")).toBe(true);
    expect(esMotivoValido("  ab  ")).toBe(true);
    expect(esMotivoValido("")).toBe(false);
    expect(esMotivoValido(" a ")).toBe(false);
    expect(esMotivoValido("x".repeat(501))).toBe(false);
    expect(esMotivoValido("x".repeat(500))).toBe(true);
  });
});
