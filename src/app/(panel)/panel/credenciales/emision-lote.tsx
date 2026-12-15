"use client";

import { useState, useTransition } from "react";
import { CircleAlert, IdCard } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { emitirCredencialesFaltantes } from "@/app/(panel)/panel/credenciales/acciones";

/**
 * Emisión en lote de las credenciales faltantes, con confirmación. El resultado
 * se anuncia en un status aria-live; la página se revalida desde la acción.
 */
export function EmisionLote({ cantidadFaltantes }: { cantidadFaltantes: number }) {
  const [pendiente, iniciar] = useTransition();
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState<string | null>(null);
  const [fallidas, setFallidas] = useState<{ nombre: string; mensaje: string }[] | null>(null);
  const cantidad = cantidadFaltantes;

  function confirmar() {
    iniciar(async () => {
      // La acción no recibe la lista: recalcula los faltantes en el servidor.
      const resultado = await emitirCredencialesFaltantes();
      setAbierto(false);
      setFallidas(resultado.fallidas.length > 0 ? resultado.fallidas : null);
      setAviso(
        `Se emitieron ${resultado.emitidas} credenciales` +
          (resultado.fallidas.length > 0 ? ` y ${resultado.fallidas.length} fallaron.` : "."),
      );
    });
  }

  return (
    <div className="flex flex-col gap-3">
      <div aria-live="polite" role="status" className="min-h-6">
        {aviso ? <p className="text-lg font-medium text-exito">{aviso}</p> : null}
      </div>
      {fallidas ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-error bg-error-fondo p-4 text-error"
        >
          <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
          <div className="text-lg text-foreground">
            <p className="font-medium">No pudimos emitir algunas credenciales:</p>
            <ul className="list-disc pl-5">
              {fallidas.map((falla) => (
                <li key={falla.nombre || falla.mensaje}>
                  {falla.nombre ? `${falla.nombre}: ` : ""}
                  {falla.mensaje}
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : null}
      <div>
        <AlertDialog open={abierto} onOpenChange={setAbierto}>
          <AlertDialogTrigger asChild>
            <Button type="button" disabled={pendiente || cantidad === 0}>
              <IdCard aria-hidden="true" />
              Emitir las faltantes ({cantidad})
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Emitir las faltantes</AlertDialogTitle>
              <AlertDialogDescription>
                Se van a emitir {cantidad} credenciales nuevas, una por cada profesional habilitado
                sin credencial. Cada una tendrá su propio QR de verificación.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pendiente}>Cancelar</AlertDialogCancel>
              <Button type="button" disabled={pendiente} onClick={confirmar}>
                {pendiente ? "Emitiendo…" : `Emitir ${cantidad} credenciales`}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </div>
    </div>
  );
}
