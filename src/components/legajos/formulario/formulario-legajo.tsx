"use client";

import Link from "next/link";
import { useActionState, useEffect, useRef, useState } from "react";
import { esEstadoHabilitacion } from "@/lib/legajos/estado-habilitacion";
import {
  BORRADOR_LEGAJO_VACIO,
  type BorradorLegajo,
  type ErroresLegajo,
} from "@/lib/legajos/validacion-alta";
import {
  crearLegajo,
  guardarCambiosLegajo,
  type DatosInicialesEdicion,
  type EstadoFormularioLegajo,
} from "@/components/legajos/formulario/acciones";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const CLASE_CONTROL =
  "w-full rounded-lg border border-input bg-card px-3.5 py-3 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 aria-invalid:border-error";

function ErrorCampo({ id, mensaje }: { id: string; mensaje?: string }) {
  if (!mensaje) return null;
  return (
    <p id={id} className="text-base font-bold text-error">
      {mensaje}
    </p>
  );
}

/**
 * Formulario de alta y edición del legajo (etapa 1, T-1.06). Los valores quedan en estado
 * del cliente para conservar lo escrito ante cualquier error. Los campos de la adenda son
 * provisionales hasta el padrón oficial (P-46) y se agrupan en un fieldset opcional.
 * En edición no se ofrece cambiar la habilitación: se hace en la ficha con confirmación.
 */
