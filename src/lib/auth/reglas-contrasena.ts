/**
 * Reglas de la contraseña nueva, espejo del backend (`validarContrasenaNueva`):
 * mínimo 8 caracteres con letra, número y un especial del set fácil de tipear.
 * La regla «distinta del DNI» la verifica el backend, que conoce el documento.
 * Función pura compartida por la action del servidor y la interfaz.
 */
const ESPECIALES = "!@#$%&*?-_";

export function problemaContrasenaNueva(nueva: string): string | null {
  if (nueva.length < 8) return "La contraseña nueva necesita al menos 8 caracteres.";
  if (!/[a-zA-Z]/.test(nueva)) return "La contraseña nueva necesita al menos una letra.";
  if (!/[0-9]/.test(nueva)) return "La contraseña nueva necesita al menos un número.";
  if (!new RegExp(`[${ESPECIALES.replace(/[-\]\\]/g, "\\$&")}]`).test(nueva)) {
    return `La contraseña nueva necesita al menos un carácter especial de ${ESPECIALES.split("").join(" ")}.`;
  }
  return null;
}
