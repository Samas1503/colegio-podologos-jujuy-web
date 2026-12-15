"use client";

import { useState } from "react";
import { Calendar } from "@heroui/react";
import { parseDate } from "@internationalized/date";
import type { DateValue } from "@internationalized/date";
import { cn } from "@/lib/utils";

/** Estado visual de un día marcado: punto lleno o aro (para distinguir sin depender del color). */
export type MarcaDia = "actividad" | "publicado" | "borrador";

const CELDA =
  "min-h-11 text-base data-[today=true]:bg-acento-1-suave data-[today=true]:font-bold " +
  "data-[today=true]:text-acento-1-texto data-[selected=true]:bg-primary " +
  "data-[selected=true]:text-primary-foreground";

const NAV = "size-11 [&_svg]:size-5";

/**
 * Calendario mensual con indicadores por día (`Calendar.CellIndicator`).
 * `marcas` usa claves «AAAA-MM-DD» (las de `clavesDias`, en zona Jujuy).
 * Con `onCambioDia` el día elegido se reporta para filtrar; sin él es solo lectura.
 */
export function CalendarioActividades({
  marcas,
  mesInicial,
  seleccionado,
  onCambioDia,
  ariaLabel,
  className,
}: {
  marcas: Record<string, MarcaDia[]>;
  /** «AAAA-MM-DD» del mes que se abre primero (actividad más próxima o hoy). */
  mesInicial: string;
  seleccionado?: string | null;
  onCambioDia?: (dia: string | null) => void;
  ariaLabel: string;
  className?: string;
}) {
  const [enfoque, setEnfoque] = useState<DateValue>(() => parseDate(mesInicial));

  return (
    <Calendar
      aria-label={ariaLabel}
      className={cn("w-full max-w-none", className)}
      focusedValue={enfoque}
      onFocusChange={(v: DateValue) => setEnfoque(v)}
      value={seleccionado ? parseDate(seleccionado) : null}
      onChange={(v) => onCambioDia?.(v ? String(v) : null)}
      isReadOnly={!onCambioDia}
    >
      <Calendar.Header>
        <Calendar.Heading className="text-base font-bold normal-case first-letter:uppercase" />
        <Calendar.NavButton slot="previous" className={NAV} />
        <Calendar.NavButton slot="next" className={NAV} />
      </Calendar.Header>
      <Calendar.Grid>
        <Calendar.GridHeader>
          {(d) => (
            <Calendar.HeaderCell className="text-sm font-bold text-muted-foreground">
              {d}
            </Calendar.HeaderCell>
          )}
        </Calendar.GridHeader>
        <Calendar.GridBody>
          {(date) => (
            <Calendar.Cell date={date} className={CELDA}>
              {({ formattedDate }) => (
                <>
                  {formattedDate}
                  {(marcas[String(date)] ?? []).map((marca) =>
                    marca === "borrador" ? (
                      <span
                        key={marca}
                        aria-hidden="true"
                        className="absolute bottom-1 left-1/2 inline-block size-2 -translate-x-1/2 rounded-full border-2 border-acento-3 bg-transparent"
                      />
                    ) : (
                      <Calendar.CellIndicator
                        key={marca}
                        className={cn(
                          "size-2 rounded-full",
                          marca === "publicado" ? "bg-exito" : "bg-acento-2",
                        )}
                      />
                    ),
                  )}
                </>
              )}
            </Calendar.Cell>
          )}
        </Calendar.GridBody>
      </Calendar.Grid>
    </Calendar>
  );
}
