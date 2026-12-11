import { describe, expect, it } from "vitest";
import { formatearFecha, formatearFechaCorta, formatearFechaHora } from "./formato";

describe("formatearFechaHora", () => {
  it("devuelve fecha larga y hora unidas con coma, sin «a las» ni AM/PM", () => {
    // 2026-12-20T22:01:00Z son las 19:01 del 20 de diciembre en Jujuy (UTC-3).
    expect(formatearFechaHora("2026-12-20T22:01:00.000Z")).toBe("20 de diciembre de 2026, 19:01 h");
  });

  it("usa la zona de Jujuy: un instante UTC de madrugada cae el día anterior", () => {
    expect(formatearFechaHora("2026-12-20T01:00:00.000Z")).toBe("19 de diciembre de 2026, 22:00 h");
  });

  it("devuelve null ante valores vacíos o inválidos", () => {
    expect(formatearFechaHora(null)).toBeNull();
    expect(formatearFechaHora("no-es-fecha")).toBeNull();
  });
});

describe("formatearFecha y formatearFechaCorta", () => {
  it("fecha larga sin hora", () => {
    expect(formatearFecha("2026-12-20T22:01:00.000Z")).toBe("20 de diciembre de 2026");
  });

  it("fecha corta dd/mm/aaaa", () => {
    expect(formatearFechaCorta("2026-12-20T22:01:00.000Z")).toBe("20/12/2026");
  });
});
