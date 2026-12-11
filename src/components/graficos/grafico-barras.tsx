import { SERIES_GRAFICO } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";
import { formatearNumero, proporcion } from "./formato";

export type DatoBarra = {
  etiqueta: string;
  /** Etiqueta abreviada para el eje (por ejemplo «ene»); la completa queda para lectores. */
  etiquetaCorta?: string;
  valor: number;
};

/**
 * Barras verticales en HTML (texto nítido y legible a cualquier ancho). Cada barra es un
 * ítem de lista con su etiqueta y su valor como texto. Color por serie o uno solo.
 */
export function GraficoBarras({
  datos,
  etiqueta,
  color,
  alto = "h-48",
}: {
  datos: readonly DatoBarra[];
  /** Nombre accesible de la lista. */
  etiqueta: string;
  /** Color CSS único; sin él, cada barra toma una serie del tema. */
  color?: string;
  alto?: string;
}) {
  const maximo = Math.max(0, ...datos.map((d) => d.valor));

  return (
    <ul
      aria-label={etiqueta}
      className="grid items-end gap-2 sm:gap-3"
      style={{ gridTemplateColumns: `repeat(${Math.max(datos.length, 1)}, minmax(0, 1fr))` }}
    >
      {datos.map((dato, i) => {
        const fraccion = proporcion(dato.valor, maximo);
        return (
          <li key={dato.etiqueta} className="flex min-w-0 flex-col items-center gap-2">
            <span className="cifra text-base font-bold">{formatearNumero(dato.valor)}</span>
            <span
              aria-hidden="true"
              className={cn(
                "relative flex w-full max-w-14 items-end overflow-hidden rounded-t-xl bg-muted/60",
                alto,
              )}
            >
              <span
                className="animacion-barra block w-full rounded-t-xl"
                style={{
                  height: `${Math.max(fraccion * 100, dato.valor > 0 ? 3 : 0)}%`,
                  backgroundColor: color ?? SERIES_GRAFICO[i % SERIES_GRAFICO.length],
                  animationDelay: `${0.05 * i}s`,
                }}
              />
            </span>
            <span className="w-full truncate text-center text-sm font-semibold text-muted-foreground">
              <span aria-hidden="true">{dato.etiquetaCorta ?? dato.etiqueta}</span>
              <span className="sr-only">{dato.etiqueta}</span>
            </span>
          </li>
        );
      })}
    </ul>
  );
}
