import { useId } from "react";
import { formatearNumero, trazadoSuave } from "./formato";

export type SerieArea = {
  nombre: string;
  /** Color CSS de la serie, por ejemplo `var(--grafico-2)`. */
  color: string;
  valores: readonly number[];
};

const ANCHO = 600;
const ALTO = 220;
const MARGEN = 12;

/**
 * Áreas suaves para series en el tiempo (estilo de las referencias del tablero). El SVG es
 * decorativo; los datos van en una tabla para lectores de pantalla y en la leyenda.
 */
export function GraficoArea({
  etiquetas,
  etiquetasCortas,
  series,
  titulo,
  cadaCuanto = 1,
}: {
  /** Etiqueta completa de cada punto, por ejemplo «12 de noviembre». */
  etiquetas: readonly string[];
  /** Etiqueta del eje, por ejemplo «12/11». */
  etiquetasCortas?: readonly string[];
  series: readonly SerieArea[];
  /** Título de la tabla equivalente. */
  titulo: string;
  /** Muestra una etiqueta del eje cada N puntos para que no se encimen. */
  cadaCuanto?: number;
}) {
  const id = useId().replace(/:/g, "");
  const cantidad = etiquetas.length;
  const maximo = Math.max(1, ...series.flatMap((s) => s.valores));
  const x = (i: number) => (cantidad > 1 ? (i / (cantidad - 1)) * ANCHO : ANCHO / 2);
  const y = (v: number) => ALTO - MARGEN - (v / maximo) * (ALTO - 2 * MARGEN);

  return (
    <div className="flex flex-col gap-3">
      {series.length > 1 ? (
        <ul className="flex flex-wrap gap-x-5 gap-y-2" aria-label="Series del gráfico">
          {series.map((serie) => (
            <li key={serie.nombre} className="flex items-center gap-2 text-base">
              <span
                aria-hidden="true"
                className="size-3.5 rounded-full"
                style={{ backgroundColor: serie.color }}
              />
              {serie.nombre}
            </li>
          ))}
        </ul>
      ) : null}
      <div className="relative">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 flex flex-col justify-between py-3"
        >
          {[0, 1, 2, 3].map((linea) => (
            <span key={linea} className="border-t border-dashed border-border" />
          ))}
        </div>
        <span
          aria-hidden="true"
          className="cifra absolute top-0 left-0 rounded bg-card/80 px-1 text-sm text-muted-foreground"
        >
          {formatearNumero(maximo)}
        </span>
        <svg
          viewBox={`0 0 ${ANCHO} ${ALTO}`}
          preserveAspectRatio="none"
          aria-hidden="true"
          className="relative h-56 w-full overflow-visible"
        >
          <defs>
            {series.map((serie, s) => (
              <linearGradient key={serie.nombre} id={`${id}-${s}`} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor={serie.color} stopOpacity="0.32" />
                <stop offset="100%" stopColor={serie.color} stopOpacity="0" />
              </linearGradient>
            ))}
          </defs>
          {series.map((serie, s) => {
            const puntos = serie.valores.map((v, i) => [x(i), y(v)] as const);
            const linea = trazadoSuave(puntos, [MARGEN, ALTO - MARGEN]);
            const area =
              puntos.length > 0
                ? `${linea} L${puntos.at(-1)![0]},${ALTO} L${puntos[0]![0]},${ALTO} Z`
                : "";
            return (
              <g key={serie.nombre}>
                <path d={area} fill={`url(#${id}-${s})`} className="animacion-entrada" />
                <path
                  d={linea}
                  fill="none"
                  stroke={serie.color}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  vectorEffect="non-scaling-stroke"
                  pathLength={1}
                  className="animacion-trazo"
                />
              </g>
            );
          })}
        </svg>
        {series.map((serie) => {
          const ultimo = serie.valores.length - 1;
          if (ultimo < 0) return null;
          return (
            <span
              key={serie.nombre}
              aria-hidden="true"
              className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-card shadow"
              style={{
                left: `${(x(ultimo) / ANCHO) * 100}%`,
                top: `${(y(serie.valores[ultimo]!) / ALTO) * 100}%`,
                backgroundColor: serie.color,
              }}
            />
          );
        })}
      </div>
      <div aria-hidden="true" className="relative h-6 text-sm text-muted-foreground">
        {etiquetas.map((etiqueta, i) => {
          if (i % cadaCuanto !== 0 && i !== cantidad - 1) return null;
          const desplazamiento = i === 0 ? "0" : i === cantidad - 1 ? "-100%" : "-50%";
          return (
            <span
              key={etiqueta}
              className="absolute top-0 whitespace-nowrap"
              style={{
                left: `${(x(i) / ANCHO) * 100}%`,
                transform: `translateX(${desplazamiento})`,
              }}
            >
              {etiquetasCortas?.[i] ?? etiqueta}
            </span>
          );
        })}
      </div>
      <div className="sr-only">
        <table>
          <caption>{titulo}</caption>
          <thead>
            <tr>
              <th scope="col">Período</th>
              {series.map((serie) => (
                <th key={serie.nombre} scope="col">
                  {serie.nombre}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {etiquetas.map((etiqueta, i) => (
              <tr key={etiqueta}>
                <th scope="row">{etiqueta}</th>
                {series.map((serie) => (
                  <td key={serie.nombre}>{formatearNumero(serie.valores[i] ?? 0)}</td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
