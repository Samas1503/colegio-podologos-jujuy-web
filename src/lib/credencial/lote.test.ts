import { describe, expect, it } from "vitest";
import {
  COLUMNAS_HOJA,
  conReintento429,
  espejarFilas,
  mapearEnParalelo,
  paginar,
  PIEZAS_POR_HOJA,
} from "./lote";
import { ErrorApi } from "@/lib/api/errores";

describe("paginar", () => {
  it("corta en hojas de 10 y deja la última con el resto", () => {
    const items = Array.from({ length: 23 }, (_, i) => i);
    const hojas = paginar(items);
    expect(hojas.map((h) => h.length)).toEqual([10, 10, 3]);
    expect(hojas.flat()).toEqual(items);
  });

  it("una lista vacía no produce hojas", () => {
    expect(paginar([])).toEqual([]);
  });
});

describe("espejarFilas", () => {
  it("invierte cada fila de dos sin moverla de lugar", () => {
    expect(espejarFilas([1, 2, 3, 4, 5])).toEqual([2, 1, 4, 3, 5]);
  });

  it("una fila completa de 10 piezas queda espejada por pares", () => {
    const hoja = Array.from({ length: PIEZAS_POR_HOJA }, (_, i) => i + 1);
    expect(espejarFilas(hoja, COLUMNAS_HOJA)).toEqual([2, 1, 4, 3, 6, 5, 8, 7, 10, 9]);
  });
});

describe("mapearEnParalelo", () => {
  it("preserva el orden y respeta el máximo de promesas simultáneas", async () => {
    let activas = 0;
    let maxima = 0;
    const items = Array.from({ length: 12 }, (_, i) => i);
    const resultado = await mapearEnParalelo(items, 4, async (n) => {
      activas += 1;
      maxima = Math.max(maxima, activas);
      await new Promise((resolver) => setTimeout(resolver, 1));
      activas -= 1;
      return n * 2;
    });
    expect(resultado).toEqual(items.map((n) => n * 2));
    expect(maxima).toBeLessThanOrEqual(4);
  });
});

describe("conReintento429", () => {
  it("reintenta ante un 429 y devuelve el resultado", async () => {
    let llamadas = 0;
    const resultado = await conReintento429(async () => {
      llamadas += 1;
      if (llamadas < 3) throw new ErrorApi(429, "/v1/x");
      return "listo";
    });
    expect(resultado).toBe("listo");
    expect(llamadas).toBe(3);
  });

  it("no reintenta otros errores", async () => {
    let llamadas = 0;
    await expect(
      conReintento429(async () => {
        llamadas += 1;
        throw new ErrorApi(500, "/v1/x");
      }),
    ).rejects.toThrow();
    expect(llamadas).toBe(1);
  });
});
