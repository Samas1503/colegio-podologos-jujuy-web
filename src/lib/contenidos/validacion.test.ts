import { describe, expect, it } from "vitest";
import {
  fechaLocalAIso,
  isoAFechaLocal,
  validarBorrador,
  type BorradorContenido,
} from "./validacion";

const base: BorradorContenido = {
  tipo: "curso",
  titulo: "Curso de prueba",
  cuerpo: "Texto en **Markdown**.",
  inicioLocal: "",
  finLocal: "",
  abiertoOtrasProvincias: false,
};

describe("validarBorrador", () => {
  it("acepta un borrador válido", () => {
    expect(validarBorrador(base)).toEqual({});
  });

  it("exige título", () => {
    expect(validarBorrador({ ...base, titulo: "  " }).titulo).toBe("El título es obligatorio.");
  });

  it("exige al menos 2 caracteres en el título", () => {
    expect(validarBorrador({ ...base, titulo: "a" }).titulo).toBe(
      "El título necesita al menos 2 caracteres.",
    );
  });

  it("rechaza títulos de más de 200 caracteres", () => {
    expect(validarBorrador({ ...base, titulo: "x".repeat(201) }).titulo).toBe(
      "El título no puede superar los 200 caracteres.",
    );
  });

  it("rechaza cuerpo de más de 20.000 caracteres", () => {
    expect(validarBorrador({ ...base, cuerpo: "x".repeat(20_001) }).cuerpo).toBeTruthy();
  });

  it.each(["<script>alert(1)</script>", "antes <iframe src=x>", "mira javascript:alert(1)"])(
    "rechaza HTML peligroso: %s",
    (cuerpo) => {
      expect(validarBorrador({ ...base, cuerpo }).cuerpo).toBe(
        "El cuerpo no puede incluir HTML peligroso (script, iframe o javascript:).",
      );
    },
  );

  it("rechaza inicio posterior a fin", () => {
    const errores = validarBorrador({
      ...base,
      inicioLocal: "2026-03-10T18:00",
      finLocal: "2026-03-10T09:00",
    });
    expect(errores.inicio).toBe("La fecha de inicio no puede ser posterior a la fecha de fin.");
  });

  it("acepta inicio igual a fin", () => {
    const errores = validarBorrador({
      ...base,
      inicioLocal: "2026-03-10T18:00",
      finLocal: "2026-03-10T18:00",
    });
    expect(errores.inicio).toBeUndefined();
  });

  it("rechaza abierto a otras provincias en autoridad", () => {
    const errores = validarBorrador({ ...base, tipo: "autoridad", abiertoOtrasProvincias: true });
    expect(errores.abiertoOtrasProvincias).toBeTruthy();
  });

  it("acepta abierto a otras provincias en evento", () => {
    expect(
      validarBorrador({ ...base, tipo: "evento", abiertoOtrasProvincias: true })
        .abiertoOtrasProvincias,
    ).toBeUndefined();
  });

  it("rechaza tipo inválido", () => {
    expect(validarBorrador({ ...base, tipo: "inventado" }).tipo).toBeTruthy();
  });
});

describe("conversión de fechas (Jujuy, UTC−3)", () => {
  it("convierte datetime-local de Jujuy a ISO UTC sumando 3 horas", () => {
    expect(fechaLocalAIso("2026-03-10T18:30")).toBe("2026-03-10T21:30:00.000Z");
  });

  it("cruza de día cuando la suma desborda", () => {
    expect(fechaLocalAIso("2026-03-10T22:00")).toBe("2026-03-11T01:00:00.000Z");
  });

  it("devuelve null con formato inválido", () => {
    expect(fechaLocalAIso("no es una fecha")).toBeNull();
    expect(fechaLocalAIso("")).toBeNull();
  });

  it("convierte ISO UTC a datetime-local de Jujuy restando 3 horas", () => {
    expect(isoAFechaLocal("2026-03-10T21:30:00.000Z")).toBe("2026-03-10T18:30");
  });

  it("es simétrica", () => {
    const local = "2026-12-01T09:15";
    expect(isoAFechaLocal(fechaLocalAIso(local)!)).toBe(local);
  });

  it("devuelve cadena vacía con ISO inválido", () => {
    expect(isoAFechaLocal("basura")).toBe("");
  });
});
