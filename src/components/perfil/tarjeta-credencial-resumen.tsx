import Link from "next/link";
import { formatearFecha } from "@/lib/formato";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { Button } from "@/components/ui/button";

/**
 * Miniatura de la credencial profesional para el aside del perfil: una tarjeta
 * chica con el verde institucional y la insignia, la matrícula y el estado de
 * emisión, más el botón a la pantalla de credencial existente.
 */
export function TarjetaCredencialResumen({
  matricula,
  emitidaEn,
  href,
  textoBoton,
  idTitulo = "tarjeta-credencial",
}: {
  matricula: string;
  /** ISO de emisión; `null` = «Sin emitir», `undefined` = no se informa. */
  emitidaEn?: string | null;
  href: string;
  textoBoton: string;
  /** id del encabezado para `aria-labelledby`; debe ser único en la página. */
  idTitulo?: string;
}) {
  return (
    <section
      aria-labelledby={idTitulo}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
    >
      <h2 id={idTitulo} className="text-2xl font-bold">
        Credencial
      </h2>
      <div className="flex items-center gap-4 rounded-xl bg-linear-to-br from-verde-600 via-verde-700 to-verde-900 p-4 text-white">
        <ImagenLogo archivo="insignia" className="size-16 shrink-0 drop-shadow-sm" />
        <div className="min-w-0">
          <p className="text-lg font-bold text-balance">Credencial profesional</p>
          <p className="cifra text-base text-white/85">{matricula}</p>
        </div>
      </div>
      {emitidaEn !== undefined ? (
        <p className="text-base text-muted-foreground">
          {emitidaEn ? (
            <>
              Emitida el <time dateTime={emitidaEn}>{formatearFecha(emitidaEn)}</time>
            </>
          ) : (
            "Sin emitir"
          )}
        </p>
      ) : null}
      <div>
        <Button asChild>
          <Link href={href}>{textoBoton}</Link>
        </Button>
      </div>
    </section>
  );
}
