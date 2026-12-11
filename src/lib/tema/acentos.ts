/**
 * Clases de Tailwind de los cuatro acentos del tema activo (valores en `src/config/temas.ts`).
 * Van escritas completas para que Tailwind las detecte. Los acentos son decorativos:
 * el significado (estado, tipo) siempre va también en texto.
 */
export type NumeroAcento = 1 | 2 | 3 | 4;

export type ClasesAcento = {
  /** Fondo con degradado y texto de contraste (tarjetas destacadas). */
  degradado: string;
  /** Fondo lleno con texto de contraste. */
  base: string;
  /** Fondo teñido suave. */
  suave: string;
  /** Texto o ícono del acento sobre claro. */
  texto: string;
  /** Borde suave. */
  borde: string;
  /** Relleno de SVG y marcadores. */
  relleno: string;
};

export const CLASES_ACENTO: Record<NumeroAcento, ClasesAcento> = {
  1: {
    degradado: "degradado-acento-1",
    base: "bg-acento-1 text-acento-1-contraste",
    suave: "bg-acento-1-suave",
    texto: "text-acento-1-texto",
    borde: "border-acento-1-borde",
    relleno: "fill-acento-1",
  },
  2: {
    degradado: "degradado-acento-2",
    base: "bg-acento-2 text-acento-2-contraste",
    suave: "bg-acento-2-suave",
    texto: "text-acento-2-texto",
    borde: "border-acento-2-borde",
    relleno: "fill-acento-2",
  },
  3: {
    degradado: "degradado-acento-3",
    base: "bg-acento-3 text-acento-3-contraste",
    suave: "bg-acento-3-suave",
    texto: "text-acento-3-texto",
    borde: "border-acento-3-borde",
    relleno: "fill-acento-3",
  },
  4: {
    degradado: "degradado-acento-4",
    base: "bg-acento-4 text-acento-4-contraste",
    suave: "bg-acento-4-suave",
    texto: "text-acento-4-texto",
    borde: "border-acento-4-borde",
    relleno: "fill-acento-4",
  },
};

/** Acento que toca a la posición `indice` de una lista: rota 1, 2, 3, 4. */
export function acentoPorIndice(indice: number): NumeroAcento {
  return ((((indice % 4) + 4) % 4) + 1) as NumeroAcento;
}

/** Variables CSS de las series de gráficos, en orden. */
export const SERIES_GRAFICO = [
  "var(--grafico-1)",
  "var(--grafico-2)",
  "var(--grafico-3)",
  "var(--grafico-4)",
  "var(--grafico-5)",
  "var(--grafico-6)",
] as const;
