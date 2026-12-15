import { FileCheck, FileX, Paperclip } from "lucide-react";
import type { Documento } from "@/lib/api/tipos";
import { formatearFechaHora } from "@/lib/formato";
import { accionesDeRevision } from "@/lib/documentacion/circuito";
import { InsigniaEstadoDocumento } from "@/components/documentacion/insignia-estado-documento";
import { RevisionDocumento } from "@/components/documentacion/revision-documento";

/**
 * Documentación del legajo agrupada por tipo con la situación de cada fila (RN-1.26).
 * Cada fila muestra estado con ícono y texto, fechas, motivo completo de la revisión
 * y el respaldo con enlace de descarga autorizada. Las acciones de revisión solo se
 * renderizan para quien tiene `documento.revisar` (tesorería las lee sin acciones, H-1.23).
 */
export function DocumentacionLegajo({
  profesionalId,
  resumen,
  documentos,
  puedeRevisar = false,
}: {
  profesionalId: string;
  resumen: { presentados: number; faltantes: number };
  documentos: Documento[];
  puedeRevisar?: boolean;
}) {
  // Agrupado por tipo, ordenado por nombre del tipo; dentro del tipo, lo más reciente primero.
  const grupos = new Map<string, Documento[]>();
  for (const doc of documentos) {
    grupos.set(doc.tipoDocumento.nombre, [...(grupos.get(doc.tipoDocumento.nombre) ?? []), doc]);
  }
  const ordenados = [...grupos.entries()]
    .map(([nombre, docs]) => ({
      nombre,
      docs: [...docs].sort((a, b) => (b.presentadoEn ?? "").localeCompare(a.presentadoEn ?? "")),
    }))
    .sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-exito/40 bg-exito-fondo px-3 py-1 text-base font-bold text-exito">
          <FileCheck aria-hidden="true" className="size-4" />
          {resumen.presentados}{" "}
          {resumen.presentados === 1 ? "pieza presentada" : "piezas presentadas"}
        </span>
        {resumen.faltantes > 0 ? (
          <span className="inline-flex items-center gap-2 rounded-full border border-error/40 bg-error-fondo px-3 py-1 text-base font-bold text-error">
            <FileX aria-hidden="true" className="size-4" />
            {resumen.faltantes}{" "}
            {resumen.faltantes === 1 ? "obligatorio sin aprobar" : "obligatorios sin aprobar"}
          </span>
        ) : null}
      </div>

      <ul className="flex flex-col gap-4">
        {ordenados.map((grupo) => (
          <li key={grupo.nombre} className="rounded-xl border border-border bg-card p-4">
            <h3 className="text-xl font-bold">{grupo.nombre}</h3>
            <ul className="mt-3 flex flex-col gap-3">
              {grupo.docs.map((doc) => (
                <li key={doc.id} className="flex flex-col gap-2 rounded-xl bg-muted/40 p-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <InsigniaEstadoDocumento estado={doc.estado} />
                    {doc.anio ? (
                      <span className="text-base text-muted-foreground cifra">Año {doc.anio}</span>
                    ) : null}
                  </div>
                  <p className="text-base text-muted-foreground">
                    {doc.presentadoEn
                      ? `Presentado el ${formatearFechaHora(doc.presentadoEn)}`
                      : "Sin fecha de presentación"}
                    {doc.revisadoEn ? ` · revisado el ${formatearFechaHora(doc.revisadoEn)}` : ""}
                  </p>
                  {doc.motivoRevision ? (
                    <div
                      className={`rounded-xl border p-3 ${
                        doc.estado === "rechazado"
                          ? "border-error/40 bg-error-fondo"
                          : "border-advertencia/40 bg-advertencia-fondo"
                      }`}
                    >
                      <p
                        className={`text-base font-bold ${
                          doc.estado === "rechazado" ? "text-error" : "text-advertencia"
                        }`}
                      >
                        {doc.estado === "rechazado"
                          ? "Motivo del rechazo"
                          : "Motivo de la observación"}
                      </p>
                      <p className="text-lg">{doc.motivoRevision}</p>
                    </div>
                  ) : null}
                  {doc.archivoId ? (
                    <p>
                      <a
                        href={`/api/archivos/${doc.archivoId}/contenido`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex min-h-11 items-center gap-2 font-bold text-primary underline underline-offset-4"
                      >
                        <Paperclip aria-hidden="true" className="size-4 shrink-0" />
                        Ver el respaldo
                        <span className="sr-only"> (abre en una pestaña nueva)</span>
                      </a>
                    </p>
                  ) : (
                    <p className="text-base text-muted-foreground">
                      Sin respaldo digital: se presentó en papel.
                    </p>
                  )}
                  {puedeRevisar && accionesDeRevision(doc.estado).length > 0 ? (
                    <RevisionDocumento profesionalId={profesionalId} documento={doc} />
                  ) : null}
                </li>
              ))}
            </ul>
          </li>
        ))}
      </ul>
    </div>
  );
}
