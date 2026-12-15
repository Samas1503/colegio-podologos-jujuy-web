import { describe, expect, it } from "vitest";
import { entradasDeDatos, humanizarClave, textoDePrimitivo } from "@/lib/legajos/datos";

describe("humanizarClave", () => {
  it("separa camelCase y empieza en mayúscula", () => {
    expect(humanizarClave("fechaDeIngreso")).toBe("Fecha de ingreso");
  });

  it("separa snake_case y kebab-case", () => {
    expect(humanizarClave("titulo_profesional")).toBe("Titulo profesional");
    expect(humanizarClave("tipo-de-sangre")).toBe("Tipo de sangre");
  });

  it("conserva las siglas en mayúsculas", () => {
    expect(humanizarClave("numeroDNI")).toBe("Numero DNI");
    expect(humanizarClave("CUIT")).toBe("CUIT");
  });

  it("una sola palabra queda con inicial mayúscula", () => {
    expect(humanizarClave("especialidades")).toBe("Especialidades");
  });
});

describe("textoDePrimitivo", () => {
  it("nulos y vacíos son «Sin dato»", () => {
    expect(textoDePrimitivo(null)).toBe("Sin dato");
    expect(textoDePrimitivo(undefined)).toBe("Sin dato");
    expect(textoDePrimitivo("")).toBe("Sin dato");
  });

  it("booleanos como Sí/No", () => {
    expect(textoDePrimitivo(true)).toBe("Sí");
    expect(textoDePrimitivo(false)).toBe("No");
  });

  it("números con formato es-AR", () => {
    expect(textoDePrimitivo(1234567)).toBe((1234567).toLocaleString("es-AR"));
    expect(textoDePrimitivo(0)).toBe("0");
  });

  it("fechas ISO se formatean sin correrse de día", () => {
    expect(textoDePrimitivo("2020-03-01")).toContain("2020");
    expect(textoDePrimitivo("2020-03-01")).toContain("marzo");
    expect(textoDePrimitivo("2020-03-01")).not.toContain("febrero");
    expect(textoDePrimitivo("2026-11-20T15:30:00.000Z")).toContain("2026");
  });

  it("textos que no son fecha quedan iguales", () => {
    expect(textoDePrimitivo("persona@ejemplo.invalid")).toBe("persona@ejemplo.invalid");
    expect(textoDePrimitivo("00000000")).toBe("00000000");
    expect(textoDePrimitivo("+540000000000")).toBe("+540000000000");
  });
});

describe("entradasDeDatos", () => {
  it("oculta las claves que empiezan con _", () => {
    const entradas = entradasDeDatos({ _origen: "planilla-ficticia", nombre: "Ana" });
    expect(entradas).toHaveLength(1);
    expect(entradas[0].clave).toBe("nombre");
  });

  it("ordena por etiqueta en español de forma estable", () => {
    const entradas = entradasDeDatos({ zebra: 1, agua: 2, ñandu: 3, arbol: 4 });
    const etiquetas = entradas.map((e) => e.etiqueta);
    expect(etiquetas).toEqual(["Agua", "Arbol", "Ñandu", "Zebra"]);
  });

  it("planilla de ejemplo completa", () => {
    const entradas = entradasDeDatos({
      fechaDeIngreso: "2020-03-01",
      titulo_profesional: "Podólogo",
      observaciones: null,
      aceptaTurnosEnLinea: true,
      especialidades: ["Pie diabético", "Ortesis"],
      domicilio: { localidad: "Localidad Ficticia", codigoPostal: "0000" },
      _origen: "planilla-ficticia",
    });
    expect(entradas.some((e) => e.clave === "_origen")).toBe(false);
    const porClave = Object.fromEntries(entradas.map((e) => [e.clave, e]));
    expect(porClave.fechaDeIngreso.etiqueta).toBe("Fecha de ingreso");
    expect(porClave.fechaDeIngreso.valor).toMatchObject({ tipo: "texto" });
    expect(porClave.observaciones.valor).toEqual({ tipo: "texto", texto: "Sin dato" });
    expect(porClave.aceptaTurnosEnLinea.valor).toEqual({ tipo: "texto", texto: "Sí" });
    // RN-3.22/ADR 0011: la clave inerte no se humaniza ni se muestra en ninguna superficie.
    expect(porClave.especialidades).toBeUndefined();
    expect(porClave.domicilio.valor.tipo).toBe("subentradas");
  });

  it("anida objetos como subentradas humanizadas", () => {
    const entradas = entradasDeDatos({ domicilio: { codigoPostal: "0000", localidad: "X" } });
    const sub = entradas[0].valor;
    if (sub.tipo !== "subentradas") throw new Error("se esperaba subentradas");
    expect(sub.entradas.map((e) => e.etiqueta)).toEqual(["Codigo postal", "Localidad"]);
  });

  it("respeta la profundidad máxima de 3", () => {
    const profundo = { a: { b: { c: { d: "fondo" } } } };
    const nivel1 = entradasDeDatos(profundo);
    const nivel2 = nivel1[0].valor;
    if (nivel2.tipo !== "subentradas") throw new Error("nivel 2");
    const nivel3 = nivel2.entradas[0].valor;
    if (nivel3.tipo !== "subentradas") throw new Error("nivel 3");
    // En el tercer nivel el objeto ya no se expande: queda como texto.
    expect(nivel3.entradas[0].valor.tipo).toBe("texto");
  });

  it("arreglos de primitivos con formato", () => {
    const entradas = entradasDeDatos({ anios: [2020, 2026], activo: [true, null] });
    expect(entradas[0].valor).toEqual({ tipo: "lista", items: ["Sí", "Sin dato"] });
    const anios = entradas.find((e) => e.clave === "anios");
    expect(anios?.valor).toEqual({
      tipo: "lista",
      items: [(2020).toLocaleString("es-AR"), (2026).toLocaleString("es-AR")],
    });
  });

  it("objeto vacío no produce entradas", () => {
    expect(entradasDeDatos({})).toEqual([]);
  });
});
