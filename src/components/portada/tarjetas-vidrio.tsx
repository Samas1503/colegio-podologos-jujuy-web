import Link from "next/link";
import { ArrowUpRight, CalendarDays, UserCheck } from "lucide-react";
import {
  contarActividades,
  contarHabilitados,
  formatearCifra,
} from "@/lib/api/contadores-publicos";
import { cn } from "@/lib/utils";

const CLASE_VIDRIO =
  "tarjeta-vidrio flex items-center gap-3 rounded-2xl border border-white/60 p-4 shadow-xl shadow-verde-950/10 backdrop-blur-md transition-transform hover:-translate-y-0.5";

/**
 * Tarjetas de vidrio flotantes del hero, con cifras reales de la API (como las
 * placas «-75%» y «+2.3h» de la referencia). Si la API falla, la tarjeta no se
 * muestra: el hero nunca se rompe por una estadística.
 */
export async function TarjetasVidrioCifras() {
  const [habilitados, actividades] = await Promise.all([contarHabilitados(), contarActividades()]);

  return (
    <>
      {habilitados ? (
        <Link
          href="/padron"
          className={cn(CLASE_VIDRIO, "absolute top-6 right-4 md:top-10 md:right-2")}
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-acento-1-suave text-acento-1-texto">
            <UserCheck className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="cifra text-2xl leading-none font-bold text-foreground md:text-3xl">
              {formatearCifra(habilitados)}
            </span>
            <span className="mt-1 text-sm leading-tight font-semibold text-muted-foreground">
              profesionales habilitados
            </span>
          </span>
          <ArrowUpRight className="size-4 self-start text-muted-foreground" aria-hidden="true" />
        </Link>
      ) : null}
      {actividades ? (
        <Link
          href="/cursos"
          className={cn(CLASE_VIDRIO, "absolute bottom-2 left-1 md:bottom-4 md:-left-2")}
        >
          <span className="flex size-11 items-center justify-center rounded-xl bg-acento-2-suave text-acento-2-texto">
            <CalendarDays className="size-5" aria-hidden="true" />
          </span>
          <span className="flex flex-col">
            <span className="cifra text-2xl leading-none font-bold text-foreground md:text-3xl">
              {formatearCifra(actividades)}
            </span>
            <span className="mt-1 text-sm leading-tight font-semibold text-muted-foreground">
              actividades publicadas
            </span>
          </span>
          <ArrowUpRight className="size-4 self-start text-muted-foreground" aria-hidden="true" />
        </Link>
      ) : null}
    </>
  );
}
