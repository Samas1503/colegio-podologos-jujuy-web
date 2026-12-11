import { SERIES_GRAFICO } from "@/lib/tema/acentos";
import { formatearNumero, porcentaje, proporcion } from "./formato";

export type FilaBarra = { etiqueta: string; valor: number; detalle?: string };

/**
 * Barras horizontales con la etiqueta arriba y la cifra a la derecha: ideal para rankings
 * (especialidades, localidades, documentos faltantes). Opcionalmente muestra el porcentaje
 * sobre un total.
 */
export function GraficoBarrasHorizontales({
  filas,
  etiqueta,
  total,
  color,
}: {
  filas: readonly FilaBarra[];
  etiqueta: string;
  /** Si está, se muestra además el porcentaje de cada fila sobre este total. */
  total?: number;
  color?: string;
}) {
  const maximo = Math.max(0, ...filas.map((f) => f.valor));
  return (
    <ul aria-label={etiqueta} className="flex flex-col gap-4">
      {filas.map((fila, i) => (
        <li key={fila.etiqueta} className="flex flex-col gap-1.5">
          <div className="flex items-baseline justify-between gap-3">
            <span className="min-w-0 text-lg leading-snug">{fila.etiqueta}</span>
            <span className="cifra shrink-0 text-lg font-bold">
              {formatearNumero(fila.valor)}
              {total ? (
                <span className="ml-2 text-base font-normal text-muted-foreground">
                  {porcentaje(fila.valor, total)} %
                </span>
              ) : null}
            </span>
          </div>
          <span aria-hidden="true" className="block h-3 overflow-hidden rounded-full bg-muted/70">
            <span
              className="animacion-ancho block h-full rounded-full"
              style={{
                width: `${Math.max(proporcion(fila.valor, maximo) * 100, fila.valor > 0 ? 2 : 0)}%`,
                backgroundColor: color ?? SERIES_GRAFICO[i % SERIES_GRAFICO.length],
                animationDelay: `${0.06 * i}s`,
              }}
            />
          </span>
          {fila.detalle ? (
            <span className="text-base text-muted-foreground">{fila.detalle}</span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}
