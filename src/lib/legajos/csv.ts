import type { Profesional } from "@/lib/api/tipos";
import { ETIQUETA_ESTADO_HABILITACION } from "@/lib/legajos/estado-habilitacion";

/**
 * CSV para Excel en es-AR: separador `;`, líneas CRLF y BOM UTF-8.
 * Las funciones son puras: el route handler arma la respuesta.
 */
export const BOM_CSV = "\uFEFF";
export const SEPARADOR_CSV = ";";
export const ENCABEZADO_CSV = "Nombre;Matrícula;Estado de habilitación";

/** Una celda que empieza con estos caracteres puede leerse como fórmula en planillas. */
const INICIO_PELIGROSO = /^[=+\-@\t\r]/;
/** Contenido que exige comillas: separador, comillas o saltos de línea. */
const NECESITA_COMILLAS = /[;"\r\n]/;

/**
 * Celda segura: prefijo `'` cuando arranca como fórmula (inyección), y comillas
 * dobles escapadas cuando el contenido tiene `;`, `"` o saltos.
 */
export function celdaCsv(valor: string): string {
  const seguro = INICIO_PELIGROSO.test(valor) ? `'${valor}` : valor;
  return NECESITA_COMILLAS.test(seguro) ? `"${seguro.replaceAll('"', '""')}"` : seguro;
}

export function filaCsv(valores: string[]): string {
  return valores.map(celdaCsv).join(SEPARADOR_CSV);
}

/** CSV completo con BOM, encabezado y una línea por legajo (etiqueta humana del estado). */
export function legajosACsv(profesionales: Profesional[]): string {
  const filas = [
    ENCABEZADO_CSV,
    ...profesionales.map((profesional) =>
      filaCsv([
        profesional.nombreCompleto,
        profesional.matricula,
        ETIQUETA_ESTADO_HABILITACION[profesional.estadoHabilitacion],
      ]),
    ),
  ];
  return `${BOM_CSV}${filas.join("\r\n")}\r\n`;
}
