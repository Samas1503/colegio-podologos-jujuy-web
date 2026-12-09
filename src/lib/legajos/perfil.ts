import type { Formacion, FormacionPublica, PerfilPublico } from "@/lib/api/tipos";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";

/**
 * Selección explícita de campos públicos (adenda §7.1): aunque la API devolviera
 * DNI, fecha de nacimiento, contacto o identificadores de documentos, acá se copian
 * campo por campo solo los que puede ver el público. Nunca usar spread sobre la respuesta.
 */

/** Ítem de formación unificado para la línea de tiempo y las tarjetas. */
export type ItemFormacion = {
  tipo: "titulo" | "certificacion" | "curso";
  titulo: string;
  institucion: string;
  anio: number | null;
  fecha: string | null;
  horas?: number | null;
  detalle?: string | null;
  respaldoDocumental: boolean;
};

type Registro = Record<string, unknown>;

function esRegistro(valor: unknown): valor is Registro {
  return typeof valor === "object" && valor !== null;
}

function textoONulo(valor: unknown): string | null {
  return typeof valor === "string" && valor.length > 0 ? valor : null;
}

function numeroONulo(valor: unknown): number | null {
  return typeof valor === "number" && Number.isFinite(valor) ? valor : null;
}

function textoOUndefined(valor: unknown): string | undefined {
  return typeof valor === "string" && valor.length > 0 ? valor : undefined;
}

/** El respaldo nunca expone el id del documento: solo si el Colegio registró uno. */
function respaldoDe(item: Registro): boolean {
  if (typeof item.respaldoDocumental === "boolean") return item.respaldoDocumental;
  return item.documentoId != null;
}

function itemsDe(lista: unknown): Registro[] {
  return Array.isArray(lista) ? lista.filter(esRegistro) : [];
}

function formacionPublicaDe(valor: unknown): FormacionPublica {
  const origen = esRegistro(valor) ? valor : {};
  return {
    titulos: itemsDe(origen.titulos).map((t) => ({
      id: textoOUndefined(t.id) ?? "",
      titulo: textoOUndefined(t.titulo) ?? "",
      institucion: textoOUndefined(t.institucion) ?? "",
      anio: numeroONulo(t.anio),
      respaldoDocumental: respaldoDe(t),
    })),
    certificaciones: itemsDe(origen.certificaciones).map((c) => ({
      id: textoOUndefined(c.id) ?? "",
      nombre: textoOUndefined(c.nombre) ?? "",
      institucion: textoOUndefined(c.institucion) ?? "",
      fecha: textoONulo(c.fecha),
      anio: numeroONulo(c.anio),
      detalle: textoONulo(c.detalle),
      respaldoDocumental: respaldoDe(c),
    })),
    cursos: itemsDe(origen.cursos).map((c) => ({
      id: textoOUndefined(c.id) ?? "",
      nombre: textoOUndefined(c.nombre) ?? "",
      institucion: textoOUndefined(c.institucion) ?? "",
      fecha: textoONulo(c.fecha),
      horas: numeroONulo(c.horas),
      respaldoDocumental: respaldoDe(c),
    })),
  };
}

/**
 * Copia campo por campo solo lo público: id, nombreCompleto, fotoUrl, matricula,
 * estadoHabilitacion, especialidades y formación pública. Descarta cualquier otra
 * cosa que venga en la respuesta (dni, fechaNacimiento, telefono, email, domicilio,
 * datosPersonales, documentoId, lugarAtencion, datos...). Devuelve null si la
 * respuesta no tiene la forma mínima esperada.
 */
export function aPerfilPublico(respuesta: unknown): PerfilPublico | null {
  if (!esRegistro(respuesta)) return null;
  const id = textoOUndefined(respuesta.id);
  const nombreCompleto = textoOUndefined(respuesta.nombreCompleto);
  const matricula = textoOUndefined(respuesta.matricula);
  if (!id || !nombreCompleto || !matricula || !esEstadoHabilitacion(respuesta.estadoHabilitacion)) {
    return null;
  }
  return {
    id,
    nombreCompleto,
    fotoUrl: textoONulo(respuesta.fotoUrl),
    matricula,
    estadoHabilitacion: respuesta.estadoHabilitacion,
    especialidades: Array.isArray(respuesta.especialidades)
      ? respuesta.especialidades.filter((e): e is string => typeof e === "string")
      : [],
    formacion: formacionPublicaDe(respuesta.formacion),
  };
}

function claveDeFecha(item: ItemFormacion): number {
  if (item.fecha) {
    const tiempo = Date.parse(item.fecha);
    if (!Number.isNaN(tiempo)) return tiempo;
  }
  // El año solo se ordena como el 1 de enero de ese año.
  if (item.anio != null) return Date.UTC(item.anio, 0, 1);
  return Number.NEGATIVE_INFINITY;
}

/**
 * Une títulos, certificaciones y cursos en una sola lista ordenada por fecha
 * descendente (por fecha exacta si hay, si no por año; los ítems sin fecha van al
 * final). Acepta la formación interna (`Formacion`: el respaldo sale de `documentoId`)
 * y la pública (`FormacionPublica`: `respaldoDocumental`). El orden es estable:
 * a igual fecha se respeta títulos, certificaciones y cursos, y dentro el orden original.
 */
export function formacionUnificada(formacion: Formacion | FormacionPublica): ItemFormacion[] {
  const items: ItemFormacion[] = [];
  for (const t of formacion.titulos ?? []) {
    const registro = t as unknown as Registro;
    items.push({
      tipo: "titulo",
      titulo: t.titulo,
      institucion: t.institucion,
      anio: t.anio,
      fecha: null,
      respaldoDocumental: respaldoDe(registro),
    });
  }
  for (const c of formacion.certificaciones ?? []) {
    const registro = c as unknown as Registro;
    items.push({
      tipo: "certificacion",
      titulo: c.nombre,
      institucion: c.institucion,
      anio: c.anio,
      fecha: c.fecha,
      detalle: c.detalle,
      respaldoDocumental: respaldoDe(registro),
    });
  }
  for (const curso of formacion.cursos ?? []) {
    const registro = curso as unknown as Registro;
    items.push({
      tipo: "curso",
      titulo: curso.nombre,
      institucion: curso.institucion,
      anio: null,
      fecha: curso.fecha,
      horas: curso.horas,
      respaldoDocumental: respaldoDe(registro),
    });
  }
  return items
    .map((item, indice) => ({ item, indice }))
    .sort((a, b) => claveDeFecha(b.item) - claveDeFecha(a.item) || a.indice - b.indice)
    .map(({ item }) => item);
}
