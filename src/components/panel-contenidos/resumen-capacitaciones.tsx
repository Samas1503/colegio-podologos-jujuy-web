import { CalendarClock, FileEdit, Globe, Trash2 } from "lucide-react";
import { Card } from "@heroui/react";
import type { Contenido } from "@/lib/api/tipos";
import { claveDiaIso, clavesDias } from "@/components/capacitaciones/formato-fechas";
import { ahoraMs } from "@/lib/formato";
import {
  CalendarioActividades,
  type MarcaDia,
} from "@/components/capacitaciones/calendario-actividades";

function TarjetaKpi({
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
      <div className="grid min-w-0 flex-1 gap-4 sm:grid-cols-2">
        <TarjetaKpi
          titulo="Publicados"
          cantidad={publicados}
          icono={<Globe className="size-5" aria-hidden="true" />}
          claseBadge="bg-exito-fondo text-exito"
        />
        <TarjetaKpi
          titulo="Borradores"
          cantidad={borradores}
          icono={<FileEdit className="size-5" aria-hidden="true" />}
          claseBadge="bg-info-fondo text-info"
        />
        <TarjetaKpi
          titulo="Próximos"
          cantidad={proximos}
          icono={<CalendarClock className="size-5" aria-hidden="true" />}
          claseBadge="bg-secondary text-primary"
        />
        {eliminados !== null ? (
          <TarjetaKpi
            titulo="Eliminados"
            cantidad={eliminados}
            icono={<Trash2 className="size-5" aria-hidden="true" />}
            claseBadge="bg-error-fondo text-error"
          />
        ) : null}
      </div>
      <aside className="flex w-full shrink-0 flex-col gap-2 rounded-xl border border-border bg-card p-4 lg:w-80">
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
              className="size-1.5 rounded-full border-[1.5px] border-oro-600"
            />
            Borrador
          </span>
        </p>
      </aside>
    </div>
  );
}
