"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff, TriangleAlert } from "lucide-react";
import { useFormStatus } from "react-dom";
import { ingresar } from "@/lib/auth/ingresar";
import { Button } from "@/components/ui/button";

function BotonIngresar() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Ingresando…" : "Ingresar"}
    </Button>
  );
}

const CLASE_CAMPO =
  "min-h-12 w-full rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * Ingreso con credenciales propias: usuario, DNI o correo y contraseña.
 * El backend detecta el tipo de identificador; el 401 es uniforme y la interfaz
 * tampoco revela qué parte falló.
 */
export function FormularioIngreso({ volver = "" }: { volver?: string }) {
  const [estado, accion] = useActionState(ingresar, null);
  const [mostrarContrasena, setMostrarContrasena] = useState(false);
  const referenciaError = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (estado?.error) referenciaError.current?.focus();
  }, [estado]);

  return (
    <form action={accion} className="flex flex-col gap-6">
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
        <label htmlFor="identificador" className="text-lg font-bold">
          Usuario, DNI o correo
        </label>
        <input
          id="identificador"
          name="identificador"
          type="text"
          required
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          className={CLASE_CAMPO}
          aria-describedby="pista-identificador"
        />
        <p id="pista-identificador" className="text-base text-muted-foreground">
          Por ejemplo mpardo, su DNI con o sin puntos, o su correo.
        </p>
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contrasena" className="text-lg font-bold">
          Contraseña
        </label>
        <div className="relative">
          <input
            id="contrasena"
            name="contrasena"
            type={mostrarContrasena ? "text" : "password"}
            required
            autoComplete="current-password"
            className={`${CLASE_CAMPO} pr-14`}
          />
          <button
            type="button"
            onClick={() => setMostrarContrasena((valor) => !valor)}
            aria-label={mostrarContrasena ? "Ocultar la contraseña" : "Mostrar la contraseña"}
            aria-pressed={mostrarContrasena}
            className="absolute top-1/2 right-2 flex size-11 -translate-y-1/2 items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-acento-1-fondo hover:text-foreground focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:outline-none"
          >
            {mostrarContrasena ? (
              <EyeOff aria-hidden="true" className="size-5" />
            ) : (
              <Eye aria-hidden="true" className="size-5" />
            )}
          </button>
        </div>
      </div>

      <BotonIngresar />
    </form>
  );
}
