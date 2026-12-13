import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { CLASES_ACENTO, type NumeroAcento } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";
import { formatearNumero } from "./formato";

/**
 * Indicador destacado del tablero: degradado del acento del tema, ícono, cifra grande y etiqueta.
 * El texto toma el color de contraste del tema (blanco o tinta oscura en el tema pastel).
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
        className="pointer-events-none absolute -top-10 -right-8 size-32 rounded-full bg-current opacity-10"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 right-10 size-24 rounded-full bg-current opacity-[0.07]"
      />
      <span
        aria-hidden="true"
        className="relative flex size-12 shrink-0 items-center justify-center rounded-2xl bg-current/15"
      >
        <Icono className="size-6" />
      </span>
      <span className="relative flex min-w-0 flex-col">
        <span className="cifra text-4xl leading-tight font-bold">
          {typeof valor === "number" ? formatearNumero(valor) : valor}
        </span>
        <span className="text-lg leading-snug font-bold hyphens-auto">{etiqueta}</span>
        {detalle ? <span className="text-base opacity-90">{detalle}</span> : null}
      </span>
    </>
  );

  const clases = cn(
    "animacion-entrada relative flex min-h-32 items-center gap-4 overflow-hidden rounded-3xl p-5 shadow-lg shadow-black/10",
    CLASES_ACENTO[acento].degradado,
    href &&
      "transition-transform duration-200 hover:-translate-y-1 hover:shadow-xl focus-visible:outline-current",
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
