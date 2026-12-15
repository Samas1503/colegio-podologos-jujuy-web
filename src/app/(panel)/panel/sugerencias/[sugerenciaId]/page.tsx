import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi } from "@/lib/api/errores";
import type { Sugerencia } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { formatearFechaHora } from "@/lib/formato";
import { ETIQUETA_ESTADO_SUGERENCIA, ETIQUETA_TIPO_SUGERENCIA } from "@/lib/sugerencias/estado";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { GestionSugerencia } from "@/components/sugerencias/gestion-sugerencia";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Sugerencia",
};

async function ContenidoSugerencia({ sugerenciaId }: { sugerenciaId: string }) {
  const acceso = await requerirPermiso("sugerencias.leer", `/panel/sugerencias/${sugerenciaId}`);
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  let sugerencia: Sugerencia | null = null;
  let error: unknown = null;
  try {
    sugerencia = await apiServidor().getSugerencia(sugerenciaId);
  } catch (e) {
    error = e;
  }

  if (error) {
    if (esErrorApi(error) && error.estado === 404) notFound();
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar la sugerencia. Revise su conexión e intente de nuevo."
        volver={`/panel/sugerencias/${sugerenciaId}`}
      />
    );
  }
  if (!sugerencia) return null;

  return (
    <div className="flex flex-col gap-8">
      <dl className="grid gap-4 rounded-xl border border-border bg-card p-4 sm:grid-cols-2">
        <div>
          <dt className="text-base text-muted-foreground">Tipo</dt>
          <dd className="text-lg font-bold">{ETIQUETA_TIPO_SUGERENCIA[sugerencia.tipo]}</dd>
        </div>
        <div>
          <dt className="text-base text-muted-foreground">Estado</dt>
          <dd>
            <Badge variant="outline" className="h-auto px-3 py-1 text-base font-bold">
              {ETIQUETA_ESTADO_SUGERENCIA[sugerencia.estado]}
            </Badge>
          </dd>
        </div>
        <div>
          <dt className="text-base text-muted-foreground">Autor</dt>
          <dd className="text-lg font-bold">
            {sugerencia.autor
              ? sugerencia.autor.nombreCompleto
              : "No visible según la configuración del Colegio"}
          </dd>
        </div>
        <div>
          <dt className="text-base text-muted-foreground">Ingresó el</dt>
          <dd className="text-lg">{formatearFechaHora(sugerencia.creadoEn) ?? ""}</dd>
        </div>
        {sugerencia.respondidaEn ? (
          <div>
            <dt className="text-base text-muted-foreground">Respondida el</dt>
            <dd className="text-lg">{formatearFechaHora(sugerencia.respondidaEn) ?? ""}</dd>
          </div>
        ) : null}
      </dl>

      <section aria-labelledby="titulo-texto-sugerencia" className="flex flex-col gap-3">
        <h2 id="titulo-texto-sugerencia" className="text-2xl font-bold">
          Texto
        </h2>
        {/* Texto plano siempre: nunca se interpreta como HTML (RN-3Q.U2). */}
        <p className="rounded-xl border border-border bg-card px-4 py-4 text-lg whitespace-pre-wrap">
          {sugerencia.texto}
        </p>
      </section>

      {sugerencia.respuesta ? (
        <section aria-labelledby="titulo-respuesta-sugerencia" className="flex flex-col gap-3">
          <h2 id="titulo-respuesta-sugerencia" className="text-2xl font-bold">
            Respuesta registrada
          </h2>
          <p className="rounded-xl border border-border bg-card px-4 py-4 text-lg whitespace-pre-wrap">
            {sugerencia.respuesta}
          </p>
        </section>
      ) : null}

      {tienePermiso(acceso.sesion, "sugerencias.gestionar") ? (
        <GestionSugerencia
          sugerenciaId={sugerencia.id}
          estado={sugerencia.estado}
          tieneRespuesta={Boolean(sugerencia.respuesta)}
        />
      ) : (
        <p className="rounded-xl border border-border bg-card px-4 py-3 text-base text-muted-foreground">
          Tiene acceso de lectura. La gestión corresponde a la comisión directiva.
        </p>
      )}
    </div>
  );
}

export default async function Page(props: PageProps<"/panel/sugerencias/[sugerenciaId]">) {
  const { sugerenciaId } = await props.params;
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <nav aria-label="Miga de pan">
          <Link
            href="/panel/sugerencias"
            className="font-bold text-primary underline underline-offset-4"
          >
            ← Quejas y sugerencias
          </Link>
        </nav>
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Detalle de la sugerencia</h1>
      </div>
      <Suspense
        fallback={
          <div className="flex flex-col gap-4" aria-hidden="true">
            <Skeleton className="h-40 w-full rounded-xl" />
            <Skeleton className="h-32 w-full rounded-xl" />
          </div>
        }
      >
        <ContenidoSugerencia sugerenciaId={sugerenciaId} />
      </Suspense>
    </div>
  );
}
