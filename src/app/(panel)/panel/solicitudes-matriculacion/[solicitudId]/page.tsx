import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi } from "@/lib/api/errores";
import type { SolicitudMatriculacion } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { formatearFechaHora } from "@/lib/formato";
import { ETIQUETA_ESTADO_SOLICITUD } from "@/lib/solicitudes/estado";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { ResolucionSolicitud } from "@/components/solicitudes/resolucion-solicitud";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Solicitud de matriculación",
};

function Campo({ etiqueta, valor }: { etiqueta: string; valor: string }) {
  return (
    <div>
      <dt className="text-base text-muted-foreground">{etiqueta}</dt>
      <dd className="text-lg font-bold break-words">{valor}</dd>
    </div>
  );
}

function DetalleSolicitud({
  solicitud,
  puedeResolver,
}: {
  solicitud: SolicitudMatriculacion;
  puedeResolver: boolean;
}) {
  return (
    <div className="flex flex-col gap-8">
      <dl className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
        <Campo etiqueta="Nombre completo" valor={solicitud.nombreCompleto} />
        <div>
          <dt className="text-base text-muted-foreground">Estado</dt>
          <dd>
            <Badge variant="outline" className="h-auto px-3 py-1 text-base font-bold">
              {ETIQUETA_ESTADO_SOLICITUD[solicitud.estado]}
            </Badge>
          </dd>
        </div>
        <Campo etiqueta="Correo electrónico" valor={solicitud.email} />
        <Campo etiqueta="Teléfono" valor={solicitud.telefono} />
        <Campo etiqueta="Ingresó el" valor={formatearFechaHora(solicitud.creadoEn) ?? ""} />
        {solicitud.resueltaEn ? (
          <Campo etiqueta="Resuelta el" valor={formatearFechaHora(solicitud.resueltaEn) ?? ""} />
        ) : null}
        {solicitud.motivoResolucion ? (
          <div className="sm:col-span-2">
            <dt className="text-base text-muted-foreground">Motivo de la resolución</dt>
            <dd className="text-lg">{solicitud.motivoResolucion}</dd>
          </div>
        ) : null}
      </dl>

      <section aria-labelledby="titulo-documentos-declarados" className="flex flex-col gap-3">
        <h2 id="titulo-documentos-declarados" className="text-2xl font-bold">
          Documentos declarados
        </h2>
        <ul className="flex flex-col gap-2">
          {solicitud.documentos.map((documento, indice) => (
            <li
              key={`${documento.tipo}-${indice}`}
              className="rounded-xl border border-border bg-card px-4 py-3"
            >
              <p className="text-lg font-bold">{documento.tipo}</p>
              {documento.detalle ? (
                <p className="text-base text-muted-foreground">{documento.detalle}</p>
              ) : null}
            </li>
          ))}
        </ul>
      </section>

      {solicitud.estado === "aprobada" && solicitud.profesionalId ? (
        <div className="flex flex-col gap-2 rounded-xl border border-exito bg-exito-fondo px-4 py-4">
          <p className="text-lg font-bold text-exito">
            Solicitud aprobada. El legajo quedó creado en estado pendiente.
          </p>
          <p>
            <Link
              href={`/panel/legajos/${solicitud.profesionalId}`}
              className="font-bold text-primary underline underline-offset-4"
            >
              Ver legajo
            </Link>
          </p>
          <p className="text-base text-muted-foreground">
            La habilitación y la credencial siguen el circuito habitual de documentación.
          </p>
        </div>
      ) : null}
      {solicitud.estado === "observada" ? (
        <p
          role="status"
          className="rounded-xl border border-advertencia bg-advertencia-fondo px-4 py-3 text-lg text-advertencia"
        >
          Solicitud observada. Contacte a la persona por el correo electrónico o el teléfono
          declarados.
        </p>
      ) : null}

      {puedeResolver ? (
        <ResolucionSolicitud solicitudId={solicitud.id} estado={solicitud.estado} />
      ) : solicitud.estado === "nueva" || solicitud.estado === "observada" ? (
        <p className="rounded-xl border border-border bg-card px-4 py-3 text-base text-muted-foreground">
          Tiene acceso de lectura. La resolución corresponde a otro rol autorizado.
        </p>
      ) : null}
    </div>
  );
}

async function ContenidoDetalle({ solicitudId }: { solicitudId: string }) {
  const acceso = await requerirPermiso(
    "solicitudes_matriculacion.leer",
    `/panel/solicitudes-matriculacion/${solicitudId}`,
  );
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  let solicitud: SolicitudMatriculacion | null = null;
  let error: unknown = null;
  try {
    solicitud = await apiServidor().getSolicitudMatriculacion(solicitudId);
  } catch (e) {
    error = e;
  }

  if (error) {
    if (esErrorApi(error) && error.estado === 404) notFound();
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar la solicitud. Revise su conexión e intente de nuevo."
        volver={`/panel/solicitudes-matriculacion/${solicitudId}`}
      />
    );
  }
  if (!solicitud) return null;

  return (
    <DetalleSolicitud
      solicitud={solicitud}
      puedeResolver={tienePermiso(acceso.sesion, "solicitudes_matriculacion.resolver")}
    />
  );
}

export default async function Page(
  props: PageProps<"/panel/solicitudes-matriculacion/[solicitudId]">,
) {
  const { solicitudId } = await props.params;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <nav aria-label="Miga de pan">
          <Link
            href="/panel/solicitudes-matriculacion"
            className="font-bold text-primary underline underline-offset-4"
          >
            ← Solicitudes de matriculación
          </Link>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Solicitud de matriculación
        </h1>
      </div>
      <Suspense
        fallback={
          <div className="flex flex-col gap-4" aria-hidden="true">
            <Skeleton className="h-48 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        }
      >
        <ContenidoDetalle solicitudId={solicitudId} />
      </Suspense>
    </div>
  );
}
