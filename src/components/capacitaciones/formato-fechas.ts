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

const hora = new Intl.DateTimeFormat("es-AR", {
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
  timeZone: ZONA_HORARIA,
});

const mesCorto = new Intl.DateTimeFormat("es-AR", {
  month: "short",
  timeZone: ZONA_HORARIA,
});

/**
 * Clave de día civil «AAAA-MM-DD» en la zona del tenant, para cruzar contenidos
 * con el calendario (`@internationalized/date` produce la misma cadena).
 */
export function claveDiaIso(valor: string | Date): string {
  const { dia, mes, anio } = claveDia(new Date(valor));
  return `${anio}-${String(mes).padStart(2, "0")}-${String(dia).padStart(2, "0")}`;
}

/**
 * Todas las claves de día entre `inicio` y `fin` (inclusive), en la zona del tenant.
 * Sirve para marcar en el calendario cada día que cubre una actividad de varios días.
 * Si falta `fin`, devuelve solo el día de inicio.
 */
export function clavesDias(inicioValor: string | null, finValor: string | null): string[] {
  const inicio = aFecha(inicioValor);
  const fin = aFecha(finValor);
  if (!inicio && !fin) return [];
  const claves: string[] = [claveDiaIso(inicio ?? fin!)];
  if (!inicio || !fin) return claves;
  // Avanza día a día (48 h de margen por si hay DST) hasta alcanzar la clave final.
  const claveFin = claveDiaIso(fin);
  const cursor = new Date(inicio.getTime());
  for (let i = 0; i < 62; i += 1) {
    cursor.setTime(cursor.getTime() + 24 * 60 * 60 * 1000);
    const clave = claveDiaIso(cursor);
    if (clave >= claveFin) {
      if (clave === claveFin) claves.push(clave);
      return claves;
    }
    if (!claves.includes(clave)) claves.push(clave);
  }
  return claves;
}

/** Día y mes corto para el bloque grande de fecha de las tarjetas: «19» y «DIC». */
export function partesDiaMes(valor: string | Date) {
  const d = aFecha(valor);
  if (!d) return null;
  return {
    dia: String(claveDia(d).dia),
    mes: mesCorto.format(d).replace(".", "").toUpperCase(),
  };
}

/**
 * Rango horario «10:15 – 12:30 h» (o «10:15 h» si solo hay inicio), hora de Jujuy.
 * Si ambas puntas marcan la misma hora se muestra una sola: «06:25 – 06:25 h» no
 * informa nada (pasa cuando inicio y fin coinciden o en actividades de varios días
 * cargadas con la misma hora en ambas puntas).
 * Devuelve null si no hay ninguna punta con hora válida.
 */
export function rangoHorario(
  inicioValor: string | Date | null | undefined,
  finValor: string | Date | null | undefined,
): string | null {
  const inicio = aFecha(inicioValor);
  const fin = aFecha(finValor);
  if (!inicio && !fin) return null;
  if (inicio && fin) {
    const horaInicio = hora.format(inicio);
    const horaFin = hora.format(fin);
    if (horaInicio === horaFin) return `${horaInicio} h`;
    return `${horaInicio} – ${horaFin} h`;
  }
  return `${hora.format(inicio ?? fin!)} h`;
}

/** ¿La actividad abarca más de un día civil? (para el chip «Varios días»). */
export function abarcaVariosDias(
  inicioValor: string | Date | null | undefined,
  finValor: string | Date | null | undefined,
): boolean {
  const inicio = aFecha(inicioValor);
  const fin = aFecha(finValor);
  if (!inicio || !fin) return false;
  return claveDiaIso(inicio) !== claveDiaIso(fin);
}

/** Estado de vigencia de una actividad: define secciones, chips y la destacada. */
export type EstadoActividad = "en-curso" | "proxima" | "terminada";

/**
 * Clasifica una actividad al instante `ahora` (ms). Misma regla que usaban los
 * listados: en curso mientras `inicio <= ahora <= fin` (sin `fin` se la considera
 * vigente hasta que se republica), próxima mientras no haya pasado su `fin`
 * (sin `fin`, se la trata como puntual de un día) y terminada en el resto de los
 * casos — incluidas las actividades sin fecha, que el listado siempre mostró como
 * anteriores.
 */
export function estadoActividad(
  inicioValor: string | Date | null | undefined,
  finValor: string | Date | null | undefined,
  ahora: number,
): EstadoActividad {
  const inicio = aFecha(inicioValor);
  const fin = aFecha(finValor);
  if (
    inicio &&
    inicio.getTime() <= ahora &&
    ahora <= (fin?.getTime() ?? Number.POSITIVE_INFINITY)
  ) {
    return "en-curso";
  }
  if (inicio) {
    const limite = fin ? fin.getTime() : inicio.getTime() + 24 * 60 * 60 * 1000;
    if (limite > ahora) return "proxima";
  }
  return "terminada";
}
