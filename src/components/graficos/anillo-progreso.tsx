import { ProgressCircle } from "@heroui/react";
import type { NumeroAcento } from "@/lib/tema/acentos";

// Colores del anillo de HeroUI por variables; clases completas para que Tailwind las detecte.
const VARIABLES: Record<NumeroAcento, string> = {
  1: "[--progress-circle-stroke:var(--acento-1-texto)] [--progress-circle-track-stroke:var(--acento-1-suave)]",
  2: "[--progress-circle-stroke:var(--acento-2-texto)] [--progress-circle-track-stroke:var(--acento-2-suave)]",
  3: "[--progress-circle-stroke:var(--acento-3-texto)] [--progress-circle-track-stroke:var(--acento-3-suave)]",
  4: "[--progress-circle-stroke:var(--acento-4-texto)] [--progress-circle-track-stroke:var(--acento-4-suave)]",
};

/** Anillo de avance (ProgressCircle de HeroUI) con el porcentaje en el centro y su etiqueta. */
export function AnilloProgreso({
  valor,
  etiqueta,
  detalle,
  acento,
}: {
  /** Porcentaje 0–100. */
  valor: number;
  etiqueta: string;
  detalle?: string;
  acento: NumeroAcento;
}) {
  const entero = Math.round(Math.max(0, Math.min(100, valor)));
  return (
    <div className="flex flex-col items-center gap-2 text-center">
      <div className="relative">
        <ProgressCircle
          value={entero}
          minValue={0}
          maxValue={100}
          aria-label={`${etiqueta}: ${entero} %`}
          className={VARIABLES[acento]}
        >
          <ProgressCircle.Track className="size-24">
            <ProgressCircle.TrackCircle />
            <ProgressCircle.FillCircle />
          </ProgressCircle.Track>
        </ProgressCircle>
        <span
          aria-hidden="true"
          className="cifra absolute inset-0 flex items-center justify-center text-xl font-bold"
        >
          {entero} %
        </span>
      </div>
      <span className="text-base leading-snug font-bold">{etiqueta}</span>
      {detalle ? <span className="text-sm text-muted-foreground">{detalle}</span> : null}
    </div>
  );
}
