import Link from "next/link";
import { connection } from "next/server";
import { Card } from "@heroui/react";
import { CalendarClock, Globe, PlayCircle } from "lucide-react";
import { contenidosPublicos } from "@/lib/api/publico-servidor";
import { ahoraMs } from "@/lib/formato";
import type { ContenidoPublico, TipoContenido } from "@/lib/api/tipos";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { claveDiaIso } from "./formato-fechas";
import { FiltrosCapacitaciones, type FiltrosCapacitacion } from "./filtros-capacitaciones";
import { ListadoInteractivo } from "./listado-interactivo";

export type ConfigSeccion = {
  tipo: TipoContenido;
  seccion: "cursos" | "eventos";
  textoError: string;
  textoVacio: string;
};

/** Lee los filtros de la URL (searchParams ya await-eados por la página). */
export function leerFiltros(searchParams: Record<string, string | string[] | undefined>) {
  const valor = (clave: string) => {
    const crudo = searchParams[clave];
    return Array.isArray(crudo) ? crudo[0] : crudo;
  };
  return {
    abiertoOtrasProvincias: valor("abiertoOtrasProvincias") === "true",
    incluirTerminados: valor("vigentes") === "false",
  } satisfies FiltrosCapacitacion;
}

/** Skeleton con la forma de los filtros y las tarjetas del listado. */
export function EsqueletoListado() {
  return (
    <ZonaCargando etiqueta="Cargando capacitaciones…">
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </ZonaCargando>
  );
}

function TarjetaEstadistica({
  titulo,
  cantidad,
  icono,
  claseBadge,
}: {
  titulo: string;
  cantidad: number;
  icono: React.ReactNode;
  claseBadge: string;
}) {
  return (
    <Card className="flex-row items-center gap-4 p-4">
      <span
        aria-hidden="true"
        className={`flex size-11 shrink-0 items-center justify-center rounded-full ${claseBadge}`}
      >
        {icono}
      </span>
      <div className="flex flex-col">
        <span className="text-3xl font-bold leading-none cifra">{cantidad}</span>
        <span className="text-base text-muted-foreground">{titulo}</span>
      </div>
    </Card>
  );
}

function estaEnCurso(c: ContenidoPublico, ahora: number) {
  if (!c.inicio) return false;
  const inicio = Date.parse(c.inicio);
  const fin = c.fin ? Date.parse(c.fin) : Number.POSITIVE_INFINITY;
  return inicio <= ahora && ahora <= fin;
}

function esProxima(c: ContenidoPublico, ahora: number) {
  if (estaEnCurso(c, ahora)) return false;
  if (!c.inicio) return false;
  // Sin fin explícito se la considera puntual de un día: próxima mientras no haya pasado.
  const limite = c.fin ? Date.parse(c.fin) : Date.parse(c.inicio) + 24 * 60 * 60 * 1000;
  return limite > ahora;
}

/**
 * Listado público de cursos o eventos: pide `contenidosPublicos` en el servidor
 * (caché corta compartida), con filtros en la URL. Sin inscripción ni precios: no es alcance.
 * Las tarjetas de resumen cuentan los mismos datos que se listan.
 */
export async function ListadoCapacitaciones({
  config,
  filtros,
}: {
  config: ConfigSeccion;
  filtros: FiltrosCapacitacion;
}) {
  let datos;
  try {
    datos = await contenidosPublicos({
      tipo: config.tipo,
      abiertoOtrasProvincias: filtros.abiertoOtrasProvincias || undefined,
      vigentes: filtros.incluirTerminados ? false : undefined,
      limite: 50,
    });
  } catch (error) {
    return <EstadoPorError error={error} textoError={config.textoError} />;
  }

  if (datos.datos.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <FiltrosCapacitaciones accion={`/${config.seccion}`} filtros={filtros} />
        <EstadoVacio
          titulo={config.textoVacio}
          descripcion={
            filtros.incluirTerminados
              ? "Cuando el Colegio publique una nueva capacitación va a aparecer acá."
              : "Puede probar marcando «Incluir terminados» para ver las capacitaciones que ya pasaron."
          }
          accion={
            <Link href="/" className="font-semibold text-primary underline underline-offset-4">
              Volver al inicio
            </Link>
          }
        />
      </div>
    );
  }

  // Particionar por vigencia exige el instante actual: `connection()` lo fija al request
  // (sin esto, el prerender de Next 16 rechaza leer el reloj).
  await connection();
  const ahora = ahoraMs();
  const enCurso = datos.datos.filter((c) => estaEnCurso(c, ahora));
  const proximos = datos.datos.filter((c) => esProxima(c, ahora));
  const otros = datos.datos.filter((c) => !estaEnCurso(c, ahora) && !esProxima(c, ahora));
  const abiertas = datos.datos.filter((c) => c.abiertoOtrasProvincias).length;

  // El calendario abre en el mes de la próxima actividad, o en el actual si no hay.
  const primerProximo = [...proximos, ...enCurso].sort(
    (a, b) => Date.parse(a.inicio ?? "") - Date.parse(b.inicio ?? ""),
  )[0];
  const mesInicial = claveDiaIso(primerProximo?.inicio ?? new Date(ahora));

  return (
    <div className="flex flex-col gap-6">
      <FiltrosCapacitaciones accion={`/${config.seccion}`} filtros={filtros} />
      <div className="grid gap-4 sm:grid-cols-3">
        <TarjetaEstadistica
          titulo="Próximas"
          cantidad={proximos.length}
          icono={<CalendarClock className="size-5" aria-hidden="true" />}
          claseBadge="bg-secondary text-primary"
        />
        <TarjetaEstadistica
          titulo="En curso"
          cantidad={enCurso.length}
          icono={<PlayCircle className="size-5" aria-hidden="true" />}
          claseBadge="bg-exito-fondo text-exito"
        />
        <TarjetaEstadistica
          titulo="Abiertas a otras provincias"
          cantidad={abiertas}
          icono={<Globe className="size-5" aria-hidden="true" />}
          claseBadge="bg-oro-100 text-oro-800"
        />
      </div>
      <ListadoInteractivo
        enCurso={enCurso}
        proximos={proximos}
        otros={otros}
        mesInicial={mesInicial}
        seccion={config.seccion}
      />
    </div>
  );
}
