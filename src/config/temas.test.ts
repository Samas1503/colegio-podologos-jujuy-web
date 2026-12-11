import { describe, expect, it } from "vitest";
import {
  CLAVE_TEMA,
  IDS_TEMA,
  TEMA_POR_DEFECTO,
  TEMAS,
  cssDeTemas,
  esIdTema,
  scriptTema,
  temaPorId,
} from "@/config/temas";

/** Contraste WCAG 2.x entre dos colores `#rrggbb`. */
function contraste(a: string, b: string) {
  const luminancia = (hex: string) => {
    const [r, g, b] = (hex.slice(1).match(/../g) ?? []).map((h) => {
      const c = parseInt(h, 16) / 255;
      return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
    });
    return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
  };
  const [mayor, menor] = [luminancia(a), luminancia(b)].sort((x, y) => y - x);
  return (mayor! + 0.05) / (menor! + 0.05);
}

const TEXTO = "#14241c";
const TEXTO_SECUNDARIO = "#2c4036";
const BLANCO = "#ffffff";

describe("temas de color", () => {
  it("define un tema por cada id, sin repetir", () => {
    expect(TEMAS.map((tema) => tema.id)).toEqual([...IDS_TEMA]);
    expect(esIdTema(TEMA_POR_DEFECTO)).toBe(true);
    expect(esIdTema("oscuro")).toBe(false);
    expect(temaPorId("carnaval").nombre).toBe("Carnaval");
  });

  describe.each(TEMAS.map((tema) => [tema.nombre, tema] as const))("%s", (_nombre, tema) => {
    it("mantiene el texto del sitio legible sobre su fondo", () => {
      expect(contraste(TEXTO, tema.fondo)).toBeGreaterThanOrEqual(7);
      expect(contraste(TEXTO_SECUNDARIO, tema.fondo)).toBeGreaterThanOrEqual(4.5);
    });

    it.each([0, 1, 2, 3])("el acento %i pasa AA en todos sus usos", (i) => {
      const acento = tema.acentos[i]!;
      expect(contraste(acento.base, acento.contraste)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(acento.degradado, acento.contraste)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(acento.texto, BLANCO)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(acento.texto, tema.fondo)).toBeGreaterThanOrEqual(4.5);
      expect(contraste(acento.texto, acento.suave)).toBeGreaterThanOrEqual(4.5);
    });

    it("usa series de gráfico que se distinguen sobre blanco (3:1)", () => {
      for (const color of tema.graficos) {
        expect(contraste(color, BLANCO)).toBeGreaterThanOrEqual(3);
      }
    });
  });

  it("genera el CSS de cada tema y aplica el de por defecto sin atributo", () => {
    const css = cssDeTemas();
    for (const id of IDS_TEMA) expect(css).toContain(`html[data-tema="${id}"]{`);
    expect(css).toContain(`:root:not([data-tema]),html[data-tema="${TEMA_POR_DEFECTO}"]{`);
    expect(css).toContain("--acento-4-degradado:");
    expect(css).toContain("--grafico-6:");
    expect(css).not.toMatch(/undefined|null/);
  });

  it("el script solo aplica ids conocidos y tolera localStorage bloqueado", () => {
    const script = scriptTema();
    expect(script).toContain(JSON.stringify(CLAVE_TEMA));
    expect(script).toContain(JSON.stringify(IDS_TEMA));
    expect(script).toMatch(/^\(function\(\)\{try\{/);
    expect(script).toContain("catch(e){}");
  });
});
