"use client";

import { useActionState, useEffect, useRef } from "react";
import { TriangleAlert, UserRound } from "lucide-react";
import { useFormStatus } from "react-dom";
import { USUARIOS_DEV, type UsuarioDev } from "@/lib/api/tipos";
import { ingresar } from "@/lib/auth/ingresar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Etiquetas humanas del selector de usuario de prueba (solo desarrollo). */
const ETIQUETA_USUARIO_DEV: Record<UsuarioDev, string> = {
  presidencia: "Presidencia",
  secretaria: "Secretaría",
  tesoreria: "Tesorería",
  profesional: "Profesional matriculado",
  "profesional-sin-legajo": "Profesional sin legajo vinculado",
  paciente: "Paciente (sin acceso al portal)",
  "administrador-institucion": "Administración de la institución",
};

function BotonIngresar() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" size="lg" className="w-full" disabled={pending}>
      {pending ? "Ingresando…" : "Entrar con usuario de prueba"}
    </Button>
  );
}

/**
 * Selector de usuario de prueba del modo desarrollo. Tarjetas seleccionables grandes (radio).
 * El formulario de correo y contraseña llega con Supabase Auth (etapa 1).
 */
export function FormularioIngreso({
  volver = "",
  pedirClave = false,
}: {
  volver?: string;
  /** En el sandbox desplegado el backend exige la clave compartida del entorno. */
  pedirClave?: boolean;
}) {
  const [estado, accion] = useActionState(ingresar, null);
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

      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-lg font-bold">Usuario de prueba</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {USUARIOS_DEV.map((clave) => (
            <label
              key={clave}
              className={cn(
                "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-input bg-card px-4 py-3 text-lg",
                "has-checked:border-primary has-checked:bg-primary/10 has-checked:font-bold",
                "has-focus-visible:border-ring has-focus-visible:ring-3 has-focus-visible:ring-ring/50",
              )}
            >
              <input type="radio" name="usuario" value={clave} required className="size-5" />
              <UserRound aria-hidden="true" className="size-5 shrink-0 text-muted-foreground" />
              {ETIQUETA_USUARIO_DEV[clave]}
            </label>
          ))}
        </div>
      </fieldset>

      {pedirClave ? (
        <div className="flex flex-col gap-2">
          <label htmlFor="clave" className="text-lg font-bold">
            Clave del entorno
          </label>
          <input
            id="clave"
            name="clave"
            type="password"
            required
            autoComplete="off"
            className="min-h-12 rounded-xl border border-input bg-card px-4 py-3 text-lg outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          <p className="text-base text-muted-foreground">
            La demo es compartida: la clave la tiene quien la presenta.
          </p>
        </div>
      ) : null}

      <BotonIngresar />
    </form>
  );
}
