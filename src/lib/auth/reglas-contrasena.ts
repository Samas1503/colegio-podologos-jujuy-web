/**
 * Reglas de composición de la contraseña nueva, espejo de las del backend:
 * mínimo 8 caracteres, al menos una letra, un número y un carácter especial del
 * set fácil de tipear y sin ambigüedad. El backend las vuelve a validar siempre;
 * acá se usan para avisar antes de enviar. La comparación con el DNI es solo del servidor.
 */
export const CARACTERES_ESPECIALES = "! @ # $ % & * ? - _";

const EXPRESION_ESPECIAL = /[!@#$%&*?_-]/;

export function esContrasenaCompuestaValida(contrasena: string): boolean {
  return (
    contrasena.length >= 8 &&
    /[a-zA-Z]/.test(contrasena) &&
    /[0-9]/.test(contrasena) &&
    EXPRESION_ESPECIAL.test(contrasena)
  );
}

export const MENSAJE_COMPOSICION = `La contraseña nueva necesita al menos 8 caracteres, con una letra, un número y un carácter especial de los permitidos (${CARACTERES_ESPECIALES}).`;
