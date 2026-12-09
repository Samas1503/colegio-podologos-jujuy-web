import type { ReactNode } from "react";

/**
 * Envuelve los skeletons de una pantalla: anuncia la carga una sola vez a lectores de pantalla.
 * Los skeletons van adentro con la forma del contenido final, no un spinner solo.
 */
export function ZonaCargando({
  etiqueta = "Cargando…",
  children,
}: {
  etiqueta?: string;
  children: ReactNode;
}) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className="flex flex-col gap-4">
      <span className="sr-only">{etiqueta}</span>
      <div aria-hidden="true" className="flex flex-col gap-4">
        {children}
      </div>
    </div>
  );
}
