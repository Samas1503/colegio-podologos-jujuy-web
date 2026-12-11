"use client";

import { useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { CONTEXTOS_ARCHIVO, type ContextoArchivo } from "@/lib/api/tipos";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

const ETIQUETAS: Record<ContextoArchivo, string> = {
  "usuarios/foto": "Foto de usuario",
  "profesionales/foto": "Foto de profesional",
  "documentos/legajo": "Documento de legajo",
  "historias-clinicas/imagen": "Imagen de historia clínica",
  "contenidos/curso": "Imagen o documento de curso",
  "contenidos/evento": "Imagen o documento de evento",
  "contenidos/general": "Contenido general",
};

const ACEPTADOS = ".jpg,.jpeg,.png,.webp,.gif,.pdf,.txt,.doc,.docx";
const CLASE_SELECT =
  "h-12 w-full rounded-lg border border-input bg-card px-3.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

export function SubidorArchivos({
  contextoInicial = "documentos/legajo",
  entidadTipo,
  entidadId,
  contextoFijo = false,
  aceptar = ACEPTADOS,
  ayuda = "Imágenes, PDF o documentos de texto. Tamaño máximo: 10 MB.",
  textoBoton = "Subir archivo",
}: {
  contextoInicial?: ContextoArchivo;
  entidadTipo?: string;
  /**
   * Ficha a la que queda vinculado el archivo. Cuando se pasa, la vinculación es
   * fija (inputs ocultos) y no se muestra la sección editable «Vincular a una
   * ficha»: así nadie puede retipear el UUID y adjuntar el archivo a otro legajo.
   */
  entidadId?: string;
  contextoFijo?: boolean;
  /** Atributo `accept` del input de archivo; por defecto ACEPTADOS. */
  aceptar?: string;
  /** Texto de ayuda bajo el input; ajustarlo si `aceptar` restringe formatos. */
  ayuda?: string;
  /** Rótulo del botón de envío; mientras sube siempre se muestra «Subiendo…». */
  textoBoton?: string;
}) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pendiente, iniciar] = useTransition();

  function subir(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setMensaje(null);
    setError(null);
    const datos = new FormData(evento.currentTarget);
    const archivo = datos.get("archivo");
    if (!(archivo instanceof File) || archivo.size === 0) {
      setError("Elija un archivo antes de subirlo.");
      return;
    }
    iniciar(async () => {
      const respuesta = await fetch("/api/archivos", { method: "POST", body: datos });
      const cuerpo = (await respuesta.json().catch(() => null)) as { mensaje?: string } | null;
      if (!respuesta.ok) {
        setError(cuerpo?.mensaje ?? "No pudimos subir el archivo. Intente de nuevo.");
        return;
      }
      formRef.current?.reset();
      setMensaje("Archivo subido correctamente.");
      router.refresh();
    });
  }

  return (
    <form
      ref={formRef}
      onSubmit={subir}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 shadow-sm"
    >
      {contextoFijo ? (
        <input type="hidden" name="contexto" value={contextoInicial} />
      ) : (
        <div className="flex flex-col gap-2">
          <Label htmlFor="contexto-archivo">Contexto</Label>
          <select
            id="contexto-archivo"
            name="contexto"
            defaultValue={contextoInicial}
            className={CLASE_SELECT}
          >
            {CONTEXTOS_ARCHIVO.map((contexto) => (
              <option key={contexto} value={contexto}>
                {ETIQUETAS[contexto]}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <Label htmlFor="archivo-subir">Archivo</Label>
        <Input id="archivo-subir" name="archivo" type="file" accept={aceptar} required />
        <p className="text-sm text-muted-foreground">{ayuda}</p>
      </div>

      {entidadId ? (
        <>
          {entidadTipo ? <input type="hidden" name="entidadTipo" value={entidadTipo} /> : null}
          <input type="hidden" name="entidadId" value={entidadId} />
        </>
      ) : (
        <details className="rounded-lg border border-border bg-muted/30 p-3">
          <summary className="cursor-pointer font-bold">Vincular a una ficha (opcional)</summary>
          <div className="mt-3 grid gap-3 md:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="entidad-tipo">Tipo de ficha</Label>
              <Input
                id="entidad-tipo"
                name="entidadTipo"
                defaultValue={entidadTipo}
                placeholder="profesional, contenido…"
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="entidad-id">ID de la ficha</Label>
              <Input id="entidad-id" name="entidadId" placeholder="UUID" />
            </div>
          </div>
        </details>
      )}

      {error ? (
        <p
          role="alert"
          className="rounded-lg border border-destructive/30 bg-destructive/10 p-3 text-destructive"
        >
          {error}
        </p>
      ) : null}
      {mensaje ? (
        <p
          role="status"
          className="rounded-lg border border-primary/30 bg-primary/10 p-3 text-primary"
        >
          {mensaje}
        </p>
      ) : null}

      <Button type="submit" disabled={pendiente}>
        {pendiente ? "Subiendo…" : textoBoton}
      </Button>
    </form>
  );
}
