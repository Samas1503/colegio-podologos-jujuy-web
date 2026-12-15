import { Award, BookOpen, FileCheck2, FileX2, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import { CLASES_ACENTO, acentoPorIndice } from "@/lib/tema/acentos";
import type { ItemFormacion } from "@/lib/legajos/perfil";

/**
 * Formación profesional como línea de tiempo vertical: un riel continuo a la
 * izquierda con un marcador circular por antecedente (ícono según el tipo) y
 * tarjetas suaves con el contenido. Semántica de lista ordenada: cada
 * antecedente es un paso en el tiempo.
 * El chip de respaldo documental describe lo registrado, no una verificación.
 * Sin imports de servidor: también la usa la ficha interna del legajo.
 */

const ICONO_TIPO = {
  titulo: GraduationCap,
  certificacion: Award,
  curso: BookOpen,
} as const;

const ETIQUETA_TIPO = {
  titulo: "Título o diploma",
  certificacion: "Certificación o especialización",
  curso: "Curso",
} as const;

/** El año destacado sale de la fecha exacta si hay, si no del año declarado. */
function fechaVisible(item: ItemFormacion): { texto: string; dateTime: string } | null {
  if (item.fecha) {
    const tiempo = new Date(item.fecha);
    if (!Number.isNaN(tiempo.getTime())) {
      return { texto: String(tiempo.getUTCFullYear()), dateTime: item.fecha };
    }
  }
  if (item.anio != null) return { texto: String(item.anio), dateTime: String(item.anio) };
  return null;
}

export function LineaDeTiempoFormacion({
  items,
  className,
}: {
  items: ItemFormacion[];
  className?: string;
}) {
  if (items.length === 0) {
    return (
      <p className={cn("rounded-2xl border border-dashed border-input bg-card p-6", className)}>
        Todavía no hay formación registrada.
      </p>
    );
  }

  return (
    <ol className={cn("relative flex flex-col gap-6", className)}>
      {/* Riel vertical continuo, centrado en los marcadores (size-11 → centro 1.375rem). */}
      <span
        aria-hidden="true"
        className="absolute top-[1.375rem] bottom-[1.375rem] left-[1.375rem] w-0.5 -translate-x-1/2 rounded-full bg-acento-1-borde"
      />
      {items.map((item, indice) => {
        const Icono = ICONO_TIPO[item.tipo];
        const fecha = fechaVisible(item);
        const acento = CLASES_ACENTO[acentoPorIndice(indice)];
        return (
          <li
            key={`${item.tipo}-${item.titulo}-${indice}`}
            className="relative flex items-start gap-4 sm:gap-5"
          >
            {/* Marcador del riel: círculo de marca con ícono por tipo. */}
            <span
              aria-hidden="true"
              className={cn(
                "relative z-10 flex size-11 shrink-0 items-center justify-center rounded-full border-2",
                acento.borde,
                acento.base,
              )}
            >
              <Icono className="size-5" />
            </span>

            {/* Tarjeta suave del antecedente. */}
            <div
              className={cn(
                "min-w-0 flex-1 rounded-2xl border border-border p-4 shadow-sm sm:p-5",
                acento.suave,
              )}
            >
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1 text-base text-muted-foreground">
                <span>{ETIQUETA_TIPO[item.tipo]}</span>
                {fecha ? (
                  <>
                    <span aria-hidden="true">·</span>
                    <time dateTime={fecha.dateTime} className="cifra font-bold text-foreground">
                      {fecha.texto}
                    </time>
                  </>
                ) : null}
              </div>
              <h3 className="mt-1 text-xl font-bold text-pretty">{item.titulo}</h3>
              <p className="text-lg">{item.institucion}</p>
              {item.horas ? (
                <p className="mt-1 text-base text-muted-foreground">
                  <span className="cifra">{item.horas}</span> horas
                </p>
              ) : null}
              {item.detalle ? (
                <p className="mt-1 text-base text-muted-foreground">{item.detalle}</p>
              ) : null}
              <p className="mt-3">
                {item.respaldoDocumental ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-exito/40 bg-exito-fondo px-3 py-1 text-base font-bold text-exito">
                    <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />
                    Con respaldo documental
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-card px-3 py-1 text-base text-muted-foreground">
                    <FileX2 aria-hidden="true" className="size-4 shrink-0" />
                    Sin respaldo documental
                  </span>
                )}
              </p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
