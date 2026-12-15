import { describe, expect, it } from "vitest";
import { textoEventoActividad, TEXTO_EVENTO_DESCONOCIDO } from "./actividad";

describe("textoEventoActividad", () => {
  it("traduce los eventos de la lista blanca a texto claro", () => {
    expect(textoEventoActividad("documento.presentar")).toBe("Se presentó documentación");
    expect(textoEventoActividad("documento.aprobar")).toBe("Se aprobó un documento");
    expect(textoEventoActividad("credencial.emitir")).toBe("Se emitió una credencial");
    expect(textoEventoActividad("formacion.validar")).toBe("Se validó una formación");
    expect(textoEventoActividad("legajo.crear")).toBe("Se creó un legajo");
  });

  it("lo desconocido sale genérico sin inventar datos", () => {
    expect(textoEventoActividad("otra.cosa")).toBe(TEXTO_EVENTO_DESCONOCIDO);
    expect(textoEventoActividad("")).toBe(TEXTO_EVENTO_DESCONOCIDO);
  });

  it("ningún texto expone actor, IP ni diff", () => {
    for (const tipo of Object.keys({
      "legajo.crear": 1,
      "documento.presentar": 1,
      "credencial.emitir": 1,
    })) {
      const texto = textoEventoActividad(tipo);
      expect(texto).not.toMatch(/usuario|ip|actor|diff/i);
    }
  });
});
