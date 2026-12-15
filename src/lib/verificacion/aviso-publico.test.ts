import { describe, expect, it } from "vitest";
import {
  INTRODUCCION_VERIFICACION,
  PASOS_VERIFICACION,
  RENGLON_LEY,
  RECORDATORIO_RESULTADO,
  AVISO_PADRON,
  REFERENCIA_PADRON,
} from "./aviso-publico";

describe("aviso de verificación pública (RN-3.21)", () => {
  it("los cuatro pasos son los exactos de la spec", () => {
    expect(PASOS_VERIFICACION).toHaveLength(4);
    expect(PASOS_VERIFICACION[0]).toBe("Pida al profesional su credencial del Colegio.");
    expect(PASOS_VERIFICACION[3]).toBe("Si tiene dudas, busque la matrícula en el padrón público.");
  });

  it("la introducción es la exacta", () => {
    expect(INTRODUCCION_VERIFICACION).toBe(
      "La verificación es pública, gratuita y no exige registrarse.",
    );
  });

  it("el renglón de ley usa la plantilla con el número configurable", () => {
    expect(RENGLON_LEY).toBe(
      "El Colegio fue creado por la Ley N.º 5784/18 de la Provincia de Jujuy.",
    );
  });

  it("los textos auxiliares no inventan datos", () => {
    expect(RECORDATORIO_RESULTADO).toContain("padrón público");
    expect(AVISO_PADRON).toContain("escanee el QR");
    expect(REFERENCIA_PADRON).toContain("padrón público");
  });
});
