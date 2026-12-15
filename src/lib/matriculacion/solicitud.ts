/**
 * Validación del formulario público de solicitud de matriculación (RN-3.11 a RN-3.13).
 * El cliente anticipa formato, pero el 400 del backend siempre manda. Los mensajes
 * van junto al campo en español claro con trato de usted.
 */

export type ErroresSolicitud = {
  nombreCompleto?: string;
  email?: string;
  telefono?: string;
  documentos?: string;
  filas?: (string | undefined)[];
};

export type BorradorSolicitud = {
  nombreCompleto: string;
  email: string;
  telefono: string;
  documentos: { tipo: string; detalle: string }[];
};

const EMAIL_VALIDO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
/** E.164: `+` y de 8 a 15 dígitos. Nunca se agrega un código que la persona no escribió. */
const TELEFONO_E164 = /^\+\d{8,15}$/;
const MAX_DOCUMENTOS = 10;

/** Quita espacios, guiones y paréntesis antes de validar, sin agregar nada. */
export function normalizarTelefono(telefono: string): string {
  return telefono.replace(/[\s\-()]/g, "");
}

export function validarSolicitud(borrador: BorradorSolicitud): ErroresSolicitud {
  const errores: ErroresSolicitud = {};

  const nombre = borrador.nombreCompleto.trim();
  if (nombre.length < 2 || nombre.length > 200) {
    errores.nombreCompleto = "Escriba su nombre completo (entre 2 y 200 letras).";
  }

  const email = borrador.email.trim();
  if (email.length === 0 || email.length > 254 || !EMAIL_VALIDO.test(email)) {
    errores.email = "Escriba un correo electrónico válido.";
  }

  const telefono = normalizarTelefono(borrador.telefono.trim());
  if (!TELEFONO_E164.test(telefono)) {
    errores.telefono =
      "Escriba el teléfono con el código de país. Ejemplo ficticio: +540000000000.";
  }

  const filas = borrador.documentos.map((documento) => {
    const tipo = documento.tipo.trim();
    if (tipo.length < 2 || tipo.length > 60) {
      return "Indique el tipo de documento (entre 2 y 60 letras).";
    }
    if (documento.detalle.trim().length > 300) {
      return "El detalle no puede superar los 300 caracteres.";
    }
    return undefined;
  });
  if (filas.some((error) => error !== undefined)) errores.filas = filas;

  const cantidad = borrador.documentos.length;
  if (cantidad < 1) errores.documentos = "Declare al menos un documento.";
  if (cantidad > MAX_DOCUMENTOS)
    errores.documentos = `Puede declarar hasta ${MAX_DOCUMENTOS} documentos.`;

  return errores;
}

export function hayErrores(errores: ErroresSolicitud): boolean {
  return Boolean(
    errores.nombreCompleto ||
      errores.email ||
      errores.telefono ||
      errores.documentos ||
      errores.filas?.some((error) => error !== undefined),
  );
}

export const LIMITE_DOCUMENTOS_DECLARADOS = MAX_DOCUMENTOS;
