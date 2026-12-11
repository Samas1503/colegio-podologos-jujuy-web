import { describe, expect, it } from "vitest";
import type { Profesional } from "@/lib/api/tipos";
import { BOM_CSV, celdaCsv, ENCABEZADO_CSV, filaCsv, legajosACsv } from "./csv";

function profesional(
  nombreCompleto: string,
  matricula: string,
  estadoHabilitacion: Profesional["estadoHabilitacion"],
): Profesional {
  return {
    id: "30000000-0000-4000-8000-000000000001",
    nombreCompleto,
    matricula,
    estadoHabilitacion,
  };
}

describe("celdaCsv", () => {
  it("deja el texto simple sin comillas", () => {
    expect(celdaCsv("Ana Ejemplo")).toBe("Ana Ejemplo");
    expect(celdaCsv("MP-0001")).toBe("MP-0001");
  });

  it("encierra entre comillas una celda con el separador", () => {
    expect(celdaCsv("Pérez; Juan")).toBe('"Pérez; Juan"');
  });

  it("duplica las comillas internas", () => {
    expect(celdaCsv('Alias "Po"')).toBe('"Alias ""Po"""');
  });

  it("encierra celdas con saltos de línea", () => {
    expect(celdaCsv("línea\notra")).toBe('"línea\notra"');
  });

  it.each(["=SUMA(1)", "+1", "-10", "@cmd", "\t=cmd"])(
    "prefija con ' una celda que empieza como fórmula (%j)",
    (valor) => {
      const celda = celdaCsv(valor);
      expect(celda).toBe(`'${valor}`);
    },
  );

  it("prefija y además encierra una fórmula que empieza con retorno de carro", () => {
    // El `\r` también obliga a las comillas: suelto cortaría la fila del CSV.
    expect(celdaCsv("\r=cmd")).toBe('"\'\r=cmd"');
  });

  it("no pone el prefijo cuando el carácter peligroso no es el primero", () => {
    expect(celdaCsv("A=B")).toBe("A=B");
  });

  it("aplica el prefijo y además las comillas cuando hacen falta", () => {
    expect(celdaCsv('=A;"B"')).toBe('"\'=A;""B"""');
  });
});

describe("filaCsv", () => {
  it("une con punto y coma", () => {
    expect(filaCsv(["Ana", "MP-1", "Habilitado"])).toBe("Ana;MP-1;Habilitado");
  });
});

describe("legajosACsv", () => {
  it("empieza con el BOM y el encabezado pedido", () => {
    const csv = legajosACsv([]);
    expect(csv).toBe(`${BOM_CSV}${ENCABEZADO_CSV}\r\n`);
    expect(csv.startsWith(BOM_CSV)).toBe(true);
  });

  it("escribe una línea por legajo con la etiqueta humana del estado", () => {
    const csv = legajosACsv([
      profesional("Ana Ejemplo", "MP-0001", "habilitado"),
      profesional("Juan Prueba", "MP-0002", "no_habilitado"),
      profesional("Mara Modelo", "MP-0003", "pendiente"),
    ]);
    const lineas = csv.replace(BOM_CSV, "").split("\r\n");
    expect(lineas[0]).toBe("Nombre;Matrícula;Estado de habilitación");
    expect(lineas[1]).toBe("Ana Ejemplo;MP-0001;Habilitado");
    expect(lineas[2]).toBe("Juan Prueba;MP-0002;No habilitado");
    expect(lineas[3]).toBe("Mara Modelo;MP-0003;Pendiente de revisión");
    expect(lineas[4]).toBe("");
  });

  it("neutraliza un nombre que parece fórmula", () => {
    const csv = legajosACsv([profesional("=HYPERLINK()", "MP-9", "habilitado")]);
    expect(csv).toContain("'=HYPERLINK()");
  });
});
