import { describe, expect, it } from "vitest";
import { CLASES_ACENTO, acentoPorIndice } from "@/lib/tema/acentos";

describe("acentos del tema", () => {
  it("rota los cuatro acentos, también con índices negativos", () => {
    expect([0, 1, 2, 3, 4, 7].map(acentoPorIndice)).toEqual([1, 2, 3, 4, 1, 4]);
    expect(acentoPorIndice(-1)).toBe(4);
  });

  it("cada acento usa solo sus propias clases", () => {
    for (const n of [1, 2, 3, 4] as const) {
      for (const clase of Object.values(CLASES_ACENTO[n])) expect(clase).toContain(`acento-${n}`);
    }
  });
});
