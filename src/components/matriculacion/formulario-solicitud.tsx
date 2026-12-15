"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { CircleCheck, Plus, Trash2 } from "lucide-react";
import { apiPublicaNavegador } from "@/lib/api/publico";
import { esErrorApi } from "@/lib/api/errores";
import {
  hayErrores,
  normalizarTelefono,
  validarSolicitud,
  LIMITE_DOCUMENTOS_DECLARADOS,
  type BorradorSolicitud,
  type ErroresSolicitud,
} from "@/lib/matriculacion/solicitud";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const EXITO_SOLICITUD =
  "Recibimos su solicitud de matriculación. El Colegio se comunicará con usted por el correo electrónico o el teléfono que declaró. Esta solicitud no tiene consulta de estado en línea.";

const FILA_VACIA = { tipo: "", detalle: "" };

function nuevaClaveIdempotencia(): string {
  return crypto.randomUUID();
}

/**
 * Formulario público de solicitud de matriculación (H-3.13/H-3.14, RN-3.11 a RN-3.14).
 * El envío sale directo del navegador hacia la API sin cookies ni token, con una
 * `Idempotency-Key` UUID que se conserva para reintentar el mismo cuerpo tras una
 * falla de red y se regenera cuando cambia cualquier campo, después de un 409 o al
 * empezar otra solicitud. Los datos no se guardan en el navegador.
 */
