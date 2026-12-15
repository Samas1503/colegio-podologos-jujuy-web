import Link from "next/link";
import type { EstadoRegistro } from "@/lib/api/tipos";
import { hrefUsuarios } from "@/components/usuarios/dominio";
import { cn } from "@/lib/utils";

const PESTANAS: { estado: EstadoRegistro; etiqueta: string }[] = [
  { estado: "pendiente", etiqueta: "Pendientes" },
  { estado: "validado", etiqueta: "Validados" },
  { estado: "rechazado", etiqueta: "Rechazados" },
];

/** Pestañas de estado en la URL, navegables con teclado y con la actual marcada. */
export function FiltroEstadoUsuarios({ estadoActual }: { estadoActual: EstadoRegistro }) {
  return (
    <nav aria-label="Filtrar usuarios por estado del registro">
      <ul className="flex flex-col gap-2 sm:flex-row sm:flex-wrap">
        {PESTANAS.map((pestana) => {
          const activa = pestana.estado === estadoActual;
          return (
            <li key={pestana.estado}>
              <Link
                href={hrefUsuarios(pestana.estado)}
                aria-current={activa ? "page" : undefined}
                className={cn(
                  "flex min-h-12 items-center justify-center rounded-full border px-5 py-2 text-lg font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                  activa
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-input bg-card text-foreground hover:bg-acento-1-suave",
                )}
              >
                {pestana.etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
