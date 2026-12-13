/**
 * Generador de archivos `.ics` (RFC 5545) para «Agregar a mi calendario».
 * Función pura: la fecha actual entra por parámetro para que el test sea determinista.
 *
 * Decisiones:
 * - `DTSTART`/`DTEND` siempre en UTC con la forma `AAAAMMDDTHHMMSSZ`.
 * - Sin `fin`, el evento dura 1 hora desde `inicio` (las actividades del sitio son
 *   puntuales y el contrato no marca eventos de día completo). Documentado en ics.test.ts.
 * - `UID` estable por contenido: `<id>@<dominio>`; así el mismo evento se reconoce
 *   al volver a descargarlo.
 * - Líneas plegadas a 75 octetos UTF-8 con CRLF + espacio, como exige el estándar.
 */

export type EventoIcs = {
  /** Id del contenido: queda en el UID. */
  id: string;
  titulo: string;
  /** ISO 8601 con hora (la API manda UTC). Obligatorio: sin inicio no hay evento. */
  inicio: string | null;
  fin?: string | null;
  /** Descripción ya en texto plano (sin Markdown); se recorta a 500 caracteres. */
  descripcion?: string | null;
  /** URL absoluta del detalle público (propiedad URL). */
  url?: string;
  /** Dominio del sitio para el UID, p. ej. `podologosjujuy.org.ar` o `127.0.0.1:3100`. */
  dominio?: string;
  /** Instante de generación para `DTSTAMP`; por defecto `new Date()`. */
  ahora?: Date;
};

const DURACION_POR_DEFECTO_MS = 60 * 60 * 1000; // 1 hora cuando no hay fin
const LIMITE_DESCRIPCION = 500;
const LIMITE_OCTETOS = 75;

function aFecha(valor: string | null | undefined): Date | null {
  if (!valor) return null;
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

/** `2026-12-19T13:30:00.000Z` → `20261219T133000Z`. */
export function fechaIcs(fecha: Date): string {
  const p = (n: number) => String(n).padStart(2, "0");
  return (
    `${fecha.getUTCFullYear()}${p(fecha.getUTCMonth() + 1)}${p(fecha.getUTCDate())}` +
    `T${p(fecha.getUTCHours())}${p(fecha.getUTCMinutes())}${p(fecha.getUTCSeconds())}Z`
  );
}

/** Escapado de texto RFC 5545 §3.3.11: `\`, `;`, `,` y saltos de línea. */
export function escaparTextoIcs(texto: string): string {
  return texto
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r\n|\r|\n/g, "\\n");
}

/**
 * Pliega una línea a 75 octetos UTF-8: la continuación va en una línea nueva
 * que empieza con un espacio (por eso entran 74 octetos por continuación).
 * Nunca corta un carácter multibyte por la mitad.
 */
export function plegarLineaIcs(linea: string): string {
  const partes: string[] = [];
  let actual = "";
  let octetos = 0;
  let limite = LIMITE_OCTETOS; // la primera línea no lleva el espacio inicial
  const codificador = new TextEncoder();
  for (const caracter of linea) {
    const largo = codificador.encode(caracter).length;
    if (octetos + largo > limite) {
      partes.push(actual);
      actual = "";
      octetos = 0;
      limite = LIMITE_OCTETOS - 1; // continuaciones: un octeto lo gasta el espacio
    }
    actual += caracter;
    octetos += largo;
  }
  partes.push(actual);
  return partes.join("\r\n ");
}

/**
 * Genera el `.ics` de una actividad. Devuelve null si no hay `inicio` válido:
 * el llamador no muestra el botón en ese caso.
 */
export function generarIcs(evento: EventoIcs): string | null {
  const inicio = aFecha(evento.inicio);
  if (!inicio) return null;

  const fin = aFecha(evento.fin);
  // Sin fin: actividad puntual de una hora (ver encabezado del archivo).
  const finEfectivo =
    fin && fin.getTime() > inicio.getTime()
      ? fin
      : new Date(inicio.getTime() + DURACION_POR_DEFECTO_MS);

  const ahora = evento.ahora ?? new Date();
  const dominio = evento.dominio ?? "podologosjujuy.example";
  const descripcion = (evento.descripcion ?? "").trim().slice(0, LIMITE_DESCRIPCION);

  const lineas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Colegio de Podologos de Jujuy//Sitio//ES",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${evento.id}@${dominio}`,
    `DTSTAMP:${fechaIcs(ahora)}`,
    `DTSTART:${fechaIcs(inicio)}`,
    `DTEND:${fechaIcs(finEfectivo)}`,
    `SUMMARY:${escaparTextoIcs(evento.titulo)}`,
    ...(descripcion ? [`DESCRIPTION:${escaparTextoIcs(descripcion)}`] : []),
    ...(evento.url ? [`URL:${evento.url}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lineas.map(plegarLineaIcs).join("\r\n") + "\r\n";
}

/**
 * Nombre del archivo descargado: minúsculas sin tildes ni símbolos,
 * p. ej. «Curso de pie diabético» → `curso-de-pie-diabetico.ics`.
 */
export function nombreArchivoIcs(titulo: string): string {
  const slug = titulo
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
  return `${slug || "evento"}.ics`;
}
