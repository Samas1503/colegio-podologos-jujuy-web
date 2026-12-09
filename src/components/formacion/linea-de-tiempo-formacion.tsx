import { Award, BookOpen, FileCheck2, GraduationCap } from "lucide-react";
import { cn } from "@/lib/utils";
import type { ItemFormacion } from "@/lib/legajos/perfil";

/**
 * Formación profesional como línea de tiempo vertical desde md y tarjetas apiladas
 * en mobile. Semántica de lista ordenada: cada antecedente es un paso en el tiempo.
 * Sin imports de servidor: también la usa la ficha interna del legajo.
 * La marca «Respaldo documental registrado» describe lo registrado, no una verificación.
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
      <p className={cn("rounded-xl border border-dashed border-input bg-card p-6", className)}>
        Todavía no hay formación registrada.
      </p>
    );
  }

  return (
    <ol className={cn("flex flex-col gap-4 md:gap-0", className)}>
      {items.map((item, indice) => {
        const Icono = ICONO_TIPO[item.tipo];
        const fecha = fechaVisible(item);
        return (
          <li
            key={`${item.tipo}-${item.titulo}-${indice}`}
            className={cn(
              // En mobile, tarjeta apilada; desde md, fila de la línea de tiempo.
              "rounded-xl border border-border bg-card p-4 shadow-none md:rounded-none md:border-0 md:bg-transparent md:p-0",
              "md:grid md:grid-cols-[4.5rem_3rem_1fr] md:gap-x-3",
            )}
          >
            {/* Año destacado. */}
            <div className="md:pt-4 md:text-right">
              {fecha ? (
                <time
                  dateTime={fecha.dateTime}
                  className="cifra text-xl font-bold text-primary md:text-2xl"
                >
                  {fecha.texto}
                </time>
              ) : (
                <span className="text-base text-muted-foreground">Sin fecha</span>
              )}
            </div>

            {/* Nodo de la línea: ícono por tipo sobre la línea verde, con filete oro decorativo. */}
            <div
              aria-hidden="true"
              className="relative hidden md:block md:border-l-2 md:border-verde-300"
            >
              <span className="absolute top-4 -left-5 flex size-10 items-center justify-center rounded-full border-2 border-oro bg-primary text-primary-foreground">
                <Icono className="size-5" />
              </span>
            </div>

            {/* Contenido del antecedente. */}
            <div className="mt-3 flex flex-col gap-1.5 pb-1 md:mt-0 md:pt-3 md:pb-8">
              <div className="flex items-center gap-2 md:hidden">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground">
                  <Icono aria-hidden="true" className="size-4" />
                </span>
                <span className="text-base text-muted-foreground">{ETIQUETA_TIPO[item.tipo]}</span>
              </div>
              <p className="hidden text-base text-muted-foreground md:block">
                {ETIQUETA_TIPO[item.tipo]}
              </p>
              <h3 className="text-xl font-bold text-pretty">{item.titulo}</h3>
              <p className="text-lg">{item.institucion}</p>
              {item.horas ? (
                <p className="text-base text-muted-foreground">
                  <span className="cifra">{item.horas}</span> horas
                </p>
              ) : null}
              {item.detalle ? (
                <p className="text-base text-muted-foreground">{item.detalle}</p>
              ) : null}
              {item.respaldoDocumental ? (
                <p className="mt-1 inline-flex items-center gap-1.5 text-base font-bold text-exito">
                  <FileCheck2 aria-hidden="true" className="size-4 shrink-0" />
                  Respaldo documental registrado
                </p>
              ) : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}
