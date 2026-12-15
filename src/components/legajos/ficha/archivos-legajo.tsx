import { ExternalLink, File, FileImage, FileText } from "lucide-react";
import type { Archivo, ContextoArchivo } from "@/lib/api/tipos";
import { formatearFechaHora } from "@/lib/formato";
import { EstadoError } from "@/components/estados/estado-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { SubidorArchivos } from "@/components/archivos/subidor-archivos";

const formatoTamano = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

function tamanoLegible(bytes: number) {
  if (bytes >= 1024 * 1024) return `${formatoTamano.format(bytes / 1024 / 1024)} MB`;
  return `${formatoTamano.format(bytes / 1024)} KB`;
}

/** Contexto del archivo en español; ante un contexto nuevo se muestra el código. */
const ETIQUETA_CONTEXTO: Record<ContextoArchivo, string> = {
  "usuarios/foto": "Foto de usuario",
  "profesionales/foto": "Foto del profesional",
  "documentos/legajo": "Documentación del legajo",
  "historias-clinicas/imagen": "Imagen de historia clínica",
  "contenidos/curso": "Material de curso",
  "contenidos/evento": "Material de evento",
  "contenidos/general": "Contenido general",
};

function contextoLegible(contexto: string) {
  return ETIQUETA_CONTEXTO[contexto as ContextoArchivo] ?? contexto;
}

function esImagen(archivo: Archivo) {
  return archivo.mimeType.startsWith("image/");
}

function IconoArchivo({ archivo }: { archivo: Archivo }) {
  const Icono = esImagen(archivo)
    ? FileImage
    : archivo.mimeType === "application/pdf"
      ? FileText
      : File;
  return <Icono aria-hidden="true" className="size-6 shrink-0 text-acento-1-texto" />;
}

/**
 * Sección «Archivos del legajo» de la ficha del profesional: lista los archivos
 * vinculados a la ficha (foto, documentación, anexos) con miniatura cuando es
 * imagen, y permite subir nuevos con `SubidorArchivos` ya vinculado al legajo.
 */
export function ArchivosLegajo({
  profesionalId,
  archivos,
  error,
  puedeSubir,
}: {
  profesionalId: string;
  archivos: Archivo[] | null;
  error: unknown;
  puedeSubir: boolean;
}) {
  return (
    <div className="flex flex-col gap-4">
      {puedeSubir ? (
        <SubidorArchivos
          contextoInicial="documentos/legajo"
          entidadTipo="profesional"
          entidadId={profesionalId}
          contextoFijo
          textoBoton="Subir archivo al legajo"
        />
      ) : null}

      {archivos === null ? (
        <EstadoError
          mensaje="No pudimos cargar los archivos de este legajo. Revise su conexión e intente de nuevo."
          requestId={
            error && typeof error === "object" && "requestId" in error
              ? String(error.requestId)
              : null
          }
        />
      ) : archivos.length === 0 ? (
        <EstadoVacio
          titulo="Sin archivos"
          descripcion="Todavía no hay archivos vinculados a este legajo."
        />
      ) : (
        <ul className="flex flex-col gap-3">
          {archivos.map((archivo) => (
            <li
              key={archivo.id}
              className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm sm:flex-row sm:items-center sm:gap-4"
            >
              {esImagen(archivo) ? (
                // eslint-disable-next-line @next/next/no-img-element -- la sirve la API tal cual
                <img
                  src={`/api/archivos/${archivo.id}/contenido`}
                  alt=""
                  className="size-16 shrink-0 rounded-xl border border-border object-cover"
                  loading="lazy"
                />
              ) : (
                <span className="flex size-16 shrink-0 items-center justify-center rounded-xl border border-border bg-acento-1-suave">
                  <IconoArchivo archivo={archivo} />
                </span>
              )}
              <div className="flex min-w-0 flex-1 flex-col gap-1">
                <p className="break-words text-lg font-bold leading-snug">
                  {archivo.nombreOriginal}
                </p>
                <p className="text-base text-muted-foreground">
                  {contextoLegible(archivo.contexto)} · {tamanoLegible(archivo.tamanoBytes)} ·{" "}
                  {formatearFechaHora(archivo.creadoEn)}
                </p>
              </div>
              <a
                href={`/api/archivos/${archivo.id}/contenido`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-12 w-fit shrink-0 items-center gap-2 rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                Ver archivo
                <ExternalLink aria-hidden="true" className="size-5" />
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
