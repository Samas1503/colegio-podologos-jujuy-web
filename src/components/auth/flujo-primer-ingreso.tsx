"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, KeyRound, ShieldCheck, TriangleAlert } from "lucide-react";
import { useFormStatus } from "react-dom";
import { cambiarContrasena, mantenerContrasenaInicial } from "@/lib/auth/contrasena";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const CLASE_CAMPO =
  "min-h-12 w-full rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

function AvisoError({ error }: { error: string }) {
  const referencia = useRef<HTMLDivElement>(null);
  useEffect(() => {
    referencia.current?.focus();
  }, []);
  return (
    <div
      ref={referencia}
      role="alert"
      tabIndex={-1}
      className="flex items-start gap-3 rounded-xl border border-error bg-error-fondo px-4 py-3 text-error outline-none"
    >
      <TriangleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
      <p>{error}</p>
    </div>
  );
}

function CampoContrasena({
  id,
  nombre,
  etiqueta,
  autoCompletado,
  pista,
}: {
  id: string;
  nombre: string;
  etiqueta: string;
  autoCompletado: string;
  pista?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-lg font-bold">
        {etiqueta}
      </label>
      <div className="relative">
        <input
          id={id}
          name={nombre}
          type={visible ? "text" : "password"}
          required
          autoComplete={autoCompletado}
          className={cn(CLASE_CAMPO, "pr-14")}
          aria-describedby={pista ? `${id}-pista` : undefined}
        />
        <button
          type="button"
          onClick={() => setVisible((valor) => !valor)}
          aria-label={
            visible ? `Ocultar ${etiqueta.toLowerCase()}` : `Mostrar ${etiqueta.toLowerCase()}`
          }
          aria-pressed={visible}
          className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-acento-1-fondo hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
        >
          {visible ? (
            <EyeOff aria-hidden="true" className="size-5" />
          ) : (
            <Eye aria-hidden="true" className="size-5" />
          )}
        </button>
      </div>
      {pista ? (
        <p id={`${id}-pista`} className="text-base text-muted-foreground">
          {pista}
        </p>
      ) : null}
    </div>
  );
}

function BotonMantener() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant="outline" size="lg" disabled={pending}>
      {pending ? "Confirmando…" : "Mantener la contraseña inicial"}
    </Button>
  );
}

function BotonGuardar() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Guardando…" : "Guardar contraseña nueva"}
    </Button>
  );
}

/**
 * Resolución de la contraseña inicial (`debeOfrecerCambio` del ingreso): la persona elige
 * cambiarla ahora —el camino recomendado— o mantener la que le entregó el Colegio.
 */
export function FlujoPrimerIngreso({ volver }: { volver: string }) {
  const [paso, setPaso] = useState<"elegir" | "cambiar">("elegir");
  const [estadoCambio, accionCambio] = useActionState(cambiarContrasena, null);
  const [estadoMantener, accionMantener] = useActionState(mantenerContrasenaInicial, null);

  if (paso === "cambiar") {
    return (
      <form action={accionCambio} className="flex flex-col gap-6">
        {estadoCambio?.error ? <AvisoError error={estadoCambio.error} /> : null}
        <input type="hidden" name="volver" value={volver} />

        <CampoContrasena
          id="contrasenaActual"
          nombre="contrasenaActual"
          etiqueta="Contraseña actual"
          autoCompletado="current-password"
          pista="La contraseña inicial que le entregó el Colegio."
        />
        <CampoContrasena
          id="contrasenaNueva"
          nombre="contrasenaNueva"
          etiqueta="Contraseña nueva"
          autoCompletado="new-password"
          pista="Al menos 8 caracteres, con una letra, un número y un carácter especial de ! @ # $ % & * ? - _. No puede ser su DNI."
        />
        <CampoContrasena
          id="contrasenaRepetida"
          nombre="contrasenaRepetida"
          etiqueta="Repita la contraseña nueva"
          autoCompletado="new-password"
        />

        <BotonGuardar />
        <button
          type="button"
          onClick={() => setPaso("elegir")}
          className="min-h-12 rounded-full px-4 text-center text-lg font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Volver a las opciones
        </button>
      </form>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {estadoMantener?.error ? <AvisoError error={estadoMantener.error} /> : null}

      <div className="flex items-start gap-4 rounded-2xl border border-acento-1-borde bg-acento-1-fondo px-5 py-4">
        <KeyRound aria-hidden="true" className="mt-1 size-6 shrink-0 text-acento-1-texto" />
        <p className="text-lg">
          Ingresó con la contraseña inicial que le entregó el Colegio. Por seguridad, le
          recomendamos cambiarla ahora por una que solo usted conozca.
        </p>
      </div>

      <div className="flex flex-col gap-3">
        <Button type="button" size="lg" className="w-full" onClick={() => setPaso("cambiar")}>
          <ShieldCheck aria-hidden="true" className="size-5" />
          Cambiar la contraseña
        </Button>
        <form action={accionMantener} className="flex flex-col">
          <input type="hidden" name="volver" value={volver} />
          <BotonMantener />
        </form>
      </div>
    </div>
  );
}
