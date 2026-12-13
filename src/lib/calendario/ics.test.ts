import { describe, expect, it } from "vitest";
import {
  escaparTextoIcs,
  fechaIcs,
  generarIcs,
  nombreArchivoIcs,
  plegarLineaIcs,
} from "./ics";

const AHORA = new Date("2026-12-10T15:00:00.000Z");

const BASE = {
  id: "80000000-0000-4000-8000-000000000003",
  titulo: "Curso de pie diabético",
  inicio: "2026-12-19T13:30:00.000Z",
  dominio: "127.0.0.1:3100",
  ahora: AHORA,
};

function lineasDe(ics: string) {
  // El archivo termina en CRLF: el último elemento del split queda vacío.
  return ics.split("\r\n").filter((l, i, arr) => !(l === "" && i === arr.length - 1));
}

/** Líneas lógicas: junta las continuaciones que arrancan con espacio. */
function lineasLogicas(ics: string) {
  const logicas: string[] = [];
  for (const linea of lineasDe(ics)) {
    if (linea.startsWith(" ")) logicas[logicas.length - 1] += linea.slice(1);
    else logicas.push(linea);
  }
  return logicas;
}

describe("fechaIcs", () => {
  it("formatea en UTC con la forma AAAAMMDDTHHMMSSZ", () => {
    expect(fechaIcs(new Date("2026-12-19T13:30:45.000Z"))).toBe("20261219T133045Z");
  });
});

describe("escaparTextoIcs", () => {
  it("escapa barra invertida, punto y coma, coma y saltos", () => {
    expect(escaparTextoIcs("a;b,c\\d\ne")).toBe("a\\;b\\,c\\\\d\\ne");
  });
});

describe("plegarLineaIcs", () => {
  it("no corta líneas de 75 octetos o menos", () => {
    const linea = "a".repeat(75);
    expect(plegarLineaIcs(linea)).toBe(linea);
  });

  it("pliega a 75 octetos con continuación de espacio", () => {
    const resultado = plegarLineaIcs("a".repeat(76));
    expect(resultado).toBe(`${"a".repeat(75)}\r\n a`);
  });

  it("cada línea física queda en 75 octetos o menos", () => {
    const resultado = plegarLineaIcs("a".repeat(200));
    for (const linea of resultado.split("\r\n")) {
      expect(new TextEncoder().encode(linea).length).toBeLessThanOrEqual(75);
    }
  });

  it("no parte un carácter multibyte al plegar", () => {
    // 74 ascii + «á» (2 octetos): la «á» debe pasar a la continuación.
    const resultado = plegarLineaIcs(`${"a".repeat(74)}áb`);
    expect(resultado).toBe(`${"a".repeat(74)}\r\n áb`);
  });
});

describe("generarIcs", () => {
  it("genera un VEVENT completo con DTSTART, DTEND, DTSTAMP, UID, SUMMARY y URL", () => {
    const ics = generarIcs({
      ...BASE,
      fin: "2026-12-19T15:30:00.000Z",
      url: "http://127.0.0.1:3100/cursos/80000000-0000-4000-8000-000000000003",
    });
    expect(ics).not.toBeNull();
    const lineas = lineasLogicas(ics!);
    expect(lineas).toContain("BEGIN:VCALENDAR");
    expect(lineas).toContain("VERSION:2.0");
    expect(lineas).toContain("BEGIN:VEVENT");
    expect(lineas).toContain("DTSTART:20261219T133000Z");
    expect(lineas).toContain("DTEND:20261219T153000Z");
    expect(lineas).toContain("DTSTAMP:20261210T150000Z");
    expect(lineas).toContain(
      "UID:80000000-0000-4000-8000-000000000003@127.0.0.1:3100",
    );
    expect(lineas).toContain("SUMMARY:Curso de pie diabético");
    expect(lineas).toContain(
      "URL:http://127.0.0.1:3100/cursos/80000000-0000-4000-8000-000000000003",
    );
    expect(lineas).toContain("END:VEVENT");
    expect(lineas[lineas.length - 1]).toBe("END:VCALENDAR");
  });

  it("sin fin usa duración de 1 hora desde el inicio (decisión documentada)", () => {
    const ics = generarIcs(BASE)!;
    expect(lineasLogicas(ics)).toContain("DTEND:20261219T143000Z");
  });

  it("fin anterior al inicio también cae en la duración de 1 hora", () => {
    const ics = generarIcs({ ...BASE, fin: "2026-12-19T12:00:00.000Z" })!;
    expect(lineasLogicas(ics)).toContain("DTEND:20261219T143000Z");
  });

  it("sin inicio devuelve null (el botón no se muestra)", () => {
    expect(generarIcs({ ...BASE, inicio: null })).toBeNull();
    expect(generarIcs({ ...BASE, inicio: "no-es-fecha" })).toBeNull();
  });

  it("escapa caracteres especiales en SUMMARY y DESCRIPTION", () => {
    const ics = generarIcs({
      ...BASE,
      titulo: "Jornada, sede central; salón \"A\"",
      descripcion: "Primera línea.\nSegunda, con coma; y punto y coma.",
    })!;
    const logicas = lineasLogicas(ics);
    expect(logicas).toContain('SUMMARY:Jornada\\, sede central\\; salón "A"');
    expect(logicas).toContain(
      "DESCRIPTION:Primera línea.\\nSegunda\\, con coma\\; y punto y coma.",
    );
  });

  it("recorta la descripción a 500 caracteres", () => {
    const ics = generarIcs({ ...BASE, descripcion: "x".repeat(600) })!;
    const descripcion = lineasLogicas(ics).find((l) => l.startsWith("DESCRIPTION:"))!;
    expect(descripcion.length).toBe("DESCRIPTION:".length + 500);
  });

  it("sin descripción ni URL no emite esas propiedades", () => {
    const ics = generarIcs(BASE)!;
    const logicas = lineasLogicas(ics);
    expect(logicas.some((l) => l.startsWith("DESCRIPTION:"))).toBe(false);
    expect(logicas.some((l) => l.startsWith("URL:"))).toBe(false);
  });

  it("termina en CRLF y ninguna línea física supera 75 octetos", () => {
    const ics = generarIcs({
      ...BASE,
      titulo: "Título larguísimo con muchas letras para forzar el plegado de la línea",
      descripcion: "Descripción también larga " + "con texto repetido ".repeat(10),
      url: "http://127.0.0.1:3100/cursos/80000000-0000-4000-8000-000000000003",
    })!;
    expect(ics.endsWith("\r\n")).toBe(true);
    for (const linea of lineasDe(ics)) {
      expect(new TextEncoder().encode(linea).length).toBeLessThanOrEqual(75);
    }
  });
});

describe("nombreArchivoIcs", () => {
  it("genera un slug sin tildes ni símbolos", () => {
    expect(nombreArchivoIcs("Curso de pie diabético")).toBe("curso-de-pie-diabetico.ics");
    expect(nombreArchivoIcs("  Jornada: Ñandú — edición 2026!  ")).toBe(
      "jornada-nandu-edicion-2026.ics",
    );
  });

  it("sin texto útil cae en «evento.ics»", () => {
    expect(nombreArchivoIcs("***")).toBe("evento.ics");
  });
});
