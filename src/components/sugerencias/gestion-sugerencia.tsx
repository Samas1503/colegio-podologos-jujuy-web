"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EstadoSugerencia } from "@/lib/api/tipos";
import {
  transicionesSugerencia,
  LARGO_MINIMO_TEXTO,
  LARGO_MAXIMO_TEXTO,
} from "@/lib/sugerencias/estado";
import { gestionarSugerencia } from "@/app/(panel)/panel/sugerencias/[sugerenciaId]/acciones";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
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
 * Acciones de gestión de la bandeja (H-3Q.3, RN-3Q.U5): tomar en revisión, responder
 * y cerrar, solo cuando la transición es válida según la máquina del backend. Cerrar
 * confirma y avisa que es final; sin respuesta registrada lo dice expresamente.
 */
export function GestionSugerencia({
  sugerenciaId,
  estado,
  tieneRespuesta,
}: {
  sugerenciaId: string;
  estado: EstadoSugerencia;
  tieneRespuesta: boolean;
}) {
  const router = useRouter();
  const transiciones = transicionesSugerencia(estado);
  const [respondiendo, setRespondiendo] = useState(false);
  const [respuesta, setRespuesta] = useState("");
  const [errorRespuesta, setErrorRespuesta] = useState<string | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [confirmandoCierre, setConfirmandoCierre] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (estado === "cerrada") {
    return (
      <p className="rounded-xl border border-border bg-card px-4 py-3 text-base text-muted-foreground">
        Esta sugerencia está cerrada y no admite más acciones.
      </p>
    );
  }

  const ejecutar = async (destino: EstadoSugerencia, textoRespuesta?: string) => {
    setEnviando(true);
    setErrorEnvio(null);
    const resultado = await gestionarSugerencia(sugerenciaId, destino, textoRespuesta);
    setEnviando(false);
    if (!resultado.ok) {
      setErrorEnvio(resultado.mensaje);
      router.refresh();
      return;
    }
    setRespondiendo(false);
    setRespuesta("");
    router.refresh();
  };

  const enviarRespuesta = () => {
    const largo = respuesta.trim().length;
    if (largo < LARGO_MINIMO_TEXTO || largo > LARGO_MAXIMO_TEXTO) {
      setErrorRespuesta(
        `La respuesta tiene que tener entre ${LARGO_MINIMO_TEXTO} y ${LARGO_MAXIMO_TEXTO} caracteres.`,
      );
      return;
    }
    setErrorRespuesta(null);
    void ejecutar("respondida", respuesta.trim());
  };

  return (
    <section aria-labelledby="titulo-gestion" className="flex flex-col gap-4">
      <h2 id="titulo-gestion" className="text-2xl font-bold">
        Gestión
      </h2>

      {errorEnvio ? (
        <p
          role="alert"
          className="rounded-xl border border-error bg-error-fondo px-4 py-3 text-lg text-error"
        >
          {errorEnvio}
        </p>
      ) : null}

      {respondiendo ? (
        <div className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="respuesta-sugerencia">Respuesta para el registro</Label>
            <textarea
              id="respuesta-sugerencia"
              value={respuesta}
              onChange={(evento) => setRespuesta(evento.target.value)}
              rows={4}
              maxLength={LARGO_MAXIMO_TEXTO}
              aria-invalid={Boolean(errorRespuesta)}
              aria-describedby={errorRespuesta ? "error-respuesta-sugerencia" : undefined}
              className="min-h-24 w-full rounded-xl border border-input bg-transparent px-3.5 py-2 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            {errorRespuesta ? (
              <p id="error-respuesta-sugerencia" className="text-base text-error">
                {errorRespuesta}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button
              type="button"
              className="min-h-12"
              disabled={enviando}
              onClick={enviarRespuesta}
            >
              Guardar respuesta
            </Button>
            <Button
              type="button"
              variant="outline"
              className="min-h-12"
              onClick={() => setRespondiendo(false)}
            >
              Cancelar
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          {transiciones.puedeRevisar ? (
            <Button
              type="button"
              className="min-h-12"
              disabled={enviando}
              onClick={() => void ejecutar("en_revision")}
            >
              Tomar en revisión
            </Button>
          ) : null}
          {transiciones.puedeResponder ? (
            <Button
              type="button"
              className="min-h-12"
              disabled={enviando}
              onClick={() => setRespondiendo(true)}
            >
              Responder
            </Button>
          ) : null}
          {transiciones.puedeCerrar ? (
            <Button
              type="button"
              variant="outline"
              className="min-h-12"
              disabled={enviando}
              onClick={() => setConfirmandoCierre(true)}
            >
              Cerrar
            </Button>
          ) : null}
        </div>
      )}

      <AlertDialog open={confirmandoCierre} onOpenChange={setConfirmandoCierre}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Cerrar la sugerencia</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              Una vez cerrada no se puede reabrir.
              {tieneRespuesta ? "" : " Se cierra sin respuesta registrada."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={enviando}
              onClick={() => {
                setConfirmandoCierre(false);
                void ejecutar("cerrada");
              }}
            >
              Confirmar cierre
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
