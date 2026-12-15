import { describe, expect, it } from "vitest";
import type { Archivo, Documento } from "@/lib/api/tipos";
import { actividadDeLegajo, fechaRelativa } from "./actividad";

const ahora = new Date("2026-12-08T15:00:00.000Z");

function documento(id: string, nombre: string, presentadoEn: string | null): Documento {
  return {
    id,
    profesionalId: "p1",
    tipoDocumento: { id: "t1", codigo: "TITULO", nombre },
    estado: "presentado",
    anio: 2026,
    presentadoEn,
    archivoId: null,
    motivoRevision: null,
    revisadoEn: null,
  };
}

function archivo(id: string, contexto: Archivo["contexto"], creadoEn: string): Archivo {
  return {
    id,
    contexto,
    entidadTipo: "profesional",
    entidadId: "p1",
    nombreOriginal: `archivo-${id}.png`,
    mimeType: "image/png",
    extension: "png",
    tamanoBytes: 100,
    sha256: "x",
    urlContenido: `/api/archivos/${id}/contenido`,
    creadoEn,
    actualizadoEn: creadoEn,
  };
}

describe("fechaRelativa", () => {
  it("dice «hoy» para una fecha del mismo día", () => {
    // 15:00 UTC = 12:00 en Jujuy (UTC-3), mismo día de calendario.
    expect(fechaRelativa("2026-12-08T10:00:00.000Z", ahora)).toBe("hoy");
  });

  it("dice «ayer» para el día anterior", () => {
    expect(fechaRelativa("2026-12-07T23:00:00.000Z", ahora)).toBe("ayer");
  });

  it("dice «hace N días» entre 2 y 6 días", () => {
    expect(fechaRelativa("2026-12-05T12:00:00.000Z", ahora)).toBe("hace 3 días");
    expect(fechaRelativa("2026-12-02T12:00:00.000Z", ahora)).toBe("hace 6 días");
  });

  it("muestra la fecha larga a partir de una semana", () => {
    expect(fechaRelativa("2026-12-01T12:00:00.000Z", ahora)).toBe("1 de diciembre de 2026");
    expect(fechaRelativa("2025-03-10T12:00:00.000Z", ahora)).toBe("10 de marzo de 2025");
  });

  it("no rompe con valores inválidos o vacíos", () => {
    expect(fechaRelativa(null, ahora)).toBe("");
    expect(fechaRelativa("no-es-fecha", ahora)).toBe("");
  });
});

describe("actividadDeLegajo", () => {
  it("junta documentos, credencial y archivos ordenados de más nuevo a más viejo", () => {
    const items = actividadDeLegajo({
      documentos: [documento("d1", "Copia del título", "2026-12-01T12:00:00.000Z")],
      emitidaEn: "2026-12-03T12:00:00.000Z",
      archivos: [archivo("a1", "profesionales/foto", "2026-12-05T12:00:00.000Z")],
    });
    expect(items.map((item) => item.icono)).toEqual(["foto", "credencial", "documento"]);
  });

  it("ignora documentos sin fecha de presentación", () => {
    const items = actividadDeLegajo({ documentos: [documento("d1", "Foto carnet", null)] });
    expect(items).toEqual([]);
  });

  it("rotula la foto del profesional como «Foto actualizada»", () => {
    const items = actividadDeLegajo({
      archivos: [archivo("a1", "profesionales/foto", "2026-12-05T12:00:00.000Z")],
    });
    expect(items[0]?.titulo).toBe("Foto actualizada");
  });

  it("rotula otros archivos con su nombre original", () => {
    const items = actividadDeLegajo({
      archivos: [archivo("a1", "documentos/legajo", "2026-12-05T12:00:00.000Z")],
    });
    expect(items[0]?.titulo).toBe("Archivo subido: archivo-a1.png");
    expect(items[0]?.icono).toBe("archivo");
  });

  it("respeta el límite pedido", () => {
    const items = actividadDeLegajo({
      documentos: [
        documento("d1", "Uno", "2026-12-07T12:00:00.000Z"),
        documento("d2", "Dos", "2026-12-06T12:00:00.000Z"),
        documento("d3", "Tres", "2026-12-05T12:00:00.000Z"),
      ],
      limite: 2,
    });
    expect(items).toHaveLength(2);
    expect(items[0]?.titulo).toContain("Uno");
  });

  it("tolera listas nulas o ausentes", () => {
    expect(actividadDeLegajo({})).toEqual([]);
    expect(actividadDeLegajo({ documentos: null, archivos: null })).toEqual([]);
  });
});