export function FormularioLegajo({
  modo,
  profesionalId,
  inicialesEdicion,
}: {
  modo: "nuevo" | "edicion";
  profesionalId?: string;
  inicialesEdicion?: DatosInicialesEdicion;
}) {
  const accion =
    modo === "edicion" && profesionalId && inicialesEdicion
      ? guardarCambiosLegajo.bind(null, profesionalId, inicialesEdicion)
      : crearLegajo;
  const [estado, ejecutar, pendiente] = useActionState<EstadoFormularioLegajo | null, FormData>(
    accion,
    null,
  );

  const [valores, setValores] = useState<BorradorLegajo>(
    inicialesEdicion?.valores ?? BORRADOR_LEGAJO_VACIO,
  );
  const cambiar = (clave: keyof BorradorLegajo) => (evento: { target: { value: string } }) =>
    setValores((previo) => ({ ...previo, [clave]: evento.target.value }));

  const resumenRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (estado && !estado.ok) resumenRef.current?.focus();
  }, [estado]);

  const errores: ErroresLegajo | undefined = estado && !estado.ok ? estado.errores : undefined;
  const rutaCancelar =
    modo === "edicion" && profesionalId ? `/panel/legajos/${profesionalId}` : "/panel/legajos";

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
          {estado.requestId ? (
            <p className="text-base text-error">Referencia del error: {estado.requestId}</p>
          ) : null}
        </div>
      ) : null}

      <div className="flex flex-col gap-2">
        <Label htmlFor="campo-nombre-completo">Nombre completo</Label>
        <Input
          id="campo-nombre-completo"
          name="nombreCompleto"
          value={valores.nombreCompleto}
          onChange={cambiar("nombreCompleto")}
          required
          maxLength={200}
          autoComplete="off"
          aria-invalid={errores?.nombreCompleto ? true : undefined}
          aria-describedby={errores?.nombreCompleto ? "error-nombre-completo" : undefined}
        />
        <ErrorCampo id="error-nombre-completo" mensaje={errores?.nombreCompleto} />
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="campo-matricula">Matrícula</Label>
        <p id="ayuda-matricula" className="text-base text-muted-foreground">
          Letras, números, punto, barra y guion. Ejemplo: MP-0000.
        </p>
        <Input
          id="campo-matricula"
          name="matricula"
          value={valores.matricula}
          onChange={cambiar("matricula")}
          required
          maxLength={30}
          autoComplete="off"
          className="cifra"
          aria-invalid={errores?.matricula ? true : undefined}
          aria-describedby={`ayuda-matricula${errores?.matricula ? " error-matricula" : ""}`}
        />
        <ErrorCampo id="error-matricula" mensaje={errores?.matricula} />
      </div>

      {modo === "nuevo" ? (
        <div className="flex flex-col gap-2">
          <Label htmlFor="campo-estado">Estado de habilitación inicial</Label>
          <select
            id="campo-estado"
            name="estadoHabilitacion"
            value={
              esEstadoHabilitacion(valores.estadoHabilitacion)
                ? valores.estadoHabilitacion
                : "pendiente"
            }
            onChange={cambiar("estadoHabilitacion")}
            className={CLASE_CONTROL}
            aria-invalid={errores?.estadoHabilitacion ? true : undefined}
            aria-describedby={errores?.estadoHabilitacion ? "error-estado" : undefined}
          >
            <option value="pendiente">Pendiente de revisión</option>
            <option value="habilitado">Habilitado</option>
            <option value="no_habilitado">No habilitado</option>
          </select>
          <ErrorCampo id="error-estado" mensaje={errores?.estadoHabilitacion} />
        </div>
      ) : null}

      <fieldset className="flex flex-col gap-6 rounded-2xl border border-border bg-card p-4 shadow-sm">
        <legend className="px-2 text-lg font-bold">
          Datos complementarios (opcionales, se ajustarán con el padrón oficial)
        </legend>

        <div className="grid gap-6 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <Label htmlFor="campo-nombre">Nombre</Label>
            <Input
              id="campo-nombre"
              name="nombre"
              value={valores.nombre}
              onChange={cambiar("nombre")}
              autoComplete="off"
              aria-invalid={errores?.nombre ? true : undefined}
              aria-describedby={errores?.nombre ? "error-nombre" : undefined}
            />
            <ErrorCampo id="error-nombre" mensaje={errores?.nombre} />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="campo-apellido">Apellido</Label>
            <Input
              id="campo-apellido"
              name="apellido"
              value={valores.apellido}
              onChange={cambiar("apellido")}
              autoComplete="off"
              aria-invalid={errores?.apellido ? true : undefined}
              aria-describedby={errores?.apellido ? "error-apellido" : undefined}
            />
            <ErrorCampo id="error-apellido" mensaje={errores?.apellido} />
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="campo-fecha-alta">Fecha de alta en la matrícula</Label>
          <input
            id="campo-fecha-alta"
            type="date"
            name="fechaAltaMatricula"
            value={valores.fechaAltaMatricula}
            onChange={cambiar("fechaAltaMatricula")}
            className={CLASE_CONTROL}
            aria-invalid={errores?.fechaAltaMatricula ? true : undefined}
            aria-describedby={errores?.fechaAltaMatricula ? "error-fecha-alta" : undefined}
          />
          <ErrorCampo id="error-fecha-alta" mensaje={errores?.fechaAltaMatricula} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="campo-especialidades">Especialidades</Label>
          <p id="ayuda-especialidades" className="text-base text-muted-foreground">
            Separe cada especialidad con una coma. Ejemplo: Pie diabético, Ortesis plantares.
          </p>
          <Input
            id="campo-especialidades"
            name="especialidades"
            value={valores.especialidades}
            onChange={cambiar("especialidades")}
            autoComplete="off"
            aria-invalid={errores?.especialidades ? true : undefined}
            aria-describedby={`ayuda-especialidades${errores?.especialidades ? " error-especialidades" : ""}`}
          />
          <ErrorCampo id="error-especialidades" mensaje={errores?.especialidades} />
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="campo-lugar-atencion">Lugar de atención</Label>
          <Input
            id="campo-lugar-atencion"
            name="lugarAtencion"
            value={valores.lugarAtencion}
            onChange={cambiar("lugarAtencion")}
            autoComplete="off"
            aria-invalid={errores?.lugarAtencion ? true : undefined}
            aria-describedby={errores?.lugarAtencion ? "error-lugar-atencion" : undefined}
          />
          <ErrorCampo id="error-lugar-atencion" mensaje={errores?.lugarAtencion} />
        </div>
      </fieldset>

      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit" disabled={pendiente}>
          {pendiente ? "Guardando…" : modo === "nuevo" ? "Guardar legajo" : "Guardar cambios"}
        </Button>
        <Link
          href={rutaCancelar}
          className="rounded-sm px-2 py-3 font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          Cancelar
        </Link>
      </div>
    </form>
  );
}
