/**
 * Token de verificación de la credencial: base64url de 43 caracteres, como emite el backend.
 * Si no tiene este formato no se consulta la API: se informa «no válida» directamente,
 * así un código inventado no genera tráfico contra la verificación pública.
 */
export function tokenConFormatoValido(valor: string): boolean {
  return /^[A-Za-z0-9_-]{43}$/.test(valor);
}
