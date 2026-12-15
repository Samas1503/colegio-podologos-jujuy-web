"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { esMotivoValido, LONGITUD_MAXIMA_MOTIVO } from "@/lib/documentacion/circuito";
import {
  revocarValidacionFormacionItem,
  validarFormacionItem,
} from "@/app/(panel)/panel/legajos/[profesionalId]/acciones";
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
 * Acciones de validación de un ítem de formación para el personal con `formacion.validar`
 * (H-1.25). Validar solo se ofrece con respaldo aprobado; revocar exige motivo y el ítem
 * desaparece del perfil público al volver a pendiente.
 */
export function ValidacionFormacion({
  profesionalId,
  formacionId,
  estadoValidacion,
  respaldoAprobado,
}: {
  profesionalId: string;
  formacionId: string;
  estadoValidacion: "pendiente" | "validada";
  /** El documento de respaldo del ítem está aprobado (RN-1.20). */
  respaldoAprobado: boolean;
}) {
  const router = useRouter();
  const [abiertoValidar, setAbiertoValidar] = useState(false);
  const [abiertoRevocar, setAbiertoRevocar] = useState(false);
  const [motivo, setMotivo] = useState("");
  const [errorMotivo, setErrorMotivo] = useState<string | null>(null);
  const [aviso, setAviso] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function confirmarValidacion() {
    iniciar(async () => {
      const resultado = await validarFormacionItem(profesionalId, formacionId);
      setAbiertoValidar(false);
      setAviso(resultado.ok ? "Formación validada." : resultado.mensaje);
      router.refresh();
    });
  }

  function confirmarRevocacion() {
    if (!esMotivoValido(motivo)) {
      setErrorMotivo("Escriba el motivo: es obligatorio.");
      return;
    }
    iniciar(async () => {
      const resultado = await revocarValidacionFormacionItem(
        profesionalId,
        formacionId,
        motivo.trim(),
      );
      setAbiertoRevocar(false);
      setMotivo("");
      setErrorMotivo(null);
      setAviso(resultado.ok ? "Validación revocada." : resultado.mensaje);
      router.refresh();
    });
  }

  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap gap-2">
        {estadoValidacion === "pendiente" ? (
          respaldoAprobado ? (
            <Button
              type="button"
              size="sm"
              className="min-h-12"
              onClick={() => {
                setAviso(null);
                setAbiertoValidar(true);
              }}
              disabled={pendiente}
            >
              Validar
            </Button>
          ) : (
            <p className="max-w-md text-base text-muted-foreground">
              Primero tiene que estar aprobado el documento de respaldo.
            </p>
          )
        ) : (
          <Button
            type="button"
            size="sm"
            variant="outline"
            className="min-h-12"
            onClick={() => {
              setAviso(null);
              setAbiertoRevocar(true);
            }}
            disabled={pendiente}
          >
            Revocar validación
          </Button>
        )}
      </div>

      {aviso ? (
        <p aria-live="polite" className="text-base font-bold">
          {aviso}
        </p>
      ) : null}

      <AlertDialog open={abiertoValidar} onOpenChange={setAbiertoValidar}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Validar la formación</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              La validación certifica que el ítem coincide con su documento de respaldo aprobado. En
              cuanto confirme, esta formación empieza a mostrarse en el perfil público.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button type="button" onClick={confirmarValidacion} disabled={pendiente}>
              {pendiente ? "Validando…" : "Confirmar validación"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={abiertoRevocar}
        onOpenChange={(abierto) => {
          setAbiertoRevocar(abierto);
          if (!abierto) {
            setMotivo("");
            setErrorMotivo(null);
          }
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Revocar la validación</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              El ítem vuelve a «Pendiente de validación» y deja de mostrarse en el perfil público.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`motivo-revocar-${formacionId}`}>Motivo de la revocación</Label>
            <textarea
              id={`motivo-revocar-${formacionId}`}
              value={motivo}
              onChange={(evento) => {
                setMotivo(evento.target.value);
                setErrorMotivo(null);
              }}
              rows={3}
              maxLength={LONGITUD_MAXIMA_MOTIVO}
              aria-invalid={errorMotivo ? true : undefined}
              className="w-full rounded-lg border border-input bg-card px-3.5 py-2.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <p className="text-base text-muted-foreground cifra" aria-hidden="true">
              {motivo.length}/{LONGITUD_MAXIMA_MOTIVO}
            </p>
            {errorMotivo ? (
              <p role="alert" className="text-base font-bold text-error">
                {errorMotivo}
              </p>
            ) : null}
          </div>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button type="button" onClick={confirmarRevocacion} disabled={pendiente}>
              {pendiente ? "Revocando…" : "Confirmar revocación"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
