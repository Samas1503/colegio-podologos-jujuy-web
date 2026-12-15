"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import type { Contenido, TipoContenido } from "@/lib/api/tipos";
import {
  guardarCambiosContenido,
  guardarNuevoContenido,
  type EstadoFormularioContenido,
} from "@/lib/contenidos/acciones";
import {
  ETIQUETA_TIPO_CONTENIDO,
  esTipoCapacitacion,
  isoAFechaLocal,
} from "@/lib/contenidos/validacion";
import { ContenidoMarkdown } from "@/components/contenido/markdown";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CLASE_CONTROL =
  "w-full rounded-xl border border-input bg-card px-3.5 py-3 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-error";

function ErrorCampo({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p id={id} className="text-base font-bold text-error">
      {mensaje}
    </p>
  );
}

/**
 * Formulario de alta y edición de contenidos (etapa 3): Markdown con vista previa renderizada
 * con el mismo componente público, validación en español con resumen arriba y errores por campo.
 * «Guardar borrador»/«Guardar cambios» y «Publicar …» son acciones explícitas (RN-3.7).
 */
export function FormularioContenido({
  modo,
  contenido,
  tiposPermitidos,
  tipoInicial,
  rutaVolver,
}: {
  modo: "nuevo" | "edicion";
  contenido?: Contenido;
  tiposPermitidos: TipoContenido[];
  tipoInicial: TipoContenido;
  rutaVolver: string;
}) {
  const accion =
    modo === "edicion" && contenido
      ? guardarCambiosContenido.bind(null, contenido.id)
      : guardarNuevoContenido;
  const [estado, ejecutar, pendiente] = useActionState<EstadoFormularioContenido | null, FormData>(
    accion,
    null,
  );

  const [tipo, setTipo] = useState<TipoContenido>(contenido?.tipo ?? tipoInicial);
  const [titulo, setTitulo] = useState(contenido?.titulo ?? "");
  const [cuerpo, setCuerpo] = useState(contenido?.cuerpo ?? "");
  const [vistaPrevia, setVistaPrevia] = useState(false);

  const resumenRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (estado && !estado.ok && estado.errores) resumenRef.current?.focus();
  }, [estado]);

  const errores = estado && !estado.ok ? estado.errores : undefined;
  const conFechas = esTipoCapacitacion(tipo);
  const yaPublicado = modo === "edicion" && contenido?.publicado;

  return (
    <form action={ejecutar} className="flex flex-col gap-6" noValidate>
      {estado && !estado.ok ? (
        <div
          ref={resumenRef}
          tabIndex={-1}
          role="alert"
          className="flex flex-col gap-2 rounded-2xl border border-error bg-error-fondo p-4 outline-none"
        >
          <p className="text-lg font-bold text-error">{estado.mensaje}</p>
          {errores ? (
            <ul className="list-disc pl-6 text-base text-error">
              {Object.values(errores).map((mensaje) => (
                <li key={mensaje}>{mensaje}</li>
              ))}
            </ul>
          ) : null}
        </div>
      ) : null}

      <p aria-live="polite" className="min-h-7 text-lg font-bold text-exito">
        {estado?.ok ? estado.mensaje : null}
      </p>

      <div className="flex flex-col gap-2">
        <Label htmlFor="campo-tipo">Tipo de contenido</Label>
        <select
          id="campo-tipo"
          name="tipo"
          value={tipo}
          onChange={(evento) => setTipo(evento.target.value as TipoContenido)}
          className={CLASE_CONTROL}
          aria-invalid={errores?.tipo ? true : undefined}
          aria-describedby={errores?.tipo ? "error-tipo" : undefined}
        >
          {tiposPermitidos.map((opcion) => (
            <option key={opcion} value={opcion}>
              {ETIQUETA_TIPO_CONTENIDO[opcion]}
            </option>
          ))}
        </select>
        <ErrorCampo id="error-tipo" mensaje={errores?.tipo} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="campo-titulo">Título</Label>
        <Input
          id="campo-titulo"
          name="titulo"
          value={titulo}
          onChange={(evento) => setTitulo(evento.target.value)}
          required
          maxLength={200}
          aria-invalid={errores?.titulo ? true : undefined}
          aria-describedby={errores?.titulo ? "error-titulo" : undefined}
        />
        <ErrorCampo id="error-titulo" mensaje={errores?.titulo} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="campo-cuerpo">Cuerpo (Markdown)</Label>
        <p id="ayuda-cuerpo" className="text-base text-muted-foreground">
          Puede usar formato Markdown: **negrita**, listas con guiones y títulos con ##. No se
          permite HTML.
        </p>
        <textarea
          id="campo-cuerpo"
          name="cuerpo"
          value={cuerpo}
          onChange={(evento) => setCuerpo(evento.target.value)}
          rows={10}
          className={CLASE_CONTROL}
          aria-describedby={`ayuda-cuerpo${errores?.cuerpo ? " error-cuerpo" : ""}`}
          aria-invalid={errores?.cuerpo ? true : undefined}
        />
        <ErrorCampo id="error-cuerpo" mensaje={errores?.cuerpo} />
        <div>
          <Button
            type="button"
            variant="outline"
            onClick={() => setVistaPrevia((valor) => !valor)}
            aria-expanded={vistaPrevia}
          >
            {vistaPrevia ? (
              <>
                <EyeOff aria-hidden="true" className="size-4" /> Ocultar vista previa
              </>
            ) : (
              <>
                <Eye aria-hidden="true" className="size-4" /> Ver vista previa
              </>
            )}
          </Button>
        </div>
        {vistaPrevia ? (
          <div
            className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm"
            data-testid="vista-previa"
          >
            <h2 className="text-2xl font-bold">{titulo || "Sin título"}</h2>
            <ContenidoMarkdown texto={cuerpo} />
          </div>
        ) : null}
      </div>

      {conFechas ? (
        <div className="grid gap-4 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="campo-inicio">Inicio</Label>
            <input
              id="campo-inicio"
              type="datetime-local"
              name="inicio"
              defaultValue={contenido?.inicio ? isoAFechaLocal(contenido.inicio) : ""}
              className={CLASE_CONTROL}
              aria-invalid={errores?.inicio ? true : undefined}
              aria-describedby={errores?.inicio ? "error-inicio" : undefined}
            />
            <ErrorCampo id="error-inicio" mensaje={errores?.inicio} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="campo-fin">Fin</Label>
            <input
              id="campo-fin"
              type="datetime-local"
              name="fin"
              defaultValue={contenido?.fin ? isoAFechaLocal(contenido.fin) : ""}
              className={CLASE_CONTROL}
              aria-invalid={errores?.fin ? true : undefined}
              aria-describedby={errores?.fin ? "error-fin" : undefined}
            />
            <ErrorCampo id="error-fin" mensaje={errores?.fin} />
          </div>
        </div>
      ) : null}

      {conFechas ? (
        <div className="flex flex-col gap-2">
          <label
            htmlFor="campo-abierto"
            className="flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-input bg-card px-4 py-3 has-checked:border-primary"
          >
            <input
              id="campo-abierto"
              type="checkbox"
              name="abiertoOtrasProvincias"
              defaultChecked={contenido?.abiertoOtrasProvincias ?? false}
              className="size-5 accent-primary"
              aria-describedby={errores?.abiertoOtrasProvincias ? "error-abierto" : undefined}
              aria-invalid={errores?.abiertoOtrasProvincias ? true : undefined}
            />
            Abierto a matriculados de otras provincias
          </label>
          <ErrorCampo id="error-abierto" mensaje={errores?.abiertoOtrasProvincias} />
        </div>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        {modo === "nuevo" ? (
          <Button
            type="submit"
            name="intencion"
            value="borrador"
            variant="outline"
            disabled={pendiente}
          >
            Guardar borrador
          </Button>
        ) : (
          <Button
            type="submit"
            name="intencion"
            value="cambios"
            variant="outline"
            disabled={pendiente}
          >
            Guardar cambios
          </Button>
        )}
        {!yaPublicado ? (
          <Button type="submit" name="intencion" value="publicar" disabled={pendiente}>
            {pendiente
              ? "Guardando…"
              : `Publicar ${tipo === "curso" ? "curso" : tipo === "evento" ? "evento" : ""}`.trim()}
          </Button>
        ) : null}
        <Link
          href={rutaVolver}
          className="rounded-sm px-2 py-3 font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Volver al listado
        </Link>
      </div>
    </form>
  );
}
