import { describe, expect, it } from "vitest";
import {
  hayErrores,
  normalizarTelefono,
  validarSolicitud,
  type BorradorSolicitud,
} from "./solicitud";

const base: BorradorSolicitud = {
  nombreCompleto: "Ana Ejemplo",
  email: "persona@ejemplo.invalid",
  telefono: "+540000000000",
  documentos: [{ tipo: "título", detalle: "" }],
};

describe("validarSolicitud", () => {
  it("acepta el ejemplo ficticio de la spec", () => {
    expect(hayErrores(validarSolicitud(base))).toBe(false);
  });

  it("exige nombre de 2 a 200", () => {
    expect(validarSolicitud({ ...base, nombreCompleto: "A" }).nombreCompleto).toBeTruthy();
    expect(validarSolicitud({ ...base, nombreCompleto: "  " }).nombreCompleto).toBeTruthy();
    expect(
      validarSolicitud({ ...base, nombreCompleto: "x".repeat(201) }).nombreCompleto,
    ).toBeTruthy();
  });

  it("exige correo válido de hasta 254", () => {
    expect(validarSolicitud({ ...base, email: "no-es-correo" }).email).toBeTruthy();
    expect(validarSolicitud({ ...base, email: "" }).email).toBeTruthy();
  });

  it("el teléfono normaliza separadores pero nunca agrega el código", () => {
    expect(normalizarTelefono("+54 9 388-000-000")).toBe("+549388000000");
    expect(normalizarTelefono("(+54) 00000000")).toBe("+5400000000");
    // sin el + queda inválido: no se inventa un código de país
    expect(validarSolicitud({ ...base, telefono: "388 0000000" }).telefono).toBeTruthy();
    expect(validarSolicitud({ ...base, telefono: "+54 9 388-000-000" }).telefono).toBeUndefined();
  });

  it("cada fila exige tipo de 2 a 60 y detalle de hasta 300", () => {
    const errores = validarSolicitud({
      ...base,
      documentos: [
        { tipo: "x", detalle: "" },
        { tipo: "título", detalle: "y".repeat(301) },
      ],
    });
    expect(errores.filas?.[0]).toBeTruthy();
    expect(errores.filas?.[1]).toBeTruthy();
  });

  it("limita las filas entre 1 y 10", () => {
    expect(validarSolicitud({ ...base, documentos: [] }).documentos).toBeTruthy();
    const once = {
      ...base,
      documentos: Array.from({ length: 11 }, () => ({ tipo: "título", detalle: "" })),
    };
    expect(validarSolicitud(once).documentos).toBeTruthy();
  });
});
