/** Formato visible en la URL de verificación. No consulta el padrón. */
export function matriculaVisible(valor: string): string | null {
  let decodificada = valor;
  try {
    decodificada = decodeURIComponent(valor);
  } catch {
    return null;
  }

  const limpia = decodificada.trim();
  if (!/^[0-9A-Za-z-]{1,16}$/.test(limpia)) return null;
  return limpia;
}
