"use client";

import { useState } from "react";
import { Button } from "@heroui/react";
import type { ContenidoPublico } from "@/lib/api/tipos";
import { formatearFecha } from "@/lib/formato";
import { clavesDias } from "./formato-fechas";
import { CalendarioActividades } from "./calendario-actividades";
import { TarjetaCapacitacion, TarjetaCapacitacionEnCurso } from "./tarjeta-capacitacion";

function cubreDia(contenido: ContenidoPublico, dia: string) {
  return clavesDias(contenido.inicio, contenido.fin).includes(dia);
}

/**
 * Listado público interactivo: secciones «En curso» / «Próximas» / «Anteriores» y un
 * calendario mensual que filtra las tarjetas del día elegido (todo client-side).
 * Sin JS el listado completo ya viene renderizado del servidor.
 */
export function ListadoInteractivo({
  enCurso,
  proximos,
  otros,
  mesInicial,
  seccion,
}: {
  enCurso: ContenidoPublico[];
  proximos: ContenidoPublico[];
  /** Terminados (con «Incluir terminados») y actividades sin fecha. */
  otros: ContenidoPublico[];
  /** «AAAA-MM-DD» dentro del mes en que abre el calendario. */
  mesInicial: string;
  seccion: "cursos" | "eventos";
}) {
  const [diaSeleccionado, setDiaSeleccionado] = useState<string | null>(null);

  const filtrar = (lista: ContenidoPublico[]) =>
    diaSeleccionado ? lista.filter((c) => cubreDia(c, diaSeleccionado)) : lista;
  const visiblesEnCurso = filtrar(enCurso);
  const visiblesProximos = filtrar(proximos);
  const visiblesOtros = filtrar(otros);

  const marcas: Record<string, "actividad"[]> = {};
  for (const c of [...enCurso, ...proximos, ...otros]) {
    for (const dia of clavesDias(c.inicio, c.fin)) {
      marcas[dia] = ["actividad"];
    }
  }

  return (
    <div className="flex flex-col gap-8 lg:flex-row lg:items-start">
      {/* En mobile el calendario va justo debajo de las tarjetas de resumen;
          en escritorio pasa a la columna derecha por `order`. */}
      <aside className="order-first flex w-full shrink-0 flex-col gap-3 rounded-xl border border-border bg-card p-4 lg:order-2 lg:w-80">
        <h2 className="text-xl font-bold">Calendario</h2>
        <CalendarioActividades
          ariaLabel="Calendario de actividades: elegí un día para filtrar"
          marcas={marcas}
          mesInicial={mesInicial}
          seleccionado={diaSeleccionado}
          onCambioDia={setDiaSeleccionado}
        />
        <div aria-live="polite" className="flex min-h-10 flex-wrap items-center gap-3 text-base">
          {diaSeleccionado ? (
            <>
              <span>
                Mostrando actividades del{" "}
                <strong>{formatearFecha(`${diaSeleccionado}T12:00:00`)}</strong>
              </span>
              <Button variant="tertiary" size="sm" onPress={() => setDiaSeleccionado(null)}>
                Ver todas
              </Button>
            </>
          ) : (
            <span className="text-muted-foreground">Los días marcados tienen actividades.</span>
          )}
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col gap-8 lg:order-1">
        {visiblesEnCurso.length > 0 ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">En curso</h2>
            <ul className="grid gap-4 sm:grid-cols-2" aria-live="polite">
              {visiblesEnCurso.map((contenido) => (
                <TarjetaCapacitacionEnCurso
                  key={contenido.id}
                  contenido={contenido}
                  seccion={seccion}
                />
              ))}
            </ul>
          </section>
        ) : null}

        {visiblesProximos.length > 0 ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">Próximas</h2>
            <ul className="grid gap-4" aria-live="polite">
              {visiblesProximos.map((contenido) => (
                <TarjetaCapacitacion key={contenido.id} contenido={contenido} seccion={seccion} />
              ))}
            </ul>
          </section>
        ) : null}

        {visiblesOtros.length > 0 ? (
          <section className="flex flex-col gap-4">
            <h2 className="text-2xl font-bold">Anteriores</h2>
            <ul className="grid gap-4" aria-live="polite">
              {visiblesOtros.map((contenido) => (
                <TarjetaCapacitacion key={contenido.id} contenido={contenido} seccion={seccion} />
              ))}
            </ul>
          </section>
        ) : null}

        {diaSeleccionado &&
        visiblesEnCurso.length + visiblesProximos.length + visiblesOtros.length === 0 ? (
          <p className="text-lg text-muted-foreground">No hay actividades ese día.</p>
        ) : null}
      </div>
    </div>
  );
}
