import "server-only";
import QRCode from "qrcode";

/**
 * QR de la credencial en SVG, generado solo en el servidor (RN-1.6).
 *
 * Excepción de color documentada: el SVG se inyecta tal cual y no lee las variables CSS
 * del tema, así que los módulos van en el verde oscuro de marca `#06402A` (bg-marca-oscura)
 * sobre fondo blanco, escrito a mano acá. Es el único hex permitido fuera de globals.css.
 */
const COLOR_MODULOS = "#06402A";
const COLOR_FONDO = "#FFFFFF";

/**
 * Devuelve el SVG del QR para `url` (la `urlVerificacion` que arma el backend).
 * Lanza si la URL no es http(s) —en producción solo https— para no imprimir un QR inválido.
 */
export async function generarQrSvg(url: string): Promise<string> {
  let destino: URL;
  try {
    destino = new URL(url);
  } catch {
    throw new Error("La dirección de verificación no es una URL válida.");
  }
  const esHttps = destino.protocol === "https:";
  const esHttpLocal =
    destino.protocol === "http:" &&
    process.env.NODE_ENV !== "production" &&
    ["localhost", "127.0.0.1", "[::1]"].includes(destino.hostname);
  if (!esHttps && !esHttpLocal) {
    throw new Error("La dirección de verificación tiene que ser segura (https).");
  }
  const svg = await QRCode.toString(url, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 1,
    color: { dark: COLOR_MODULOS, light: COLOR_FONDO },
  });
  // El contenedor de la pieza ya es role="img" con su rótulo: el SVG crudo queda oculto
  // para lectores de pantalla, así no se anuncia dos veces ni sin nombre.
  return svg.replace("<svg", '<svg aria-hidden="true"');
}
