"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { EstadoSolicitudMatriculacion } from "@/lib/api/tipos";
import { transicionesVisibles } from "@/lib/solicitudes/estado";
import {
  aprobarSolicitud,
  observarSolicitud,
  rechazarSolicitud,
  type ResultadoResolucion,
} from "@/app/(panel)/panel/solicitudes-matriculacion/[solicitudId]/acciones";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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
 * Formulario de resolución de la solicitud (H-3.17/H-3.18, RN-3.15): aprobar exige
 * matrícula y confirma que se creará el legajo pendiente; observar y rechazar exigen
 * motivo; rechazar confirma por ser final. Las transiciones ofrecidas son exactamente
 * las del backend y los estados finales no muestran formulario.
 */
export function ResolucionSolicitud({
  solicitudId,
  estado,
}: {
  solicitudId: string;
  estado: EstadoSolicitudMatriculacion;
}) {
  const router = useRouter();
  const transiciones = transicionesVisibles(estado);
  const [matricula, setMatricula] = useState("");
  const [motivo, setMotivo] = useState("");
  const [errorMatricula, setErrorMatricula] = useState<string | null>(null);
  const [errorMotivo, setErrorMotivo] = useState<string | null>(null);
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);
  const [confirmando, setConfirmando] = useState<"aprobar" | "rechazar" | null>(null);
  const [enviando, setEnviando] = useState(false);

  if (!transiciones.puedeAprobar && !transiciones.puedeObservar && !transiciones.puedeRechazar) {
    return null;
  }

  const ejecutar = async (accion: () => Promise<ResultadoResolucion>) => {
    setEnviando(true);
    setErrorEnvio(null);
    const resultado = await accion();
    setEnviando(false);
    if (!resultado.ok) {
      setErrorEnvio(resultado.mensaje);
      return;
    }
    router.refresh();
  };

  const enviarAprobacion = () => {
    if (matricula.trim().length === 0) {
      setErrorMatricula("Escriba la matrícula que va a tener el legajo.");
      return;
    }
    setErrorMatricula(null);
    void ejecutar(() =>
      aprobarSolicitud(solicitudId, matricula.trim(), motivo.trim() || undefined),
    );
  };

  const enviarObservacion = () => {
    if (motivo.trim().length < 2) {
      setErrorMotivo("Escriba el motivo para contactar a la persona.");
      return;
    }
    setErrorMotivo(null);
    void ejecutar(() => observarSolicitud(solicitudId, motivo.trim()));
  };

  const enviarRechazo = () => {
    if (motivo.trim().length < 2) {
      setErrorMotivo("Escriba el motivo para contactar a la persona.");
      return;
    }
    setErrorMotivo(null);
    void ejecutar(() => rechazarSolicitud(solicitudId, motivo.trim()));
  };

  return (
    <section aria-labelledby="titulo-resolucion" className="flex flex-col gap-5">
      <h2 id="titulo-resolucion" className="text-2xl font-bold">
        Resolver la solicitud
      </h2>

      {errorEnvio ? (
        <p
          role="alert"
          className="rounded-xl border border-error bg-error-fondo px-4 py-3 text-lg text-error"
        >
          {errorEnvio}
        </p>
      ) : null}

      {transiciones.puedeAprobar ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="resolucion-matricula">Matrícula para el legajo</Label>
          <Input
            id="resolucion-matricula"
            value={matricula}
            onChange={(evento) => setMatricula(evento.target.value)}
            placeholder="MP-0000"
            autoComplete="off"
            aria-invalid={Boolean(errorMatricula)}
            aria-describedby={errorMatricula ? "error-resolucion-matricula" : undefined}
          />
          {errorMatricula ? (
            <p id="error-resolucion-matricula" className="text-base text-error">
              {errorMatricula}
            </p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="resolucion-motivo">
          Motivo{transiciones.puedeAprobar ? " (obligatorio para observar o rechazar)" : ""}
        </Label>
        <textarea
          id="resolucion-motivo"
          value={motivo}
          onChange={(evento) => setMotivo(evento.target.value)}
          rows={3}
          maxLength={500}
          aria-invalid={Boolean(errorMotivo)}
          aria-describedby={errorMotivo ? "error-resolucion-motivo" : undefined}
          className="min-h-12 w-full rounded-xl border border-input bg-transparent px-3.5 py-2 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
        {errorMotivo ? (
          <p id="error-resolucion-motivo" className="text-base text-error">
            {errorMotivo}
          </p>
        ) : null}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
        {transiciones.puedeAprobar ? (
          <Button
            type="button"
            className="min-h-12"
            disabled={enviando}
            onClick={() => {
              if (matricula.trim().length === 0) {
                setErrorMatricula("Escriba la matrícula que va a tener el legajo.");
                return;
              }
              setErrorMatricula(null);
              setConfirmando("aprobar");
            }}
          >
            Aprobar e iniciar el legajo
          </Button>
        ) : null}
        {transiciones.puedeObservar ? (
          <Button
            type="button"
            variant="outline"
            className="min-h-12"
            disabled={enviando}
            onClick={enviarObservacion}
          >
            Observar y pedir correcciones
          </Button>
        ) : null}
        {transiciones.puedeRechazar ? (
          <Button
            type="button"
            variant="destructive"
            className="min-h-12"
            disabled={enviando}
            onClick={() => setConfirmando("rechazar")}
          >
            Rechazar la solicitud
          </Button>
        ) : null}
      </div>

      <AlertDialog
        open={confirmando === "aprobar"}
        onOpenChange={(open) => !open && setConfirmando(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Aprobar la solicitud</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              Se va a crear un legajo en estado pendiente con la matrícula{" "}
              <span className="cifra font-bold">{matricula.trim()}</span>. La habilitación y la
              credencial siguen el circuito habitual de documentación.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <Button
              type="button"
              disabled={enviando}
              onClick={() => {
                setConfirmando(null);
                enviarAprobacion();
              }}
            >
              Confirmar aprobación
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <AlertDialog
        open={confirmando === "rechazar"}
        onOpenChange={(open) => !open && setConfirmando(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Rechazar la solicitud</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              El rechazo es final: la solicitud no se puede volver a resolver. El motivo queda
              registrado para contactar a la persona.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Volver</AlertDialogCancel>
            <Button
              type="button"
              variant="destructive"
              disabled={enviando}
              onClick={() => {
                setConfirmando(null);
                enviarRechazo();
              }}
            >
              Confirmar rechazo
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </section>
  );
}
