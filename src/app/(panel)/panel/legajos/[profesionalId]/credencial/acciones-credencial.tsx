"use client";

import { useRef, useState, useTransition } from "react";
import { CircleAlert, IdCard, ShieldX } from "lucide-react";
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
import {
  emitirCredencial,
  revocarCredencial,
  type FaltanteEmision,
} from "@/app/(panel)/panel/legajos/[profesionalId]/credencial/acciones";

/** Situación del faltante en texto visible, del catálogo de situaciones del circuito. */
function textoSituacionVisible(situacion: string): string {
  const textos: Record<string, string> = {
    sin_presentar: "Sin presentar",
    en_revision: "En revisión",
    observado: "Observado",
    rechazado: "Rechazado",
  };
  return textos[situacion] ?? situacion;
}

/**
 * Emisión y revocación de la credencial con confirmación. La clave de idempotencia se genera
 * una vez por intento de confirmación y se reutiliza solo si la persona reintenta después de
 * un error (así un doble envío no emite dos veces, RN-1.13).
 */
export function AccionesCredencial({
  profesionalId,
  hayCredencial,
}: {
  profesionalId: string;
  hayCredencial: boolean;
}) {
  const [pendiente, iniciar] = useTransition();
  const [aviso, setAviso] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [faltantes, setFaltantes] = useState<FaltanteEmision[]>([]);
  const [abiertoEmitir, setAbiertoEmitir] = useState(false);
  const [abiertoRevocar, setAbiertoRevocar] = useState(false);
  const claveReintento = useRef<string | null>(null);

  function confirmarEmision() {
    iniciar(async () => {
      const clave = claveReintento.current ?? crypto.randomUUID();
      const resultado = await emitirCredencial(profesionalId, clave);
      setAbiertoEmitir(false);
      if (resultado.ok) {
        claveReintento.current = null;
        setError(null);
        setFaltantes([]);
        setAviso("Credencial emitida.");
      } else {
        // Se conserva la clave: un reintento usa la misma y el backend no duplica.
        claveReintento.current = clave;
        setAviso(null);
        setError(resultado.mensaje);
        setFaltantes(resultado.faltantes ?? []);
      }
    });
  }

  function confirmarRevocacion() {
    iniciar(async () => {
      const resultado = await revocarCredencial(profesionalId);
      setAbiertoRevocar(false);
      if (resultado.ok) {
        setError(null);
        setAviso("Credencial revocada.");
      } else {
        setAviso(null);
        setError(resultado.mensaje);
      }
    });
  }

  return (
    <div className="flex flex-col gap-4 print:hidden">
      <div aria-live="polite" role="status" className="min-h-6">
        {aviso ? <p className="text-lg font-medium text-exito">{aviso}</p> : null}
      </div>
      {error ? (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-2xl border border-error bg-error-fondo p-4 text-error"
        >
          <CircleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
          <div className="flex flex-col gap-2">
            <p className="text-lg text-foreground">{error}</p>
            {faltantes.length > 0 ? (
              <ul className="flex flex-col gap-1.5">
                {faltantes.map((faltante) => (
                  <li key={faltante.codigo}>
                    <a
                      href={`/panel/legajos/${profesionalId}#documentacion`}
                      className="font-bold text-foreground underline underline-offset-4"
                    >
                      {faltante.nombre}
                    </a>
                    {faltante.situacion ? (
                      <span className="text-foreground">
                        {" "}
                        — {textoSituacionVisible(faltante.situacion)}
                      </span>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : null}
          </div>
        </div>
      ) : null}
      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        <AlertDialog open={abiertoEmitir} onOpenChange={setAbiertoEmitir}>
          <AlertDialogTrigger asChild>
            <Button type="button" disabled={pendiente}>
              <IdCard aria-hidden="true" />
              {hayCredencial ? "Emitir una nueva credencial" : "Emitir credencial"}
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>
                {hayCredencial ? "Emitir una nueva credencial" : "Emitir credencial"}
              </AlertDialogTitle>
              <AlertDialogDescription>
                Se emite una credencial nueva. Si había una vigente, deja de verificar y el QR
                impreso anterior queda inválido.
              </AlertDialogDescription>
              <p className="rounded-lg border border-advertencia/40 bg-advertencia-fondo px-3 py-2 text-base text-advertencia">
                Esta credencial es de prueba hasta que el Colegio tenga su dominio propio.
              </p>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel disabled={pendiente}>Cancelar</AlertDialogCancel>
              <Button type="button" disabled={pendiente} onClick={confirmarEmision}>
                {pendiente ? "Emitiendo…" : "Confirmar emisión"}
              </Button>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>

        {hayCredencial ? (
          <AlertDialog open={abiertoRevocar} onOpenChange={setAbiertoRevocar}>
            <AlertDialogTrigger asChild>
              <Button type="button" variant="destructive" disabled={pendiente}>
                <ShieldX aria-hidden="true" />
                Revocar credencial
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent>
              <AlertDialogHeader>
                <AlertDialogTitle>Revocar credencial</AlertDialogTitle>
                <AlertDialogDescription>
                  El QR impreso deja de verificar. Esta acción no se puede deshacer.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel disabled={pendiente}>Cancelar</AlertDialogCancel>
                <Button
                  type="button"
                  variant="destructive"
                  disabled={pendiente}
                  onClick={confirmarRevocacion}
                >
                  {pendiente ? "Revocando…" : "Confirmar revocación"}
                </Button>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        ) : null}
      </div>
    </div>
  );
}
