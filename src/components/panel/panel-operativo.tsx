import Link from "next/link";
import { Activity, FileWarning, Files, UserCheck, UserPlus, Users } from "lucide-react";
import type { PanelResumen } from "@/lib/api/tipos";
import { fechaRelativa } from "@/lib/legajos/actividad";
import { textoEventoActividad } from "@/lib/panel/actividad";

/**
 * Panel de inicio operativo de presidencia y secretaría (H-1.27, RN-1.22):
 * tarjetas de conteo que enlazan a la vista filtrada, la documentación incompleta
 * y la actividad reciente minimizada (tipo de evento en texto claro, cuándo y el
 * legajo afectado; nunca actor, IP ni diff).
 */
export function PanelOperativo({ resumen, ahora }: { resumen: PanelResumen; ahora: Date }) {
  const tarjetas = [
    {
      etiqueta: "Matriculados registrados",
      valor: resumen.matriculados.registrados,
      href: "/panel/legajos",
      Icono: Users,
    },
    {
      etiqueta: "Habilitados",
      valor: resumen.matriculados.habilitados,
      href: "/panel/legajos?estadoHabilitacion=habilitado",
      Icono: UserCheck,
    },
    {
      etiqueta: "Pendientes de habilitación",
      valor: resumen.matriculados.pendientes,
      href: "/panel/legajos?estadoHabilitacion=pendiente",
      Icono: UserPlus,
    },
    {
      etiqueta: "Con documentación incompleta",
      valor: resumen.documentacion.incompletos,
      href: "/panel/legajos?vista=documentacion",
      Icono: FileWarning,
    },
    {
      etiqueta: "Presentaciones en revisión",
      valor: resumen.documentacion.presentacionesEnRevision,
      href: "/panel/legajos?vista=documentacion",
      Icono: Files,
    },
  ];

  return (
    <section aria-labelledby="panel-operativo" className="flex flex-col gap-6">
      <h2 id="panel-operativo" className="text-2xl font-bold">
        Estado del padrón y la documentación
      </h2>

      <ul className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {tarjetas.map(({ etiqueta, valor, href, Icono }) => (
          <li key={etiqueta}>
            <Link
              href={href}
              className="flex min-h-24 items-center gap-4 rounded-xl border border-border bg-card p-4 shadow-sm transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span
                aria-hidden="true"
                className="flex size-12 shrink-0 items-center justify-center rounded-full bg-verde-100 text-primary"
              >
                <Icono className="size-6" />
              </span>
              <span className="flex flex-col">
                <span className="cifra text-3xl font-bold">{valor}</span>
                <span className="text-base text-muted-foreground">{etiqueta}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>

      <div className="flex flex-col gap-3">
        <h3 className="flex items-center gap-2 text-xl font-bold">
          <Activity aria-hidden="true" className="size-5" />
          Actividad reciente
        </h3>
        {resumen.actividadReciente.length === 0 ? (
          <p className="text-lg text-muted-foreground">Todavía no hay actividad registrada.</p>
        ) : (
          <ul className="flex flex-col gap-2">
            {resumen.actividadReciente.map((evento, indice) => (
              <li
                key={`${evento.tipo}-${evento.ocurridoEn}-${indice}`}
                className="flex flex-wrap items-baseline gap-x-3 gap-y-1 rounded-xl border border-border bg-card px-4 py-3"
              >
                <span className="text-lg font-bold">{textoEventoActividad(evento.tipo)}</span>
                {evento.profesional ? (
                  <Link
                    href={`/panel/legajos/${evento.profesional.id}`}
                    className="font-bold text-primary underline underline-offset-4"
                  >
                    {evento.profesional.nombreCompleto}
                  </Link>
                ) : null}
                <time
                  dateTime={evento.ocurridoEn}
                  className="text-base text-muted-foreground"
                >
                  {fechaRelativa(evento.ocurridoEn, ahora)}
                </time>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
