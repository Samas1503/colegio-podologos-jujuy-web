import { TriangleAlert } from "lucide-react";

/**
 * Banda informativa del ADR 0008: hasta que el Colegio tenga dominio propio, las
 * credenciales impresas y emitidas son de prueba. No bloquea la operación.
 */
export function AvisoCredencialPrueba() {
  return (
    <div
      role="note"
      className="flex items-start gap-2 rounded-xl border border-advertencia/40 bg-advertencia-fondo px-4 py-3 print:hidden"
    >
      <TriangleAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0 text-advertencia" />
      <p className="text-lg text-advertencia">
        Las credenciales emitidas son de prueba hasta que el Colegio tenga su dominio propio.
      </p>
    </div>
  );
}
