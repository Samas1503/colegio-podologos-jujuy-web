import { formatearNumero, porcentaje } from "./formato";

export type SegmentoDona = {
  etiqueta: string;
  valor: number;
  /** Color CSS del segmento, por ejemplo `var(--grafico-1)` o `var(--exito)`. */
  color: string;
};

const RADIO = 46;
const CIRCUNFERENCIA = 2 * Math.PI * RADIO;
const SEPARACION = 1.6;

/**
 * Gráfico de dona con leyenda. Los valores están en la leyenda como texto, así que el SVG
 * es decorativo (`aria-hidden`). El centro muestra la cifra principal.
 */
export function GraficoDona({
  segmentos,
  centro,
  etiquetaLeyenda,
}: {
  segmentos: readonly SegmentoDona[];
  centro?: { valor: string; etiqueta: string };
  /** Nombre accesible de la lista de la leyenda. */
  etiquetaLeyenda: string;
}) {
  const total = segmentos.reduce((suma, s) => suma + s.valor, 0);
  const visibles = segmentos.filter((s) => s.valor > 0);
  let acumulado = 0;

  return (
    <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-center sm:gap-8">
      <div className="relative size-44 shrink-0">
        <svg viewBox="0 0 120 120" aria-hidden="true" className="size-full -rotate-90">
          <circle cx="60" cy="60" r={RADIO} fill="none" stroke="var(--muted)" strokeWidth="16" />
          {total > 0
            ? visibles.map((segmento, i) => {
                const largo = (segmento.valor / total) * CIRCUNFERENCIA;
                const trazo = Math.max(largo - (visibles.length > 1 ? SEPARACION : 0), 0.5);
                const desplazamiento = -acumulado;
                acumulado += largo;
                return (
                  <circle
                    key={segmento.etiqueta}
                    cx="60"
                    cy="60"
                    r={RADIO}
                    fill="none"
                    stroke={segmento.color}
                    strokeWidth="16"
                    strokeLinecap="butt"
                    strokeDasharray={`${trazo} ${CIRCUNFERENCIA - trazo}`}
                    strokeDashoffset={desplazamiento}
                    className="animacion-segmento"
                    style={{ animationDelay: `${0.12 * i}s` }}
                  />
                );
              })
            : null}
        </svg>
        {centro ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
            <span className="cifra text-3xl leading-none font-bold">{centro.valor}</span>
            <span className="mt-1 max-w-24 text-sm leading-tight text-muted-foreground">
              {centro.etiqueta}
            </span>
          </div>
        ) : null}
      </div>
      <ul aria-label={etiquetaLeyenda} className="flex w-full flex-col gap-3">
        {segmentos.map((segmento) => (
          <li key={segmento.etiqueta} className="flex items-center gap-3">
            <span
              aria-hidden="true"
              className="size-4 shrink-0 rounded-full"
              style={{ backgroundColor: segmento.color }}
            />
            <span className="min-w-0 flex-1 text-lg">{segmento.etiqueta}</span>
            <span className="cifra text-lg font-bold">{formatearNumero(segmento.valor)}</span>
            <span className="cifra w-14 text-right text-base text-muted-foreground">
              {porcentaje(segmento.valor, total)} %
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
