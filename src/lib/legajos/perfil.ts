import type { Formacion, FormacionPublica, PerfilPublico, TipoFormacion } from "@/lib/api/tipos";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";

/**
 * Selección explícita de campos públicos: aunque la API devolviera DNI, fecha de
 * nacimiento, contacto, especialidades o identificadores de documentos, acá se copian
 * campo por campo solo los que puede ver el público. Nunca usar spread sobre la respuesta.
 */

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

function itemsDe(lista: unknown): Registro[] {
  return Array.isArray(lista) ? lista.filter(esRegistro) : [];
}

/**
 * Enum de la reunión 2026-12-13 (RN-1.21 del backend). Los valores heredados se toleran
 * en la ventana de migración: `titulo` migra a `diploma`; `certificacion` y lo
 * desconocido van a `otro`, porque no se puede suponer una especialización.
 */
function tipoFormacionDe(valor: unknown): TipoFormacion {
  if (valor === "especializacion" || valor === "diploma" || valor === "curso" || valor === "otro") {
    return valor;
  }
  if (valor === "titulo") return "diploma";
  return "otro";
}

/** Normaliza un ítem de la lista plana del backend; null si no tiene la forma mínima. */
export function formacionItemDe(valor: unknown): Formacion | null {
  if (!esRegistro(valor)) return null;
  const id = textoOUndefined(valor.id);
  const titulo = textoOUndefined(valor.titulo) ?? textoOUndefined(valor.nombre);
  if (!id || !titulo) return null;
  return {
    id,
    tipo: tipoFormacionDe(valor.tipo),
    titulo,
    institucion: textoOUndefined(valor.institucion) ?? "",
    fecha: textoONulo(valor.fecha),
    anio: numeroONulo(valor.anio),
    horas: numeroONulo(valor.horas),
    detalle: textoONulo(valor.detalle),
    documentoId: textoONulo(valor.documentoId),
    tieneRespaldo:
      typeof valor.tieneRespaldo === "boolean" ? valor.tieneRespaldo : valor.documentoId != null,
    estadoValidacion: valor.estadoValidacion === "validada" ? "validada" : "pendiente",
    validadaEn: textoONulo(valor.validadaEn),
  };
}

/** El backend runtime devuelve la formación como lista plana discriminada por `tipo`. */
export function formacionInternaDe(valor: unknown): Formacion[] {
  return itemsDe(valor)
    .map(formacionItemDe)
    .filter((item): item is Formacion => item !== null);
}

/**
 * Versión pública: sin `documentoId` ni estado de validación (el backend solo expone
 * ítems validados; el adaptador descarta las claves igual, por defensa).
 */
export function formacionPublicaDe(valor: unknown): FormacionPublica[] {
  return formacionInternaDe(valor).map((item) => {
    const { documentoId, estadoValidacion, validadaEn, ...publica } = item;
    void documentoId;
    void estadoValidacion;
    void validadaEn;
    return publica;
  });
}

/**
 * Copia campo por campo solo lo público: id, nombreCompleto, fotoUrl, matricula,
 * estadoHabilitacion y formación pública. Descarta cualquier otra cosa que venga en la
 * respuesta (dni, fechaNacimiento, telefono, email, domicilio, datosPersonales,
 * documentoId, lugarAtencion, especialidades, datos...). Devuelve null si la respuesta
 * no tiene la forma mínima esperada.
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
    formacion: formacionPublicaDe(respuesta.formacion),
  };
}

const ORDEN_TIPO: Record<TipoFormacion, number> = {
  especializacion: 0,
  diploma: 1,
  curso: 2,
  otro: 3,
};

type ItemOrdenable = {
  tipo: TipoFormacion;
  fecha: string | null;
  anio: number | null;
  titulo: string;
};

function claveDeFecha(item: ItemOrdenable): number {
  if (item.fecha) {
    const tiempo = Date.parse(item.fecha);
    if (!Number.isNaN(tiempo)) return tiempo;
  }
  // El año solo se ordena como el 1 de enero de ese año.
  if (item.anio != null) return Date.UTC(item.anio, 0, 1);
  return Number.NEGATIVE_INFINITY;
}

/**
 * Orden de exhibición de la reunión (RN-1.21): primero especializaciones, después
 * diplomas, cursos y otros; dentro de cada tipo por fecha descendente con nulos al
 * final y desempate por título. Estable y sin mutar la entrada.
 */
export function ordenarFormacion<T extends ItemOrdenable>(items: readonly T[]): T[] {
  return items
    .map((item, indice) => ({ item, indice }))
    .sort(
      (a, b) =>
        ORDEN_TIPO[a.item.tipo] - ORDEN_TIPO[b.item.tipo] ||
        claveDeFecha(b.item) - claveDeFecha(a.item) ||
        a.item.titulo.localeCompare(b.item.titulo, "es") ||
        a.indice - b.indice,
    )
    .map(({ item }) => item);
}

/**
 * Título de base del profesional para la cabecera del perfil y la credencial: el diploma
 * de año más antiguo (los diplomas sin año van después); null si no hay diplomas cargados.
 */
export function tituloPrincipal(
  formacion:
    | readonly { tipo: TipoFormacion; titulo: string; anio: number | null }[]
    | null
    | undefined,
): string | null {
  const diplomas = (formacion ?? []).filter((item) => item.tipo === "diploma");
  if (diplomas.length === 0) return null;
  const ordenados = [...diplomas].sort(
    (a, b) => (a.anio ?? Number.POSITIVE_INFINITY) - (b.anio ?? Number.POSITIVE_INFINITY),
  );
  return ordenados[0]?.titulo ?? null;
}
