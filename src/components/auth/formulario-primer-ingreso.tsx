"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { TriangleAlert } from "lucide-react";
import { useFormStatus } from "react-dom";
import { cambiarContrasena, mantenerContrasenaInicial } from "@/lib/auth/primer-ingreso";
import { Button } from "@/components/ui/button";

function BotonMantener() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" variant="outline" className="w-full" disabled={pending}>
      {pending ? "Confirmando…" : "Mantener mi contraseña actual"}
    </Button>
  );
}

function BotonCambiar() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Cambiando…" : "Cambiar contraseña"}
    </Button>
  );
}

/**
 * Pantalla de primer ingreso: la contraseña inicial la generó el Colegio y acá la
 * persona elige mantenerla o cambiarla. Cambiarla es opcional; la pantalla se
 * vuelve a mostrar en cada ingreso hasta que se elija una de las dos opciones.
 */
export function FormularioPrimerIngreso({ volver = "" }: { volver?: string }) {
  const [estado, accion] = useActionState(cambiarContrasena, null);
  const [quiereCambiar, setQuiereCambiar] = useState(false);
  const referenciaError = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (estado?.error) referenciaError.current?.focus();
  }, [estado]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 rounded-xl border bg-card px-4 py-4 text-lg">
        <p>
          Su contraseña actual es la inicial que le entregó el Colegio. Puede mantenerla o elegir
          una nueva, como prefiera.
        </p>
        <p className="text-base text-muted-foreground">
          Si elige mantenerla, va a poder cambiarla más adelante. Esta pantalla vuelve a aparecer en
          cada ingreso hasta que decida.
        </p>
      </div>

      <form action={mantenerContrasenaInicial} className="flex flex-col">
        <input type="hidden" name="volver" value={volver} />
        <BotonMantener />
      </form>

      {!quiereCambiar ? (
        <Button type="button" size="lg" className="w-full" onClick={() => setQuiereCambiar(true)}>
          Quiero cambiarla ahora
        </Button>
      ) : (
        <form
          action={accion}
          noValidate
          className="flex flex-col gap-5 rounded-xl border bg-card px-4 py-4"
        >
          {estado?.error ? (
            <div
              ref={referenciaError}
              role="alert"
              tabIndex={-1}
              className="flex items-start gap-3 rounded-xl border border-error bg-error-fondo px-4 py-3 text-error outline-none"
            >
              <TriangleAlert aria-hidden="true" className="mt-1 size-5 shrink-0" />
              <p>{estado.error}</p>
            </div>
          ) : null}

          <input type="hidden" name="volver" value={volver} />

          <div className="flex flex-col gap-2">
            <label htmlFor="contrasenaActual" className="text-lg font-bold">
              Contraseña actual
            </label>
            <input
              id="contrasenaActual"
              name="contrasenaActual"
              type="password"
              required
              autoComplete="current-password"
              className="min-h-12 rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="contrasenaNueva" className="text-lg font-bold">
              Contraseña nueva
            </label>
            <input
              id="contrasenaNueva"
              name="contrasenaNueva"
              type="password"
              required
              autoComplete="new-password"
              className="min-h-12 rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
            <p className="text-base text-muted-foreground">
              Al menos 8 caracteres, con una letra, un número y un carácter especial de estos: ! @ #
              $ % &amp; * ? - _. No puede ser su DNI.
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <label htmlFor="confirmacion" className="text-lg font-bold">
              Repita la contraseña nueva
            </label>
            <input
              id="confirmacion"
              name="confirmacion"
              type="password"
              required
              autoComplete="new-password"
              className="min-h-12 rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <BotonCambiar />
        </form>
      )}
    </div>
  );
}
