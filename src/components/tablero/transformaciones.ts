import type { Estadisticas } from "@/lib/api/tipos";
import type { SerieArea } from "@/components/graficos/grafico-area";
import type { DatoBarra } from "@/components/graficos/grafico-barras";
import type { FilaBarra } from "@/components/graficos/grafico-barras-horizontales";
import type { SegmentoDona } from "@/components/graficos/grafico-dona";

/**
 * Transformaciones puras del tablero: de los agregados de `GET /v1/estadisticas`
 * a las props de los gráficos. Las claves de mes («AAAA-MM») y de día («AAAA-MM-DD»)
 * ya vienen agrupadas en la hora de Jujuy: se formatean como etiquetas en UTC para
 * no re-desplazarlas (un mediodía UTC nunca cambia de día ni de mes en UTC−3).
 */

type Bloque<K extends keyof Estadisticas> = NonNullable<Estadisticas[K]>;

const mesCortoFmt = new Intl.DateTimeFormat("es-AR", {
  month: "short",
  year: "2-digit",
  timeZone: "UTC",
});

const mesLargoFmt = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const diaFmt = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  timeZone: "UTC",
});

/** «AAAA-MM» → Date UTC a mitad de mes. Devuelve null si la clave no es válida. */
export function fechaDeClaveMes(mes: string): Date | null {
  const m = /^(\d{4})-(\d{2})$/.exec(mes);
  if (!m) return null;
  const numeroMes = Number(m[2]);
  if (numeroMes < 1 || numeroMes > 12) return null;
  return new Date(Date.UTC(Number(m[1]), numeroMes - 1, 15));
}

/** «AAAA-MM-DD» → Date UTC a mediodía. Devuelve null si la clave no es válida. */
export function fechaDeClaveDia(dia: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dia);
  if (!m) return null;
  const fecha = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3]), 12));
  // Rechaza fechas que el constructor desborda (2026-02-31 → marzo).
  if (Number(m[3]) !== fecha.getUTCDate() || Number(m[2]) !== fecha.getUTCMonth() + 1) {
    return null;
  }
  return fecha;
}

/** «AAAA-MM» → «dic 26» (mes corto y año de dos dígitos, en español). */
export function etiquetaMesCorto(mes: string): string {
  const fecha = fechaDeClaveMes(mes);
  return fecha ? mesCortoFmt.format(fecha) : mes;
}

/** «AAAA-MM» → «diciembre de 2026» (etiqueta completa para lectores de pantalla). */
export function etiquetaMesLargo(mes: string): string {
  const fecha = fechaDeClaveMes(mes);
  return fecha ? mesLargoFmt.format(fecha) : mes;
}

/** «AAAA-MM-DD» → «8 de diciembre». */
export function etiquetaDia(dia: string): string {
  const fecha = fechaDeClaveDia(dia);
  return fecha ? diaFmt.format(fecha) : dia;
}

/** «AAAA-MM-DD» → «8/12» (etiqueta corta del eje). */
export function etiquetaDiaCorta(dia: string): string {
  const fecha = fechaDeClaveDia(dia);
  return fecha ? `${fecha.getUTCDate()}/${fecha.getUTCMonth() + 1}` : dia;
}

/** Serie temporal: etiqueta completa para lectores y corta para el eje. */
export type SerieTemporal = {
  etiquetas: string[];
  etiquetasCortas: string[];
  valores: number[];
};

/** `emitidasPorMes` («AAAA-MM», cantidad) → etiquetas y valores para el gráfico de área. */
export function seriePorMes(filas: readonly { mes: string; cantidad: number }[]): SerieTemporal {
  return {
    etiquetas: filas.map((fila) => etiquetaMesLargo(fila.mes)),
    etiquetasCortas: filas.map((fila) => etiquetaMesCorto(fila.mes)),
    valores: filas.map((fila) => fila.cantidad),
  };
}

/** `actividadesPorMes` → etiquetas compartidas y dos series (cursos y eventos). */
export function seriesActividadesPorMes(filas: Bloque<"contenidos">["actividadesPorMes"]): {
  etiquetas: string[];
  etiquetasCortas: string[];
  series: SerieArea[];
} {
  return {
    etiquetas: filas.map((fila) => etiquetaMesLargo(fila.mes)),
    etiquetasCortas: filas.map((fila) => etiquetaMesCorto(fila.mes)),
    series: [
      {
        nombre: "Cursos",
        color: "var(--grafico-2)",
        valores: filas.map((fila) => fila.cursos),
      },
      {
        nombre: "Eventos",
        color: "var(--grafico-3)",
        valores: filas.map((fila) => fila.eventos),
      },
    ],
  };
}

/** `porDia` («AAAA-MM-DD», cantidad) → etiquetas y valores del gráfico de actividad. */
export function seriePorDia(filas: readonly { dia: string; cantidad: number }[]): SerieTemporal {
  return {
    etiquetas: filas.map((fila) => etiquetaDia(fila.dia)),
    etiquetasCortas: filas.map((fila) => etiquetaDiaCorta(fila.dia)),
    valores: filas.map((fila) => fila.cantidad),
  };
}

/**
 * Estado de la matrícula para la dona. Colores semánticos fijos, los mismos criterios
 * que `EstadoHabilitacionInsignia` (verde habilitado, ámbar pendiente, rojo no habilitado).
 */
export function segmentosEstadoMatricula(
  porEstado: Bloque<"legajos">["porEstado"],
): SegmentoDona[] {
  return [
    { etiqueta: "Habilitados", valor: porEstado.habilitado, color: "var(--exito)" },
    { etiqueta: "Pendientes", valor: porEstado.pendiente, color: "var(--advertencia)" },
    { etiqueta: "No habilitados", valor: porEstado.noHabilitado, color: "var(--error)" },
  ];
}

/** Top `tope` de tipos de documento con más faltantes, como filas de barras horizontales. */
export function filasFaltantesPorTipo(
  faltantes: Bloque<"documentacion">["faltantesPorTipo"],
  tope = 8,
): FilaBarra[] {
  return faltantes.slice(0, tope).map((f) => ({ etiqueta: f.nombre, valor: f.cantidad }));
}

/** Top `tope` de especialidades declaradas, como filas de barras horizontales. */
export function filasEspecialidades(
  especialidades: Bloque<"legajos">["especialidades"],
  tope = 8,
): FilaBarra[] {
  return especialidades
    .slice(0, tope)
    .map((e) => ({ etiqueta: e.especialidad, valor: e.cantidad }));
}

/** Top `tope` de localidades de atención, como filas de barras horizontales. */
export function filasLocalidades(
  localidades: Bloque<"legajos">["porLocalidad"],
  tope = 10,
): FilaBarra[] {
  return localidades.slice(0, tope).map((l) => ({ etiqueta: l.localidad, valor: l.cantidad }));
}

/** Altas por año → barras verticales; el eje abrevia el año («’20»). */
export function datosAltasPorAnio(altas: Bloque<"legajos">["altasPorAnio"]): DatoBarra[] {
  return altas.map((a) => ({
    etiqueta: `Año ${a.anio}`,
    etiquetaCorta: `’${String(a.anio).slice(-2)}`,
    valor: a.cantidad,
  }));
}

/** Los `tope` movimientos más recientes primero (por `ocurridoEn` descendente). */
export function recientesVisibles(
  recientes: Bloque<"actividad">["recientes"],
  tope = 8,
): Bloque<"actividad">["recientes"] {
  return [...recientes].sort((a, b) => b.ocurridoEn.localeCompare(a.ocurridoEn)).slice(0, tope);
}
