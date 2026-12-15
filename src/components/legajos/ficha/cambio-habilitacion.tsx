"use client";

import { useState, useTransition } from "react";
import type { EstadoHabilitacion } from "@/lib/api/tipos";
import { ETIQUETA_ESTADO_HABILITACION } from "@/lib/legajos/estado-habilitacion";
import { ESTADOS_HABILITACION } from "@/lib/api/tipos";
import { cambiarHabilitacion } from "@/app/(panel)/panel/legajos/[profesionalId]/acciones";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

/**
 * Cambio de habilitación con confirmación (T-1.08). Solo lo ven presidencia y secretaría;
 * la Server Action vuelve a validar el rol y el backend decide.
 */
export function CambioHabilitacion({
  profesionalId,
  estadoActual,
}: {
  profesionalId: string;
  estadoActual: EstadoHabilitacion;
}) {
  const opciones = ESTADOS_HABILITACION.filter((estado) => estado !== estadoActual);
  const [elegido, setElegido] = useState<EstadoHabilitacion>(opciones[0]);
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function confirmar() {
    iniciar(async () => {
      const resultado = await cambiarHabilitacion(profesionalId, elegido);
      setAbierto(false);
      if (resultado.ok) {
        setAviso("Habilitación actualizada.");
        // El estado aplicado ya no es una opción válida: se elige la primera que queda.
        // (El componente no se remonta al refrescar la ruta, así el aviso no se pierde.)
        const restante = ESTADOS_HABILITACION.find((estado) => estado !== elegido);
        if (restante) setElegido(restante);
      } else {
        setAviso(resultado.mensaje);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <fieldset className="flex flex-col gap-2">
        <legend className="text-base font-bold">Nuevo estado</legend>
        {opciones.map((estado) => (
          <label
            key={estado}
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-2xl border border-input bg-card px-4 py-3 has-checked:border-primary has-checked:bg-primary/10"
          >
            <input
              type="radio"
              name="nuevo-estado-habilitacion"
              value={estado}
              checked={elegido === estado}
              onChange={() => setElegido(estado)}
              className="size-5 accent-primary"
            />
            {ETIQUETA_ESTADO_HABILITACION[estado]}
          </label>
        ))}
      </fieldset>

      <div>
        <Button type="button" onClick={() => setAbierto(true)} disabled={pendiente}>
          Cambiar habilitación
        </Button>
      </div>

      <p aria-live="polite" className="text-lg font-bold">
        {aviso}
      </p>

      <AlertDialog open={abierto} onOpenChange={setAbierto}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar cambio de habilitación</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              Va a cambiar el estado a «{ETIQUETA_ESTADO_HABILITACION[elegido]}». El padrón público
              y la verificación del QR van a mostrar el nuevo estado en cuanto confirme.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button type="button" onClick={confirmar} disabled={pendiente}>
              {pendiente ? "Guardando…" : "Confirmar cambio"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
