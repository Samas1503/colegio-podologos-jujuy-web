"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { Documento } from "@/lib/api/tipos";
import {
  accionesDeRevision,
  esMotivoValido,
  LONGITUD_MAXIMA_MOTIVO,
  type AccionRevision,
} from "@/lib/documentacion/circuito";
import { revisarDocumento } from "@/app/(panel)/panel/legajos/[profesionalId]/acciones";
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

const TEXTOS_ACCION: Record<AccionRevision, string> = {
  aprobar: "Aprobar",
  observar: "Observar",
  rechazar: "Rechazar",
};

const PASTILLAS_ACCION: Record<AccionRevision, string> = {
  aprobar: "aprobado",
  observar: "observado",
  rechazar: "rechazado",
};

/**
 * Circuito de revisión del personal (H-1.22, RN-1.17): las acciones que no aplican
 * al estado actual no se renderizan. Aprobar pide confirmación simple; observar y
 * rechazar exigen el motivo que el profesional va a ver completo.
 */
export function RevisionDocumento({
  profesionalId,
  documento,
}: {
  profesionalId: string;
  documento: Documento;
}) {
  const router = useRouter();
  const acciones = accionesDeRevision(documento.estado);
  const [accionElegida, setAccionElegida] = useState<AccionRevision | null>(null);
  const [motivo, setMotivo] = useState("");
  const [errorMotivo, setErrorMotivo] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  if (acciones.length === 0) return null;

  function cerrar() {
    setAccionElegida(null);
    setMotivo("");
    setErrorMotivo(null);
  }

  function confirmar() {
    if (!accionElegida) return;
    if (accionElegida !== "aprobar" && !esMotivoValido(motivo)) {
      setErrorMotivo("Escriba el motivo: es obligatorio y lo va a ver el profesional.");
      return;
    }
    const accion = accionElegida;
    iniciar(async () => {
      const resultado = await revisarDocumento(
        profesionalId,
        documento.id,
        accion,
        accion === "aprobar" ? undefined : motivo.trim(),
      );
      cerrar();
      if (resultado.ok) {
        setAviso(`Documento ${PASTILLAS_ACCION[accion]}.`);
      } else {
        setAviso(resultado.mensaje);
      }
      router.refresh();
    });
  }

  const exigeMotivo = accionElegida !== null && accionElegida !== "aprobar";

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {acciones.map((accion) => (
          <Button
            key={accion}
            type="button"
            variant={accion === "aprobar" ? "default" : "outline"}
            size="sm"
            className="min-h-12"
            onClick={() => {
              setAviso(null);
              setAccionElegida(accion);
            }}
            disabled={pendiente}
          >
            {TEXTOS_ACCION[accion]}
          </Button>
        ))}
      </div>

      {aviso ? (
        <p aria-live="polite" className="text-base font-bold">
          {aviso}
        </p>
      ) : null}

      <AlertDialog
        open={accionElegida !== null}
        onOpenChange={(abierto) => {
          if (!abierto) cerrar();
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {accionElegida ? `${TEXTOS_ACCION[accionElegida]} el documento` : "Revisar documento"}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              {accionElegida === "aprobar"
                ? `Va a aprobar «${documento.tipoDocumento.nombre}». El documento cuenta para la documentación obligatoria en cuanto confirme.`
                : accionElegida === "observar"
                  ? `Va a observar «${documento.tipoDocumento.nombre}». El profesional va a ver el motivo completo en su página de documentación.`
                  : `Va a rechazar «${documento.tipoDocumento.nombre}». El profesional va a ver el motivo completo y tendrá que presentarlo de nuevo.`}
            </AlertDialogDescription>
          </AlertDialogHeader>

          {exigeMotivo ? (
            <div className="flex flex-col gap-2">
              <Label htmlFor={`motivo-${documento.id}`}>Motivo de la revisión</Label>
              <textarea
                id={`motivo-${documento.id}`}
                value={motivo}
                onChange={(evento) => {
                  setMotivo(evento.target.value);
                  setErrorMotivo(null);
                }}
                rows={3}
                maxLength={LONGITUD_MAXIMA_MOTIVO}
                aria-describedby={`motivo-ayuda-${documento.id}`}
                aria-invalid={errorMotivo ? true : undefined}
                className="w-full rounded-xl border border-input bg-card px-3.5 py-2.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
              <div className="flex items-baseline justify-between gap-3">
                <p id={`motivo-ayuda-${documento.id}`} className="text-base text-muted-foreground">
                  Obligatorio. El profesional lo va a ver completo.
                </p>
                <p className="text-base text-muted-foreground cifra" aria-hidden="true">
                  {motivo.length}/{LONGITUD_MAXIMA_MOTIVO}
                </p>
              </div>
              {errorMotivo ? (
                <p role="alert" className="text-base font-bold text-error">
                  {errorMotivo}
                </p>
              ) : null}
            </div>
          ) : null}

          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button type="button" onClick={confirmar} disabled={pendiente}>
              {pendiente ? "Guardando…" : "Confirmar"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
