import { CalendarClock, FileEdit, Globe, Trash2 } from "lucide-react";
import type { Contenido } from "@/lib/api/tipos";
import { claveDiaIso, clavesDias } from "@/components/capacitaciones/formato-fechas";
import { ahoraMs } from "@/lib/formato";
import {
  CalendarioActividades,
  type MarcaDia,
} from "@/components/capacitaciones/calendario-actividades";
import { TarjetaIndicador } from "@/components/graficos/tarjeta-indicador";

/**
 * Resumen de cursos y eventos del panel: tarjetas KPI sobre los datos ya cargados
 * (`eliminados` llega solo si el usuario puede verlos) y un calendario mensual que
 * marca los días con actividad, distinguiendo publicados (punto lleno) de
 * borradores (aro) por forma además de color.
 */
export function ResumenCapacitaciones({
  contenidos,
  eliminados,
}: {
  contenidos: Contenido[];
  /** null cuando el usuario no puede ver eliminados: la tarjeta no se muestra. */
  eliminados: number | null;
}) {
  const ahora = ahoraMs();
  const publicados = contenidos.filter((c) => c.publicado).length;
  const borradores = contenidos.filter((c) => !c.publicado).length;
  const proximos = contenidos.filter((c) => c.inicio && Date.parse(c.inicio) > ahora).length;

  const marcas: Record<string, MarcaDia[]> = {};
  for (const c of contenidos) {
    const marca: MarcaDia = c.publicado ? "publicado" : "borrador";
    for (const dia of clavesDias(c.inicio, c.fin)) {
      marcas[dia] = marcas[dia] ? [...new Set([...marcas[dia], marca])] : [marca];
    }
  }
  const proximoMasCercano = [...contenidos]
    .filter((c) => c.inicio && Date.parse(c.inicio) > ahora)
    .sort((a, b) => Date.parse(a.inicio!) - Date.parse(b.inicio!))[0];
  const mesInicial = claveDiaIso(proximoMasCercano?.inicio ?? new Date(ahora));

  return (
    <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
      <ul
        aria-label="Indicadores de contenidos"
        className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2"
      >
        <li>
          <TarjetaIndicador etiqueta="Publicados" valor={publicados} icono={Globe} acento={1} />
        </li>
        <li>
          <TarjetaIndicador etiqueta="Borradores" valor={borradores} icono={FileEdit} acento={2} />
        </li>
        <li>
          <TarjetaIndicador etiqueta="Próximos" valor={proximos} icono={CalendarClock} acento={3} />
        </li>
        {eliminados !== null ? (
          <li>
            <TarjetaIndicador etiqueta="Eliminados" valor={eliminados} icono={Trash2} acento={4} />
          </li>
        ) : null}
      </ul>
      <aside className="flex w-full shrink-0 flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm lg:w-80">
        <CalendarioActividades
          ariaLabel="Calendario de cursos y eventos"
          marcas={marcas}
          mesInicial={mesInicial}
        />
        <p className="flex flex-wrap items-center gap-4 text-base text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span aria-hidden="true" className="size-1.5 rounded-full bg-exito" />
            Publicado
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden="true"
              className="size-1.5 rounded-full border-[1.5px] border-acento-3"
            />
            Borrador
          </span>
        </p>
      </aside>
    </div>
  );
}