export function FormularioSolicitudMatriculacion() {
  const [borrador, setBorrador] = useState<BorradorSolicitud>({
    nombreCompleto: "",
    email: "",
    telefono: "",
    documentos: [{ ...FILA_VACIA }],
  });
  const [errores, setErrores] = useState<ErroresSolicitud>({});
  const [fase, setFase] = useState<"edicion" | "enviando" | "exito">("edicion");
  const [errorEnvio, setErrorEnvio] = useState<string | null>(null);

  // La clave vive en un ref: cambiarla no es un cambio visual. Se ensucia con cada edición.
  const idempotencia = useRef({ clave: nuevaClaveIdempotencia(), sucia: false });

  const marcarEdicion = () => {
    idempotencia.current.sucia = true;
  };

  const actualizar = (campo: "nombreCompleto" | "email" | "telefono", valor: string) => {
    marcarEdicion();
    setBorrador((previo) => ({ ...previo, [campo]: valor }));
  };

  const actualizarFila = (indice: number, campo: "tipo" | "detalle", valor: string) => {
    marcarEdicion();
    setBorrador((previo) => ({
      ...previo,
      documentos: previo.documentos.map((fila, i) =>
        i === indice ? { ...fila, [campo]: valor } : fila,
      ),
    }));
  };

  const agregarFila = () => {
    marcarEdicion();
    setBorrador((previo) => ({
      ...previo,
      documentos: [...previo.documentos, { ...FILA_VACIA }],
    }));
  };

  const quitarFila = (indice: number) => {
    marcarEdicion();
    setBorrador((previo) => ({
      ...previo,
      documentos: previo.documentos.filter((_, i) => i !== indice),
    }));
  };

  const enviar = async (evento: React.FormEvent) => {
    evento.preventDefault();
    setErrorEnvio(null);

    const encontrados = validarSolicitud(borrador);
    setErrores(encontrados);
    if (hayErrores(encontrados)) return;

    if (idempotencia.current.sucia) {
      idempotencia.current = { clave: nuevaClaveIdempotencia(), sucia: false };
    }

    setFase("enviando");
    try {
      await apiPublicaNavegador().enviarSolicitudMatriculacion(
        {
          nombreCompleto: borrador.nombreCompleto.trim(),
          email: borrador.email.trim(),
          telefono: normalizarTelefono(borrador.telefono.trim()),
          documentos: borrador.documentos.map((fila) => ({
            tipo: fila.tipo.trim(),
            ...(fila.detalle.trim() ? { detalle: fila.detalle.trim() } : {}),
          })),
        },
        idempotencia.current.clave,
      );
      setFase("exito");
    } catch (error) {
      setFase("edicion");
      if (esErrorApi(error)) {
        if (error.estado === 429) {
          setErrorEnvio(
            `Se alcanzó el límite de envíos desde esta conexión. Espere e intente más tarde. Código para soporte: ${error.requestId ?? "sin código"}.`,
          );
          return;
        }
        if (error.estado === 409 || error.estado === 428) {
          // La clave quedó en conflicto: se regenera y se avisa sin culpar a la persona.
          idempotencia.current = { clave: nuevaClaveIdempotencia(), sucia: false };
          setErrorEnvio(
            `No pudimos registrar el envío. Intente de nuevo. Código para soporte: ${error.requestId ?? "sin código"}.`,
          );
          return;
        }
        if (error.estado === 400) {
          setErrorEnvio(
            `Revise los datos marcados y vuelva a intentarlo. Código para soporte: ${error.requestId ?? "sin código"}.`,
          );
          return;
        }
      }
      setErrorEnvio(
        `No pudimos enviar la solicitud. Revise su conexión e intente de nuevo. Código para soporte: ${esErrorApi(error) ? (error.requestId ?? "sin código") : "sin código"}.`,
      );
    }
  };

  if (fase === "exito") {
    return (
      <div className="flex flex-col gap-5">
        <p
          role="status"
          className="flex items-start gap-3 rounded-xl border border-exito bg-exito-fondo px-4 py-4 text-lg text-exito"
        >
          <CircleCheck aria-hidden="true" className="mt-1 size-6 shrink-0" />
          {EXITO_SOLICITUD}
        </p>
        <div className="flex flex-col gap-3 sm:flex-row">
          <Button asChild variant="outline" className="min-h-12">
            <Link href="/">Volver a la portada</Link>
          </Button>
          <Button
            type="button"
            variant="outline"
            className="min-h-12"
            onClick={() => {
              idempotencia.current = { clave: nuevaClaveIdempotencia(), sucia: false };
              setBorrador({
                nombreCompleto: "",
                email: "",
                telefono: "",
                documentos: [{ ...FILA_VACIA }],
              });
              setErrores({});
              setErrorEnvio(null);
              setFase("edicion");
            }}
          >
            Enviar otra solicitud
          </Button>
        </div>
      </div>
    );
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-8">
      {errorEnvio ? (
        <p
          role="alert"
          className="rounded-xl border border-error bg-error-fondo px-4 py-3 text-lg text-error"
        >
          {errorEnvio}
        </p>
      ) : null}
      {hayErrores(errores) ? (
        <p
          role="alert"
          className="rounded-xl border border-error bg-error-fondo px-4 py-3 text-lg text-error"
        >
          Revise los datos marcados y vuelva a intentarlo.
        </p>
      ) : null}

      <div className="flex flex-col gap-5">
        <div className="flex flex-col gap-2">
          <Label htmlFor="solicitud-nombre">Nombre completo</Label>
          <Input
            id="solicitud-nombre"
            autoComplete="name"
            required
            maxLength={200}
            value={borrador.nombreCompleto}
            onChange={(evento) => actualizar("nombreCompleto", evento.target.value)}
            aria-invalid={Boolean(errores.nombreCompleto)}
            aria-describedby={errores.nombreCompleto ? "error-solicitud-nombre" : undefined}
          />
          {errores.nombreCompleto ? (
            <p id="error-solicitud-nombre" className="text-base text-error">
              {errores.nombreCompleto}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="solicitud-email">Correo electrónico</Label>
          <Input
            id="solicitud-email"
            type="email"
            autoComplete="email"
            required
            maxLength={254}
            value={borrador.email}
            onChange={(evento) => actualizar("email", evento.target.value)}
            aria-invalid={Boolean(errores.email)}
            aria-describedby={errores.email ? "error-solicitud-email" : undefined}
          />
          {errores.email ? (
            <p id="error-solicitud-email" className="text-base text-error">
              {errores.email}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-2">
          <Label htmlFor="solicitud-telefono">Teléfono</Label>
          <Input
            id="solicitud-telefono"
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            required
            value={borrador.telefono}
            onChange={(evento) => actualizar("telefono", evento.target.value)}
            aria-invalid={Boolean(errores.telefono)}
            aria-describedby={`ayuda-solicitud-telefono${errores.telefono ? " error-solicitud-telefono" : ""}`}
          />
          <p id="ayuda-solicitud-telefono" className="text-base text-muted-foreground">
            Incluya el código de país. Ejemplo ficticio: +540000000000.
          </p>
          {errores.telefono ? (
            <p id="error-solicitud-telefono" className="text-base text-error">
              {errores.telefono}
            </p>
          ) : null}
        </div>
      </div>

      <section aria-labelledby="titulo-documentos" className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h2 id="titulo-documentos" className="text-xl font-bold">
            Documentos que declara presentar
          </h2>
          <p className="text-lg text-muted-foreground">
            En esta primera etapa no se adjuntan archivos. Indique qué documentos puede presentar;
            el Colegio se comunicará con usted para indicarle cómo entregarlos.
          </p>
        </div>

        {errores.documentos ? (
          <p role="alert" className="text-base text-error">
            {errores.documentos}
          </p>
        ) : null}

        {borrador.documentos.map((fila, indice) => (
          <fieldset
            key={indice}
            className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4"
          >
            <legend className="px-1 text-base font-bold">Documento {indice + 1}</legend>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`documento-tipo-${indice}`}>Tipo de documento</Label>
              <Input
                id={`documento-tipo-${indice}`}
                required
                maxLength={60}
                value={fila.tipo}
                onChange={(evento) => actualizarFila(indice, "tipo", evento.target.value)}
                aria-invalid={Boolean(errores.filas?.[indice])}
                aria-describedby={`ayuda-tipo-${indice}${errores.filas?.[indice] ? ` error-fila-${indice}` : ""}`}
              />
              <p id={`ayuda-tipo-${indice}`} className="text-base text-muted-foreground">
                Ejemplos: título, diploma. La lista definitiva la confirma el Colegio.
              </p>
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor={`documento-detalle-${indice}`}>Detalle (opcional)</Label>
              <textarea
                id={`documento-detalle-${indice}`}
                maxLength={300}
                value={fila.detalle}
                onChange={(evento) => actualizarFila(indice, "detalle", evento.target.value)}
                rows={2}
                className="min-h-12 w-full rounded-xl border border-input bg-transparent px-3.5 py-2 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              />
            </div>
            {errores.filas?.[indice] ? (
              <p id={`error-fila-${indice}`} className="text-base text-error">
                {errores.filas[indice]}
              </p>
            ) : null}
            {borrador.documentos.length > 1 ? (
              <Button
                type="button"
                variant="outline"
                className="min-h-12 w-fit"
                onClick={() => quitarFila(indice)}
              >
                <Trash2 aria-hidden="true" />
                Quitar documento
              </Button>
            ) : null}
          </fieldset>
        ))}

        {borrador.documentos.length < LIMITE_DOCUMENTOS_DECLARADOS ? (
          <Button type="button" variant="outline" className="min-h-12 w-fit" onClick={agregarFila}>
            <Plus aria-hidden="true" />
            Agregar otro documento
          </Button>
        ) : null}
      </section>

      <Button
        type="submit"
        size="lg"
        className="min-h-12 w-full sm:w-auto"
        disabled={fase === "enviando"}
      >
        {fase === "enviando" ? "Enviando…" : "Enviar solicitud de matriculación"}
      </Button>
    </form>
  );
}
