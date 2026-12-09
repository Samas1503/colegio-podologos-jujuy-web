import { ZONA_HORARIA } from "@/lib/formato";

const partes = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "numeric",
  year: "numeric",
  timeZone: ZONA_HORARIA,
});

const fechaLarga = new Intl.DateTimeFormat("es-AR", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: ZONA_HORARIA,
});

const mesLargo = new Intl.DateTimeFormat("es-AR", {
  month: "long",
  year: "numeric",
  timeZone: ZONA_HORARIA,
});

function aFecha(valor: string | Date | null | undefined) {
  if (!valor) return null;
  const fecha = valor instanceof Date ? valor : new Date(valor);
  return Number.isNaN(fecha.getTime()) ? null : fecha;
}

function claveDia(fecha: Date) {
  const mapa: Record<string, number> = {};
  for (const parte of partes.formatToParts(fecha)) {
    if (parte.type === "day" || parte.type === "month" || parte.type === "year") {
      mapa[parte.type] = Number(parte.value);
    }
  }
  return { dia: mapa.day, mes: mapa.month, anio: mapa.year };
}

/**
 * Rango de fechas en la zona del tenant, para cursos y eventos (RN-3.5):
 * - mismo día: «19 de diciembre de 2026»
 * - mismo mes: «Del 19 al 21 de diciembre de 2026»
 * - distinto mes o año: «Del 19 de diciembre de 2026 al 2 de enero de 2027»
 * Sin fechas devuelve null; si falta una punta usa la que hay.
 */
export function formatearRangoFechas(
  inicioValor: string | Date | null | undefined,
  finValor: string | Date | null | undefined,
): string | null {
  const inicio = aFecha(inicioValor);
  const fin = aFecha(finValor);
  if (!inicio && !fin) return null;
  if (!inicio || !fin) return fechaLarga.format(inicio ?? fin!);

  const a = claveDia(inicio);
  const b = claveDia(fin);
  if (a.dia === b.dia && a.mes === b.mes && a.anio === b.anio) {
    return fechaLarga.format(inicio);
  }
  if (a.mes === b.mes && a.anio === b.anio) {
    return `Del ${a.dia} al ${b.dia} de ${mesLargo.format(inicio)}`;
  }
  return `Del ${fechaLarga.format(inicio)} al ${fechaLarga.format(fin)}`;
}

/**
 * Bajada en texto plano de un cuerpo Markdown: sin marcas crudas (**asteriscos**,
 * encabezados, enlaces) para las tarjetas del listado. No es un renderizador:
 * solo recorta ruido tipográfico.
 */
export function textoPlano(markdown: string | null | undefined): string {
  if (!markdown) return "";
  return markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "")
    .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/^\s{0,3}#{1,6}\s+/gm, "")
    .replace(/(\*\*|__)(.*?)\1/g, "$2")
    .replace(/(\*|_)(.*?)\1/g, "$2")
    .replace(/~~(.*?)~~/g, "$1")
    .replace(/`([^`]*)`/g, "$1")
    .replace(/^\s*>\s?/gm, "")
    .replace(/^\s*[-*+]\s+/gm, "")
    .replace(/^\s*\d+\.\s+/gm, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Recorta un texto plano para usarlo como bajada, cerrando en palabra. */
export function recortar(texto: string, largo = 180): string {
  if (texto.length <= largo) return texto;
  const corte = texto.slice(0, largo);
  const ultimoEspacio = corte.lastIndexOf(" ");
  return `${corte.slice(0, ultimoEspacio > 40 ? ultimoEspacio : largo).trimEnd()}…`;
}
