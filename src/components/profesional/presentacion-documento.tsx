"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { TipoDocumento } from "@/lib/api/tipos";
import {
  presentarDocumento,
  rePresentarDocumento,
} from "@/app/(profesional)/profesional/mi-documentacion/acciones";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ACEPTADOS = ".jpg,.jpeg,.png,.webp,.pdf";
const CLASE_SELECT =
  "h-12 w-full rounded-lg border border-input bg-card px-3.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * Sube el archivo por el proxy de siempre y devuelve su id, o null con el mensaje
 * de error ya listo para mostrar. El contexto queda fijo en `documentos/legajo`
 * vinculado al legajo propio: es lo único que la API acepta como respaldo (RN-1.19).
 */
async function subirRespaldo(
  archivo: File,
  profesionalId: string,
): Promise<{ id: string } | { error: string }> {
  const datos = new FormData();
  datos.set("contexto", "documentos/legajo");
  datos.set("entidadTipo", "profesional");
  datos.set("entidadId", profesionalId);
  datos.set("archivo", archivo);
  const respuesta = await fetch("/api/archivos", { method: "POST", body: datos });
  if (!respuesta.ok) {
    if (respuesta.status === 413) return { error: "El archivo supera el tamaño permitido." };
    const cuerpo = (await respuesta.json().catch(() => null)) as { mensaje?: string } | null;
    return { error: cuerpo?.mensaje ?? "No pudimos subir el archivo. Intente de nuevo." };
  }
  const cuerpo = (await respuesta.json()) as { id?: string };
  return cuerpo.id
    ? { id: cuerpo.id }
    : { error: "No pudimos subir el archivo. Intente de nuevo." };
}

/**
 * Presentación de un documento requerido: tipo (solo los presentables), archivo de
 * respaldo y confirmación en un solo paso. La subida y el registro son dos llamadas;
 * si la segunda falla, el archivo queda huérfano en el contexto del legajo sin fila
 * de documento, que es inofensivo y se puede reintentar.
 */
export function PresentacionDocumento({
  profesionalId,
  tiposPresentables,
}: {
  profesionalId: string;
  tiposPresentables: TipoDocumento[];
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensaje(null);
    setError(null);
    const datos = new FormData(evento.currentTarget);
    const tipoDocumentoId = String(datos.get("tipoDocumentoId") ?? "");
    const archivo = datos.get("archivo");
    if (!tipoDocumentoId) {
      setError("Elija qué documento está presentando.");
      return;
    }
    if (!(archivo instanceof File) || archivo.size === 0) {
      setError("Adjunte el archivo del documento antes de presentarlo.");
      return;
    }
    iniciar(async () => {
      const subida = await subirRespaldo(archivo, profesionalId);
      if ("error" in subida) {
        setError(subida.error);
        return;
      }
      const resultado = await presentarDocumento(tipoDocumentoId, subida.id);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      formRef.current?.reset();
      setMensaje("Documento presentado. El personal del Colegio lo va a revisar.");
      router.refresh();
    });
  }

  if (tiposPresentables.length === 0) return null;

  return (
    <form
      ref={formRef}
      onSubmit={enviar}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="tipo-documento-presentacion">Qué documento presenta</Label>
        <select
          id="tipo-documento-presentacion"
          name="tipoDocumentoId"
          required
          className={CLASE_SELECT}
          defaultValue=""
        >
          <option value="" disabled>
            Elija el tipo de documento…
          </option>
          {tiposPresentables.map((tipo) => (
            <option key={tipo.id} value={tipo.id}>
              {tipo.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="archivo-presentacion">Archivo del documento</Label>
        <Input id="archivo-presentacion" name="archivo" type="file" accept={ACEPTADOS} required />
        <p className="text-base text-muted-foreground">
          Una foto legible o un PDF. Tamaño máximo: 10 MB.
        </p>
      </div>

      <div>
        <Button type="submit" disabled={pendiente} className="min-h-12">
          {pendiente ? "Presentando…" : "Presentar documento"}
        </Button>
      </div>

      {mensaje ? (
        <p role="status" className="text-lg font-bold text-exito">
          {mensaje}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-lg font-bold text-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}

/**
 * Corrección de un observado sobre la misma fila (H-1.21): solo pide el archivo nuevo.
 * La fila vuelve a «Presentado, en revisión» y el motivo anterior se limpia en la API.
 */
export function RePresentacionDocumento({
  profesionalId,
  documentoId,
}: {
  profesionalId: string;
  documentoId: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function enviar(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensaje(null);
    setError(null);
    const datos = new FormData(evento.currentTarget);
    const archivo = datos.get("archivo");
    if (!(archivo instanceof File) || archivo.size === 0) {
      setError("Adjunte el archivo corregido antes de presentarlo.");
      return;
    }
    iniciar(async () => {
      const subida = await subirRespaldo(archivo, profesionalId);
      if ("error" in subida) {
        setError(subida.error);
        return;
      }
      const resultado = await rePresentarDocumento(documentoId, subida.id);
      if (!resultado.ok) {
        setError(resultado.mensaje);
        return;
      }
      formRef.current?.reset();
      setMensaje("Documento presentado de nuevo. El personal del Colegio lo va a revisar.");
      router.refresh();
    });
  }

  return (
    <form ref={formRef} onSubmit={enviar} className="mt-3 flex flex-col gap-3">
      <div className="flex flex-col gap-2">
        <Label htmlFor={`archivo-representacion-${documentoId}`}>Archivo corregido</Label>
        <Input
          id={`archivo-representacion-${documentoId}`}
          name="archivo"
          type="file"
          accept={ACEPTADOS}
          required
        />
      </div>
      <div>
        <Button type="submit" disabled={pendiente} className="min-h-12">
          {pendiente ? "Presentando…" : "Volver a presentar"}
        </Button>
      </div>
      {mensaje ? (
        <p role="status" className="text-lg font-bold text-exito">
          {mensaje}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-lg font-bold text-error">
          {error}
        </p>
      ) : null}
    </form>
  );
}
