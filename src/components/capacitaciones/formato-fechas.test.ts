import { describe, expect, it } from "vitest";
import { formatearRangoFechas, recortar, textoPlano } from "./formato-fechas";

describe("formatearRangoFechas", () => {
  it("devuelve null sin fechas", () => {
    expect(formatearRangoFechas(null, null)).toBeNull();
  });

  it("fecha única cuando inicio y fin son el mismo día", () => {
    expect(formatearRangoFechas("2026-12-19T13:00:00.000Z", "2026-12-19T23:00:00.000Z")).toBe(
      "19 de diciembre de 2026",
    );
  });

  it("rango del mismo mes: «Del 19 al 21 de diciembre de 2026»", () => {
    expect(formatearRangoFechas("2026-12-19T13:00:00.000Z", "2026-12-21T13:00:00.000Z")).toBe(
      "Del 19 al 21 de diciembre de 2026",
    );
  });

  it("rango de meses distintos lleva ambas fechas completas", () => {
    expect(formatearRangoFechas("2026-12-19T13:00:00.000Z", "2027-01-02T13:00:00.000Z")).toBe(
      "Del 19 de diciembre de 2026 al 2 de enero de 2027",
    );
  });

  it("usa la zona de Jujuy: un instante UTC de medianoche cae el día anterior", () => {
    // 2026-12-20T01:00:00Z es todavía 19 de diciembre en Jujuy (UTC-3).
    expect(formatearRangoFechas("2026-12-20T01:00:00.000Z", null)).toBe("19 de diciembre de 2026");
  });

  it("ignora valores inválidos", () => {
    expect(formatearRangoFechas("no-es-fecha", null)).toBeNull();
  });
});

describe("textoPlano", () => {
  it("saca las marcas de énfasis y encabezados", () => {
    expect(textoPlano("## Título\n\nCurso **ficticio** de *actualización*.")).toBe(
      "Título Curso ficticio de actualización.",
    );
  });

  it("conserva el texto de los enlaces sin la URL", () => {
    expect(textoPlano("[Fuente oficial](https://ejemplo.invalid/ley)")).toBe("Fuente oficial");
  });

  it("devuelve cadena vacía sin cuerpo", () => {
    expect(textoPlano(null)).toBe("");
  });
});

describe("recortar", () => {
  it("no corta textos cortos", () => {
    expect(recortar("Corto.")).toBe("Corto.");
  });

  it("corta en palabra y cierra con puntos suspensivos", () => {
    const largo = "palabra ".repeat(40).trim();
    const resultado = recortar(largo, 60);
    expect(resultado.endsWith("…")).toBe(true);
    expect(resultado.length).toBeLessThanOrEqual(62);
  });
});
