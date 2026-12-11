import Link from "next/link";
import { Chip } from "@heroui/react";
import { CalendarRange } from "lucide-react";
import type { ContenidoPublico } from "@/lib/api/tipos";
import {
  abarcaVariosDias,
  formatearRangoFechas,
  partesDiaMes,
  rangoHorario,
  recortar,
  textoPlano,
} from "./formato-fechas";
import { InsigniaAbiertoOtrasProvincias } from "./insignia-abierto";
import { PortadaIlustrada } from "./portada-ilustrada";

/** Rango de fechas con <time> semántico, o null si no hay fechas. */
export function FechasCapacitacion({ inicio, fin }: { inicio: string | null; fin: string | null }) {
  const rango = formatearRangoFechas(inicio, fin);
  if (!rango) return null;
  return (
    <p className="text-base text-muted-foreground">
      <time dateTime={inicio ?? fin ?? undefined}>{rango}</time>
    </p>
  );
}

/** Bloque grande de fecha: día destacado y mes corto en mayúsculas. */
export function BloqueFecha({ inicio }: { inicio: string | null }) {
  const partes = inicio ? partesDiaMes(inicio) : null;
  return (
    <div className="flex w-16 shrink-0 flex-col items-center justify-center gap-0.5 self-start rounded-xl bg-secondary px-2 py-3 text-center">
      {partes ? (
        <>
          <span className="text-4xl font-bold leading-none cifra">{partes.dia}</span>
          <span className="text-sm font-bold tracking-wide text-primary">{partes.mes}</span>
        </>
      ) : (
        <CalendarRange aria-hidden="true" className="size-6 text-primary" />
      )}
    </div>
  );
}

/** Chips comunes: «Abierto a otras provincias» y «Varios días». */
export function InsigniasCapacitacion({ contenido }: { contenido: ContenidoPublico }) {
  const variosDias = abarcaVariosDias(contenido.inicio, contenido.fin);
  if (!contenido.abiertoOtrasProvincias && !variosDias) return null;
  return (
    <div className="flex flex-wrap items-center gap-2">
      {contenido.abiertoOtrasProvincias ? <InsigniaAbiertoOtrasProvincias /> : null}
      {variosDias ? (
        <Chip variant="soft" className="min-h-8 text-base">
          <CalendarRange data-icon="inline-start" aria-hidden="true" className="size-4" />
          Varios días
        </Chip>
      ) : null}
    </div>
  );
}

/** Hora del día de inicio, para la tarjeta próxima. */
export function HorarioCapacitacion({
  inicio,
  fin,
}: {
  inicio: string | null;
  fin: string | null;
}) {
  const rango = rangoHorario(inicio, fin);
  if (!rango) return null;
  return <p className="text-base font-semibold text-primary">{rango}</p>;
}

/**
 * Tarjeta «próxima» del listado público: bloque de fecha grande, título enlazado,
 * rango horario, insignias y bajada en texto plano (sin Markdown crudo).
 */
export function TarjetaCapacitacion({
  contenido,
  seccion,
}: {
  contenido: ContenidoPublico;
  seccion: "cursos" | "eventos";
}) {
  const bajada = recortar(textoPlano(contenido.cuerpo));
  return (
    <li className="flex gap-4 rounded-xl border border-border bg-card p-5">
      <BloqueFecha inicio={contenido.inicio} />
      <div className="flex min-w-0 flex-col gap-2">
        <h3 className="text-xl font-bold leading-snug">
          <Link href={`/${seccion}/${contenido.id}`} className="underline-offset-4 hover:underline">
            {contenido.titulo}
          </Link>
        </h3>
        <HorarioCapacitacion inicio={contenido.inicio} fin={contenido.fin} />
        <InsigniasCapacitacion contenido={contenido} />
        {bajada ? <p className="text-base leading-relaxed">{bajada}</p> : null}
      </div>
    </li>
  );
}

/**
 * Tarjeta destacada de la sección «En curso»: portada ilustrada de marca,
 * rango de fechas completo, horario e insignias.
 */
export function TarjetaCapacitacionEnCurso({
  contenido,
  seccion,
}: {
  contenido: ContenidoPublico;
  seccion: "cursos" | "eventos";
}) {
  return (
    <li className="overflow-hidden rounded-xl border border-border bg-card">
      <PortadaIlustrada tipo={contenido.tipo} semilla={contenido.id} className="h-36 sm:h-44" />
      <div className="flex flex-col gap-2 p-5">
        <h3 className="text-xl font-bold leading-snug">
          <Link href={`/${seccion}/${contenido.id}`} className="underline-offset-4 hover:underline">
            {contenido.titulo}
          </Link>
        </h3>
        <FechasCapacitacion inicio={contenido.inicio} fin={contenido.fin} />
        <HorarioCapacitacion inicio={contenido.inicio} fin={contenido.fin} />
        <InsigniasCapacitacion contenido={contenido} />
      </div>
    </li>
  );
}
