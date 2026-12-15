"use client";

import { useActionState, useEffect, useRef } from "react";
import { TriangleAlert } from "lucide-react";
import { useFormStatus } from "react-dom";
import { ingresarContrasena } from "@/lib/auth/ingresar-contrasena";
import { Button } from "@/components/ui/button";

function BotonIngresar() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Ingresando…" : "Ingresar"}
    </Button>
  );
}

/**
 * Formulario de ingreso con identificador (username, DNI o correo) y contraseña.
 * Es la vía real de acceso: convive con el selector de usuarios ficticios del
 * modo desarrollo y, a futuro, con el ingreso con Google.
 */
export function FormularioIngresoContrasena({ volver = "" }: { volver?: string }) {
  const [estado, accion] = useActionState(ingresarContrasena, null);
  const referenciaError = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (estado?.error) referenciaError.current?.focus();
  }, [estado]);

  return (
    <form action={accion} className="flex flex-col gap-5">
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
          className="min-h-12 rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      <div className="flex flex-col gap-2">
        <label htmlFor="contrasena" className="text-lg font-bold">
          Contraseña
        </label>
        <input
          id="contrasena"
          name="contrasena"
          type="password"
          required
          autoComplete="current-password"
          className="min-h-12 rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      </div>

      <BotonIngresar />
    </form>
  );
}
