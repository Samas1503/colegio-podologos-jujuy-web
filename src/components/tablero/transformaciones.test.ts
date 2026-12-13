import { describe, expect, it } from "vitest";
import {
  datosAltasPorAnio,
  etiquetaDia,
  etiquetaDiaCorta,
  etiquetaMesCorto,
  etiquetaMesLargo,
  fechaDeClaveDia,
  fechaDeClaveMes,
  filasEspecialidades,
  filasFaltantesPorTipo,
  filasLocalidades,
  recientesVisibles,
  segmentosEstadoMatricula,
  seriePorDia,
  seriePorMes,
  seriesActividadesPorMes,
} from "./transformaciones";

describe("etiquetas de mes", () => {
  it("«AAAA-MM» → «dic 26» con año de dos dígitos", () => {
    expect(etiquetaMesCorto("2026-12")).toBe("dic 26");
    expect(etiquetaMesCorto("2027-01")).toBe("ene 27");
  });

  it("«AAAA-MM» → «diciembre de 2026» en la etiqueta larga", () => {
    expect(etiquetaMesLargo("2026-12")).toBe("diciembre de 2026");
  });

  it("una clave inválida devuelve el texto tal cual y null en la fecha", () => {
    expect(fechaDeClaveMes("2026-13")).toBeNull();
    expect(fechaDeClaveMes("cualquier cosa")).toBeNull();
    expect(etiquetaMesCorto("raro")).toBe("raro");
  });
});

describe("etiquetas de día", () => {
  it("«AAAA-MM-DD» → «8 de diciembre» y «8/12»", () => {
    expect(etiquetaDia("2026-12-08")).toBe("8 de diciembre");
    expect(etiquetaDiaCorta("2026-12-08")).toBe("8/12");
  });

  it("rechaza días que no existen en el calendario", () => {
    expect(fechaDeClaveDia("2026-02-31")).toBeNull();
    expect(fechaDeClaveDia("no-fecha")).toBeNull();
    expect(etiquetaDia("no-fecha")).toBe("no-fecha");
  });
});

describe("series temporales", () => {
  it("seriePorMes arma etiquetas largas, cortas y valores alineados", () => {
    const serie = seriePorMes([
      { mes: "2026-11", cantidad: 3 },
      { mes: "2026-12", cantidad: 0 },
    ]);
    expect(serie.etiquetas).toEqual(["noviembre de 2026", "diciembre de 2026"]);
    expect(serie.etiquetasCortas).toEqual(["nov 26", "dic 26"]);
    expect(serie.valores).toEqual([3, 0]);
  });

  it("seriesActividadesPorMes produce dos series en el orden cursos/eventos", () => {
    const { etiquetas, etiquetasCortas, series } = seriesActividadesPorMes([
      { mes: "2026-12", cursos: 2, eventos: 1 },
    ]);
    expect(etiquetas).toEqual(["diciembre de 2026"]);
    expect(etiquetasCortas).toEqual(["dic 26"]);
    expect(series.map((s) => s.nombre)).toEqual(["Cursos", "Eventos"]);
    expect(series[0]!.valores).toEqual([2]);
    expect(series[1]!.valores).toEqual([1]);
  });

  it("seriePorDia usa la clave de día en ambas etiquetas", () => {
    const serie = seriePorDia([{ dia: "2026-12-08", cantidad: 4 }]);
    expect(serie.etiquetas).toEqual(["8 de diciembre"]);
    expect(serie.etiquetasCortas).toEqual(["8/12"]);
    expect(serie.valores).toEqual([4]);
  });
});

describe("segmentos del estado de la matrícula", () => {
  it("usa los colores semánticos de estado, no las series del tema", () => {
    const segmentos = segmentosEstadoMatricula({
      habilitado: 10,
      pendiente: 4,
      noHabilitado: 2,
    });
    expect(segmentos.map((s) => s.etiqueta)).toEqual([
      "Habilitados",
      "Pendientes",
      "No habilitados",
    ]);
    expect(segmentos.map((s) => s.valor)).toEqual([10, 4, 2]);
    expect(segmentos.map((s) => s.color)).toEqual([
      "var(--exito)",
      "var(--advertencia)",
      "var(--error)",
    ]);
  });
});

describe("filas de barras horizontales", () => {
  it("recorta al tope y respeta el orden que manda la API", () => {
    const faltantes = Array.from({ length: 10 }, (_, i) => ({
      tipoDocumentoId: `t${i}`,
      codigo: `C${i}`,
      nombre: `Tipo ${i}`,
      cantidad: 10 - i,
    }));
    const filas = filasFaltantesPorTipo(faltantes);
    expect(filas).toHaveLength(8);
    expect(filas[0]).toEqual({ etiqueta: "Tipo 0", valor: 10 });
    expect(filas.at(-1)).toEqual({ etiqueta: "Tipo 7", valor: 3 });
  });

  it("especialidades y localidades mapean su campo de nombre", () => {
    expect(filasEspecialidades([{ especialidad: "Pie diabético", cantidad: 5 }])).toEqual([
      { etiqueta: "Pie diabético", valor: 5 },
    ]);
    expect(filasLocalidades([{ localidad: "San Salvador de Jujuy", cantidad: 9 }])).toEqual([
      { etiqueta: "San Salvador de Jujuy", valor: 9 },
    ]);
    expect(filasLocalidades([], 10)).toEqual([]);
  });
});

describe("altas por año", () => {
  it("abrevia el año en el eje y conserva la etiqueta completa", () => {
    expect(datosAltasPorAnio([{ anio: 2020, cantidad: 61 }])).toEqual([
      { etiqueta: "Año 2020", etiquetaCorta: "’20", valor: 61 },
    ]);
  });
});

describe("movimientos recientes", () => {
  it("ordena por fecha descendente y recorta", () => {
    const recientes = [
      { id: "a", ocurridoEn: "2026-12-01T10:00:00.000Z" },
      { id: "b", ocurridoEn: "2026-12-03T10:00:00.000Z" },
      { id: "c", ocurridoEn: "2026-12-02T10:00:00.000Z" },
    ].map((r) => ({
      ...r,
      accion: "accion.prueba",
      recursoTipo: null,
      recursoId: null,
      actorRoles: [],
    }));
    const visibles = recientesVisibles(recientes, 2);
    expect(visibles.map((r) => r.id)).toEqual(["b", "c"]);
  });
});
