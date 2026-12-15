import { formatearFecha } from "@/lib/formato";

/**
 * Render genérico de `datos` del legajo: la planilla todavía no tiene esquema definido,
 * así que las claves se humanizan y los valores se formatean por tipo.
 * Las claves que empiezan con `_` son internas de la importación y no se muestran.
 */

export type ValorEntrada =
  | { tipo: "texto"; texto: string }
  | { tipo: "lista"; items: string[] }
  | { tipo: "subentradas"; entradas: EntradaDato[] };

export type EntradaDato = {
  clave: string;
  etiqueta: string;
  valor: ValorEntrada;
};

const PROFUNDIDAD_MAXIMA = 3;

const FECHA_ISO =
  /^\d{4}-\d{2}-\d{2}(?:[T ]\d{2}:\d{2}(?::\d{2})?(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

/** «fechaDeIngreso» → «Fecha de ingreso»; «titulo_profesional» → «Titulo profesional». */
export function humanizarClave(clave: string): string {
  const palabras = clave
    .replace(/([a-záéíóúñ0-9])([A-ZÁÉÍÓÚÑ])/g, "$1 $2")
    .split(/[-_\s]+/)
    .filter(Boolean);
  return palabras
    .map((palabra, i) => {
      // Las siglas ya escritas en mayúsculas (DNI, CUIT) se conservan.
      if (palabra.length > 1 && palabra === palabra.toUpperCase() && /[A-ZÁÉÍÓÚÑ]/.test(palabra)) {
        return palabra;
      }
      const minuscula = palabra.toLowerCase();
      return i === 0 ? minuscula.charAt(0).toUpperCase() + minuscula.slice(1) : minuscula;
    })
    .join(" ");
}

function esFechaIso(valor: string): boolean {
  return FECHA_ISO.test(valor) && !Number.isNaN(new Date(valor).getTime());
}

/** Texto de un valor primitivo de planilla. */
export function textoDePrimitivo(valor: unknown): string {
  if (valor === null || valor === undefined || valor === "") return "Sin dato";
  if (typeof valor === "boolean") return valor ? "Sí" : "No";
  if (typeof valor === "number") return valor.toLocaleString("es-AR");
  if (typeof valor === "string") {
    if (esFechaIso(valor)) {
      // Las fechas sin hora se interpretan al mediodía UTC para no correrce de día en Jujuy.
      const ajustada = valor.length === 10 ? `${valor}T12:00:00.000Z` : valor;
      const fecha = formatearFecha(ajustada);
      if (fecha) return fecha;
    }
    return valor;
  }
  return String(valor);
}

function valorDeEntrada(valor: unknown, profundidad: number): ValorEntrada {
  if (Array.isArray(valor)) {
    const items = valor
      .filter((item) => item === null || typeof item !== "object")
      .map((item) => textoDePrimitivo(item));
    return { tipo: "lista", items };
  }
  if (valor !== null && typeof valor === "object") {
    if (profundidad >= PROFUNDIDAD_MAXIMA) {
      return { tipo: "texto", texto: JSON.stringify(valor) };
    }
    return {
      tipo: "subentradas",
      entradas: entradasDeDatos(valor as Record<string, unknown>, profundidad + 1),
    };
  }
  return { tipo: "texto", texto: textoDePrimitivo(valor) };
}

/**
 * Lista ordenada de entradas para pintar `datos`: sin claves `_`, orden alfabético
 * estable por etiqueta en español y objetos anidados como subentradas (máximo 3 niveles).
 * `especialidades` nunca se muestra: la clave queda inerte en la planilla hasta la
 * etapa 9 (RN-3.22, ADR 0011) y ninguna superficie la pinta, ni siquiera humanizada.
 */
export function entradasDeDatos(datos: Record<string, unknown>, profundidad = 1): EntradaDato[] {
  return Object.keys(datos)
    .filter((clave) => !clave.startsWith("_") && clave !== "especialidades")
    .map((clave) => ({
      clave,
      etiqueta: humanizarClave(clave),
      valor: valorDeEntrada(datos[clave], profundidad),
    }))
    .sort((a, b) => a.etiqueta.localeCompare(b.etiqueta, "es"));
}
