export type FiltrosPadron = {
  q?: string;
  matricula?: string;
};

export type FiltrosLeidosPadron = FiltrosPadron & {
  /** Aviso junto al buscador cuando `q` no se puede enviar a la API (1 carácter o más de 50). */
  errorQ?: string;
  /** Aviso junto al campo cuando la matrícula no respeta el formato exacto del contrato. */
  errorMatricula?: string;
};

type ParametrosDeBusqueda = Record<string, string | string[] | undefined>;

/** Matrícula exacta según el contrato del padrón público: letras, números, punto, barra o guion. */
export const FORMATO_MATRICULA = /^[A-Za-z0-9./-]{1,30}$/;

function primero(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

/**
 * Lee `q` y `matricula` de la URL. La búsqueda del backend es un prefijo de 2 a 50 caracteres
 * y la matrícula es exacta: un valor inválido no se envía a la API y se avisa junto al campo.
 * El cursor nunca va a la URL: lo maneja «Ver más» con una acción de servidor.
 */
export function leerFiltrosPadron(parametros: ParametrosDeBusqueda): FiltrosLeidosPadron {
  const filtros: FiltrosLeidosPadron = {};

  const crudoQ = primero(parametros.q);
  if (crudoQ) {
    const q = crudoQ.trim();
    if (q.length === 1) {
      filtros.errorQ = "Escriba al menos 2 caracteres.";
    } else if (q.length > 50) {
      filtros.errorQ = "Use 50 caracteres o menos.";
    } else if (q.length > 0) {
      filtros.q = q;
    }
  }

  const crudaMatricula = primero(parametros.matricula);
  if (crudaMatricula) {
    const matricula = crudaMatricula.trim();
    if (matricula.length === 0) {
      // Solo espacios: no es filtro ni error.
    } else if (FORMATO_MATRICULA.test(matricula)) {
      filtros.matricula = matricula;
    } else {
      filtros.errorMatricula =
        "Revise la matrícula: use hasta 30 caracteres, solo letras, números, punto, barra o guion.";
    }
  }

  return filtros;
}

/** Arma `/padron?...` sin claves vacías: para enlaces y para «Limpiar». */
export function hrefPadron(filtros: FiltrosPadron): string {
  const parametros = new URLSearchParams();
  if (filtros.q) parametros.set("q", filtros.q);
  if (filtros.matricula) parametros.set("matricula", filtros.matricula);
  const consulta = parametros.toString();
  return consulta ? `/padron?${consulta}` : "/padron";
}
