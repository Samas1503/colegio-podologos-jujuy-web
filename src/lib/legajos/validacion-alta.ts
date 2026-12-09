import { ESTADOS_HABILITACION, type ProfesionalDetalle } from "@/lib/api/tipos";

/**
 * Validación del formulario de alta y edición de legajo con las mismas reglas del backend
 * (spec del backend, etapa 1 §7): `nombreCompleto` de 2 a 200, `matricula` de 1 a 30 con
 * `^[A-Za-z0-9./-]+$` después del trim y `estadoHabilitacion` dentro del enum.
 * El backend vuelve a validar; acá adelantamos los errores en español.
 *
 * Los campos de la adenda (nombre, apellido, fechaAltaMatricula, especialidades y
 * lugarAtencion) son provisionales hasta que el padrón oficial cierre los campos (P-46)
 * y se guardan dentro de `datos`, el objeto plano que el contrato de alta ya acepta.
 * TODO(adenda-P-46): cuando el backend publique los DTOs de la adenda, moverlos ahí.
 */

export const FORMATO_MATRICULA = /^[A-Za-z0-9./-]+$/;

export type BorradorLegajo = {
  nombreCompleto: string;
  matricula: string;
  /** Cadena vacía si no se elige (el backend aplica `pendiente`). */
  estadoHabilitacion: string;
  nombre: string;
  apellido: string;
  /** Fecha en formato `date` del input (aaaa-mm-dd) o cadena vacía. */
  fechaAltaMatricula: string;
  /** Especialidades separadas por coma en un solo texto. */
  especialidades: string;
  lugarAtencion: string;
};

export type ErroresLegajo = Partial<
  Record<
    | "nombreCompleto"
    | "matricula"
    | "estadoHabilitacion"
    | "nombre"
    | "apellido"
    | "fechaAltaMatricula"
    | "especialidades"
    | "lugarAtencion",
    string
  >
>;

export const BORRADOR_LEGAJO_VACIO: BorradorLegajo = {
  nombreCompleto: "",
  matricula: "",
  estadoHabilitacion: "pendiente",
  nombre: "",
  apellido: "",
  fechaAltaMatricula: "",
  especialidades: "",
  lugarAtencion: "",
};

/** La matrícula se normaliza solo con trim, como manda el contrato del backend. */
export function normalizarMatricula(valor: string): string {
  return valor.trim();
}

/** Convierte el texto de especialidades separadas por coma en una lista limpia. */
export function dividirEspecialidades(texto: string): string[] {
  return texto
    .split(",")
    .map((parte) => parte.trim())
    .filter((parte) => parte.length > 0);
}

export function validarBorradorLegajo(borrador: BorradorLegajo): ErroresLegajo {
  const errores: ErroresLegajo = {};

  const nombre = borrador.nombreCompleto.trim();
  if (nombre.length === 0) {
    errores.nombreCompleto = "Ingrese el nombre completo.";
  } else if (nombre.length < 2) {
    errores.nombreCompleto = "El nombre completo necesita al menos 2 caracteres.";
  } else if (borrador.nombreCompleto.length > 200) {
    errores.nombreCompleto = "El nombre completo no puede superar los 200 caracteres.";
  }

  const matricula = normalizarMatricula(borrador.matricula);
  if (matricula.length === 0) {
    errores.matricula = "Ingrese la matrícula.";
  } else if (matricula.length > 30) {
    errores.matricula = "La matrícula no puede superar los 30 caracteres.";
  } else if (!FORMATO_MATRICULA.test(matricula)) {
    errores.matricula = "La matrícula solo puede tener letras, números, punto, barra y guion.";
  }

  if (
    borrador.estadoHabilitacion !== "" &&
    !(ESTADOS_HABILITACION as readonly string[]).includes(borrador.estadoHabilitacion)
  ) {
    errores.estadoHabilitacion = "Elija un estado de habilitación válido.";
  }

  if (borrador.fechaAltaMatricula && !/^\d{4}-\d{2}-\d{2}$/.test(borrador.fechaAltaMatricula)) {
    errores.fechaAltaMatricula = "La fecha de alta en la matrícula no es una fecha válida.";
  }

  return errores;
}

/**
 * Arma el objeto plano de la adenda para guardar dentro de `datos`.
 * Solo incluye las claves con valor cargado. Provisional hasta P-46.
 */
export function armarDatosAdenda(borrador: BorradorLegajo): Record<string, unknown> {
  const datos: Record<string, unknown> = {};
  if (borrador.nombre.trim()) datos.nombre = borrador.nombre.trim();
  if (borrador.apellido.trim()) datos.apellido = borrador.apellido.trim();
  if (borrador.fechaAltaMatricula) datos.fechaAltaMatricula = borrador.fechaAltaMatricula;
  const especialidades = dividirEspecialidades(borrador.especialidades);
  if (especialidades.length > 0) datos.especialidades = especialidades;
  if (borrador.lugarAtencion.trim()) datos.lugarAtencion = borrador.lugarAtencion.trim();
  return datos;
}

function textoDe(valor: unknown): string {
  return typeof valor === "string" ? valor : "";
}

/**
 * Precarga del formulario de edición. Los campos de la adenda pueden venir en el nivel
 * principal del detalle (adenda §7.1) o dentro de `datos` (donde los guarda este alta,
 * provisional); se lee primero el nivel principal.
 */
export function valoresInicialesDeLegajo(detalle: ProfesionalDetalle): BorradorLegajo {
  const datos = (detalle.datos ?? {}) as Record<string, unknown>;
  const especialidades =
    detalle.especialidades ??
    (Array.isArray(datos.especialidades) ? (datos.especialidades as string[]) : []);
  return {
    nombreCompleto: detalle.nombreCompleto ?? "",
    matricula: detalle.matricula ?? "",
    estadoHabilitacion: detalle.estadoHabilitacion ?? "pendiente",
    nombre: detalle.nombre ?? textoDe(datos.nombre),
    apellido: detalle.apellido ?? textoDe(datos.apellido),
    fechaAltaMatricula: detalle.fechaAltaMatricula ?? textoDe(datos.fechaAltaMatricula),
    especialidades: especialidades.join(", "),
    lugarAtencion: detalle.lugarAtencion ?? textoDe(datos.lugarAtencion),
  };
}
