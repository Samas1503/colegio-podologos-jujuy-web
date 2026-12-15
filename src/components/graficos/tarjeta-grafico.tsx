import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

/** Contenedor de un gráfico o bloque del tablero: título como encabezado y contenido. */
export function TarjetaGrafico({
  id,
  titulo,
  descripcion,
  accion,
  nivel = 2,
  className,
  children,
}: {
  id: string;
  titulo: string;
  descripcion?: string;
  accion?: ReactNode;
  nivel?: 2 | 3;
  className?: string;
  children: ReactNode;
}) {
  const Encabezado = nivel === 2 ? "h2" : "h3";
  return (
    <section
      aria-labelledby={id}
      className={cn(
        "animacion-entrada flex min-w-0 flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm md:p-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="flex min-w-0 flex-col gap-1">
          <Encabezado id={id} className="text-xl font-bold text-balance">
            {titulo}
          </Encabezado>
          {descripcion ? <p className="text-base text-muted-foreground">{descripcion}</p> : null}
        </div>
        {accion}
      </div>
      {children}
    </section>
  );
}
