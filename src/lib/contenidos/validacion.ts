import type { TipoContenido } from "@/lib/api/tipos";
import { TIPOS_CONTENIDO } from "@/lib/api/tipos";

/**
 * Validación del borrador del formulario de contenidos con las mismas reglas del backend
 * (spec etapa 3 §5 y §8): título de 2 a 200, cuerpo Markdown de hasta 20.000 caracteres sin
 * `<script`, `<iframe` ni `javascript:`, inicio no posterior a fin y `abiertoOtrasProvincias`
 * solo en cursos y eventos. El backend vuelve a validar; acá adelantamos los errores en español.
 */

export const HTML_PELIGROSO = /<script|<iframe|javascript:/i;

export const LIMITE_CUERPO = 20_000;

export type ErroresContenido = Partial<
  Record<"tipo" | "titulo" | "cuerpo" | "inicio" | "fin" | "abiertoOtrasProvincias", string>
>;

export type BorradorContenido = {
  tipo: string;
  titulo: string;
  cuerpo: string;
  /** Fechas en formato `datetime-local` (hora de Jujuy). Cadena vacía si no se cargó. */
  inicioLocal: string;
  finLocal: string;
  abiertoOtrasProvincias: boolean;
};

export function validarBorrador(borrador: BorradorContenido): ErroresContenido {
  const errores: ErroresContenido = {};

  if (!TIPOS_CONTENIDO.includes(borrador.tipo as TipoContenido)) {
    errores.tipo = "Elija un tipo de contenido.";
  }

  const titulo = borrador.titulo.trim();
  if (titulo.length === 0) {
    errores.titulo = "El título es obligatorio.";
  } else if (titulo.length < 2) {
    errores.titulo = "El título necesita al menos 2 caracteres.";
  } else if (borrador.titulo.length > 200) {
    errores.titulo = "El título no puede superar los 200 caracteres.";
  }

  if (borrador.cuerpo.length > LIMITE_CUERPO) {
    errores.cuerpo = "El cuerpo no puede superar los 20.000 caracteres.";
  } else if (HTML_PELIGROSO.test(borrador.cuerpo)) {
    errores.cuerpo = "El cuerpo no puede incluir HTML peligroso (script, iframe o javascript:).";
  }

  // Las dos fechas están en la misma zona (Jujuy), así que se comparan como texto ISO local.
  if (borrador.inicioLocal && borrador.finLocal && borrador.inicioLocal > borrador.finLocal) {
    errores.inicio = "La fecha de inicio no puede ser posterior a la fecha de fin.";
  }

  if (borrador.abiertoOtrasProvincias && borrador.tipo !== "curso" && borrador.tipo !== "evento") {
    errores.abiertoOtrasProvincias =
      "Solo los cursos y eventos pueden estar abiertos a otras provincias.";
  }

  return errores;
}

/** Jujuy es UTC−3 todo el año (sin horario de verano). */
const DESFASE_JUJUY_MS = 3 * 60 * 60 * 1000;

/**
 * Convierte un valor `datetime-local` (hora de Jujuy) a ISO UTC para la API.
 * Devuelve null si el formato no es el esperado.
 */
export function fechaLocalAIso(valor: string): string | null {
  const coincidencia = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(valor.trim());
  if (!coincidencia) return null;
  const [, anio, mes, dia, hora, minuto] = coincidencia;
  // UTC = hora local + 3 h (Jujuy, UTC−3). Date.UTC resuelve los desbordes de hora y día.
  const fecha = new Date(
    Date.UTC(Number(anio), Number(mes) - 1, Number(dia), Number(hora) + 3, Number(minuto)),
  );
  return Number.isNaN(fecha.getTime()) ? null : fecha.toISOString();
}

/** Convierte un ISO UTC de la API a valor `datetime-local` en hora de Jujuy. */
export function isoAFechaLocal(iso: string): string {
  const fecha = new Date(iso);
  if (Number.isNaN(fecha.getTime())) return "";
  const local = new Date(fecha.getTime() - DESFASE_JUJUY_MS);
  const p = (n: number) => String(n).padStart(2, "0");
  return `${local.getUTCFullYear()}-${p(local.getUTCMonth() + 1)}-${p(local.getUTCDate())}T${p(
    local.getUTCHours(),
  )}:${p(local.getUTCMinutes())}`;
}

export const ETIQUETA_TIPO_CONTENIDO: Record<TipoContenido, string> = {
  curso: "Curso",
  evento: "Evento",
  autoridad: "Autoridad",
  legislacion: "Legislación",
};

/** Nombre del tipo para los mensajes de feedback («Curso publicado.», «Contenido publicado.»). */
export const NOMBRE_TIPO_CONTENIDO: Record<TipoContenido, string> = {
  curso: "Curso",
  evento: "Evento",
  autoridad: "Contenido",
  legislacion: "Contenido",
};

export const ETIQUETA_NUEVO_CONTENIDO: Record<TipoContenido, string> = {
  curso: "Nuevo curso",
  evento: "Nuevo evento",
  autoridad: "Nueva autoridad",
  legislacion: "Nueva legislación",
};

export const esTipoCapacitacion = (tipo: TipoContenido) => tipo === "curso" || tipo === "evento";
