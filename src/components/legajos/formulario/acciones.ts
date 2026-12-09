"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
import { ETIQUETAS_CACHE } from "@/lib/api/publico-servidor";
import type { ProfesionalAlta, ProfesionalCambios } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";
import { MENSAJE_SIN_PERMISO } from "@/components/estados/estado-sin-permiso";
import {
  armarDatosAdenda,
  normalizarMatricula,
  validarBorradorLegajo,
  type BorradorLegajo,
  type ErroresLegajo,
} from "@/lib/legajos/validacion-alta";

/**
 * El éxito no vuelve al formulario: redirige a la ficha. Solo se devuelve estado en error,
 * con los errores por campo en español y el requestId para el resumen.
 */
export type EstadoFormularioLegajo = {
  ok: false;
  mensaje: string;
  errores?: ErroresLegajo;
  requestId?: string | null;
};

const MENSAJE_ERROR_GUARDADO =
  "No pudimos guardar el legajo. Conserve lo escrito, revise su conexión y vuelva a enviarlo.";
const MENSAJE_MATRICULA_DUPLICADA = "Ya existe un legajo con esa matrícula.";

function leerBorrador(formData: FormData): BorradorLegajo {
  const texto = (clave: string) => String(formData.get(clave) ?? "");
  return {
    nombreCompleto: texto("nombreCompleto"),
    matricula: texto("matricula"),
    estadoHabilitacion: texto("estadoHabilitacion"),
    nombre: texto("nombre"),
    apellido: texto("apellido"),
    fechaAltaMatricula: texto("fechaAltaMatricula"),
    especialidades: texto("especialidades"),
    lugarAtencion: texto("lugarAtencion"),
  };
}

function errorDeGuardado(error: unknown): EstadoFormularioLegajo {
  if (esErrorApi(error) && error.codigo === "MATRICULA_DUPLICADA") {
    return {
      ok: false,
      mensaje: "Revise los campos marcados.",
      errores: { matricula: MENSAJE_MATRICULA_DUPLICADA },
      requestId: error.requestId,
    };
  }
  // El texto de la spec es el mismo para red caída y demás fallos: conservar lo escrito.
  return {
    ok: false,
    mensaje:
      esErrorApi(error) && error.estado === 0
        ? MENSAJE_ERROR_GUARDADO
        : mensajeDeError(error, MENSAJE_ERROR_GUARDADO),
    requestId: esErrorApi(error) ? error.requestId : null,
  };
}

/** Alta mínima de legajo desde `/panel/legajos/nuevo` (useActionState). */
export async function crearLegajo(
  _previo: EstadoFormularioLegajo | null,
  formData: FormData,
): Promise<EstadoFormularioLegajo> {
  const acceso = await requerirPermiso("profesionales.crear", "/panel/legajos/nuevo");
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };

  const borrador = leerBorrador(formData);
  const errores = validarBorradorLegajo(borrador);
  if (Object.keys(errores).length > 0) {
    return { ok: false, mensaje: "Revise los campos marcados.", errores };
  }

  const alta: ProfesionalAlta = {
    nombreCompleto: borrador.nombreCompleto.trim(),
    matricula: normalizarMatricula(borrador.matricula),
  };
  if (esEstadoHabilitacion(borrador.estadoHabilitacion)) {
    alta.estadoHabilitacion = borrador.estadoHabilitacion;
  }
  // La adenda es provisional (P-46): viaja en `datos`, el objeto plano del contrato.
  const datos = armarDatosAdenda(borrador);
  if (Object.keys(datos).length > 0) alta.datos = datos;

  let creadoId: string;
  try {
    const creado = await apiServidor().createProfesional(alta);
    creadoId = creado.id;
  } catch (error) {
    return errorDeGuardado(error);
  }

  // El padrón público solo muestra habilitados: invalidarlo si el alta ya quedó habilitada.
  if (alta.estadoHabilitacion === "habilitado") updateTag(ETIQUETAS_CACHE.padron);
  redirect(`/panel/legajos/${creadoId}?creado=1`);
}

export type DatosInicialesEdicion = {
  valores: BorradorLegajo;
  /** Objeto plano ya guardado, para fusionarlo y no perder claves ajenas a la adenda. */
  datos: Record<string, unknown>;
};

function mismasEspecialidades(a: string, b: string) {
  const lista = (texto: string) =>
    texto
      .split(",")
      .map((parte) => parte.trim())
      .filter(Boolean)
      .join(",");
  return lista(a) === lista(b);
}

/** Edición del legajo: envía solo los campos que cambiaron (ProfesionalCambios). */
export async function guardarCambiosLegajo(
  profesionalId: string,
  iniciales: DatosInicialesEdicion,
  _previo: EstadoFormularioLegajo | null,
  formData: FormData,
): Promise<EstadoFormularioLegajo> {
  const acceso = await requerirPermiso(
    "profesionales.editar",
    `/panel/legajos/${profesionalId}/editar`,
  );
  if (acceso.estado !== "permitido") return { ok: false, mensaje: MENSAJE_SIN_PERMISO };

  const borrador = leerBorrador(formData);
  const errores = validarBorradorLegajo(borrador);
  if (Object.keys(errores).length > 0) {
    return { ok: false, mensaje: "Revise los campos marcados.", errores };
  }

  const cambios: ProfesionalCambios = {};
  if (borrador.nombreCompleto.trim() !== iniciales.valores.nombreCompleto.trim()) {
    cambios.nombreCompleto = borrador.nombreCompleto.trim();
  }
  if (
    normalizarMatricula(borrador.matricula) !== normalizarMatricula(iniciales.valores.matricula)
  ) {
    cambios.matricula = normalizarMatricula(borrador.matricula);
  }

  // La habilitación no se cambia acá: se hace en la ficha con confirmación.
  const adendaCambio =
    borrador.nombre.trim() !== iniciales.valores.nombre.trim() ||
    borrador.apellido.trim() !== iniciales.valores.apellido.trim() ||
    borrador.fechaAltaMatricula !== iniciales.valores.fechaAltaMatricula ||
    !mismasEspecialidades(borrador.especialidades, iniciales.valores.especialidades) ||
    borrador.lugarAtencion.trim() !== iniciales.valores.lugarAtencion.trim();

  if (adendaCambio) {
    // Fusión con los datos existentes para no perder claves ajenas a la adenda.
    const datosFusionados: Record<string, unknown> = { ...iniciales.datos };
    const adenda = armarDatosAdenda(borrador);
    for (const clave of [
      "nombre",
      "apellido",
      "fechaAltaMatricula",
      "especialidades",
      "lugarAtencion",
    ]) {
      if (clave in adenda) datosFusionados[clave] = adenda[clave];
      else delete datosFusionados[clave];
    }
    cambios.datos = datosFusionados;
  }

  try {
    await apiServidor().updateProfesional(profesionalId, cambios);
  } catch (error) {
    return errorDeGuardado(error);
  }

  updateTag(ETIQUETAS_CACHE.padron);
  updateTag(ETIQUETAS_CACHE.perfil(profesionalId));
  redirect(`/panel/legajos/${profesionalId}?actualizado=1`);
}
