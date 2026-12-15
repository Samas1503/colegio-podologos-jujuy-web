import type { Metadata } from "next";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi } from "@/lib/api/errores";
import type { Documento, TipoDocumento } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { formatearFechaHora } from "@/lib/formato";
import { filaActivaDe, situacionDeTipo, tiposPresentables } from "@/lib/documentacion/circuito";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import {
  InsigniaEstadoDocumento,
  InsigniaSituacionDocumento,
} from "@/components/documentacion/insignia-estado-documento";
import {
  PresentacionDocumento,
  RePresentacionDocumento,
} from "@/components/profesional/presentacion-documento";
import { EsqueletoLegajoPropio } from "@/components/profesional/esqueleto-legajo-propio";

export const metadata: Metadata = {
  title: "Mi documentación",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold text-balance">Mi documentación</h1>
      <p className="max-w-2xl text-lg text-muted-foreground">
        El personal del Colegio revisa cada documento. Si algo no está bien, la observación le va a
        llegar acá mismo.
      </p>
      <Suspense fallback={<EsqueletoLegajoPropio />}>
        <ContenidoMiDocumentacion />
      </Suspense>
    </div>
  );
}

async function ContenidoMiDocumentacion() {
  const acceso = await requerirPermiso("documentos.presentar", "/profesional/mi-documentacion");
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  // La página necesita el legajo (para vincular los respaldos), las presentaciones
  // propias y el catálogo de tipos requeridos.
  let legajo;
  try {
    legajo = await apiServidor().getMiLegajo();
  } catch (error) {
    if (esErrorApi(error) && error.codigo === "PROFESIONAL_NO_VINCULADO") {
      return (
        <EstadoVacio
          titulo="Cuenta no vinculada"
          descripcion="Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría."
        />
      );
    }
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar su documentación. Revise su conexión e intente de nuevo."
        volver="/profesional/mi-documentacion"
      />
    );
  }

  let documentos: Documento[];
  let tipos: TipoDocumento[];
  try {
    const [resultadoDocumentos, resultadoTipos] = await Promise.all([
      apiServidor().listMisDocumentos(),
      apiServidor().listTiposDocumento({ limite: 100 }),
    ]);
    documentos = resultadoDocumentos.datos;
    tipos = resultadoTipos.datos;
  } catch (error) {
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar su documentación. Revise su conexión e intente de nuevo."
        volver="/profesional/mi-documentacion"
      />
    );
  }

  const presentables = tiposPresentables(tipos, documentos);
  const obligatorios = tipos.filter((tipo) => tipo.obligatorio);
  const sinNada = documentos.length === 0;

  return (
    <div className="flex flex-col gap-10">
      <section aria-labelledby="tipos-requeridos" className="flex flex-col gap-4">
        <h2 id="tipos-requeridos" className="text-2xl font-bold">
          Documentos requeridos
        </h2>
        {sinNada ? (
          <EstadoVacio
            titulo="Todavía no presentó documentación"
            descripcion="Presente cada documento requerido con una foto legible o un PDF. El personal del Colegio lo revisa y el estado se actualiza acá."
          />
        ) : null}
        <ul className="flex flex-col gap-3">
          {tipos.map((tipo) => {
            const situacion = situacionDeTipo(documentos, tipo.id);
            const fila = filaActivaDe(documentos, tipo.id);
            return (
              <li
                key={tipo.id}
                className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-lg font-bold">
                    {tipo.nombre}
                    {tipo.obligatorio ? (
                      <span className="ml-2 text-base font-normal text-muted-foreground">
                        (obligatorio)
                      </span>
                    ) : null}
                  </p>
                  <InsigniaSituacionDocumento situacion={situacion} />
                </div>
                {fila ? (
                  <FilaDocumento documento={fila} profesionalId={legajo.id} />
                ) : situacion === "rechazado" ? (
                  <RechazosPrevios documentos={documentos} tipoDocumentoId={tipo.id} />
                ) : null}
              </li>
            );
          })}
        </ul>
      </section>

      {presentables.length > 0 ? (
        <section aria-labelledby="presentar-documento" className="flex max-w-2xl flex-col gap-4">
          <h2 id="presentar-documento" className="text-2xl font-bold">
            Presentar un documento
          </h2>
          <PresentacionDocumento profesionalId={legajo.id} tiposPresentables={presentables} />
        </section>
      ) : null}

      {obligatorios.length === 0 ? (
        <p className="text-lg text-muted-foreground">
          El Colegio todavía no cargó la lista de documentos requeridos. Cuando esté, la va a ver
          acá.
        </p>
      ) : null}
    </div>
  );
}

/** Detalle de la fila activa del tipo: estado, fechas, motivo completo y corrección. */
function FilaDocumento({
  documento,
  profesionalId,
}: {
  documento: Documento;
  profesionalId: string;
}) {
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-muted/40 p-3">
      <p>
        <InsigniaEstadoDocumento estado={documento.estado} />
      </p>
      <p className="text-base text-muted-foreground">
        Presentado el {formatearFechaHora(documento.presentadoEn)}
        {documento.revisadoEn ? ` · revisado el ${formatearFechaHora(documento.revisadoEn)}` : ""}
      </p>
      {documento.motivoRevision ? (
        <div className="rounded-xl border border-advertencia/40 bg-advertencia-fondo p-3">
          <p className="text-base font-bold text-advertencia">Motivo de la revisión</p>
          <p className="text-lg">{documento.motivoRevision}</p>
        </div>
      ) : null}
      {documento.estado === "rechazado" ? (
        <p className="text-base text-muted-foreground">
          Este documento quedó rechazado. Si corresponde, preséntelo de nuevo como una presentación
          nueva.
        </p>
      ) : null}
      {documento.estado === "observado" ? (
        <RePresentacionDocumento profesionalId={profesionalId} documentoId={documento.id} />
      ) : null}
    </div>
  );
}

/** Cuando el tipo solo tiene filas rechazadas, se explica la última antes de presentar de nuevo. */
function RechazosPrevios({
  documentos,
  tipoDocumentoId,
}: {
  documentos: Documento[];
  tipoDocumentoId: string;
}) {
  const ultimo = documentos
    .filter((doc) => doc.tipoDocumento.id === tipoDocumentoId && doc.estado === "rechazado")
    .sort((a, b) => (b.revisadoEn ?? "").localeCompare(a.revisadoEn ?? ""))[0];
  if (!ultimo) return null;
  return (
    <div className="flex flex-col gap-2 rounded-xl bg-muted/40 p-3">
      <p className="text-base text-muted-foreground">
        La presentación anterior fue rechazada
        {ultimo.revisadoEn ? ` el ${formatearFechaHora(ultimo.revisadoEn)}` : ""}.
      </p>
      {ultimo.motivoRevision ? (
        <div className="rounded-xl border border-error/40 bg-error-fondo p-3">
          <p className="text-base font-bold text-error">Motivo del rechazo</p>
          <p className="text-lg">{ultimo.motivoRevision}</p>
        </div>
      ) : null}
    </div>
  );
}
