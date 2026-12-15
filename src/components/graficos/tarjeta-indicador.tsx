import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { CLASES_ACENTO, type NumeroAcento } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";
import { formatearNumero } from "./formato";

/**
 * Indicador destacado del tablero: tarjeta neutra con el ícono en un chip del acento
 * del tema (rota 1 a 4 desde la página), la cifra grande y su etiqueta.
 */
export function TarjetaIndicador({
  etiqueta,
  valor,
  detalle,
  icono: Icono,
  acento,
  href,
  retardo = 0,
}: {
  etiqueta: string;
  valor: number | string;
  detalle?: string;
  icono: LucideIcon;
  acento: NumeroAcento;
  href?: string;
  /** Orden de entrada en segundos, para escalonar la animación. */
  retardo?: number;
}) {
  const contenido = (
    <>
      <span
        aria-hidden="true"
        className={cn(
          "flex size-11 shrink-0 items-center justify-center rounded-2xl",
          CLASES_ACENTO[acento].suave,
          CLASES_ACENTO[acento].texto,
        )}
      >
        <Icono className="size-5" />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="cifra text-4xl leading-tight font-bold">
          {typeof valor === "number" ? formatearNumero(valor) : valor}
        </span>
        <span className="text-lg leading-snug font-bold hyphens-auto">{etiqueta}</span>
        {detalle ? <span className="text-base text-muted-foreground">{detalle}</span> : null}
      </span>
    </>
  );

  const clases = cn(
    "animacion-entrada relative flex min-h-32 items-center gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm",
    href &&
      "transition-[transform,box-shadow] duration-200 hover:-translate-y-1 hover:shadow-md focus-visible:outline-current",
  );
  const estilo = { animationDelay: `${retardo}s` };

  return href ? (
    <Link href={href} className={clases} style={estilo}>
      {contenido}
    </Link>
  ) : (
    <div className={clases} style={estilo}>
      {contenido}
    </div>
  );
}
