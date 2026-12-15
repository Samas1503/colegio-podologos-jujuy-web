import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import type { EstadoSolicitudMatriculacion, Pagina, SolicitudMatriculacion } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { formatearFecha } from "@/lib/formato";
import { ESTADOS_SOLICITUD_MATRICULACION } from "@/lib/api/tipos";
import { ETIQUETA_ESTADO_SOLICITUD, FILTROS_ESTADO_SOLICITUD } from "@/lib/solicitudes/estado";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Solicitudes de matriculación",
};

type SearchParams = PageProps<"/panel/solicitudes-matriculacion">["searchParams"];

function leerEstado(params: Record<string, string | string[] | undefined>) {
  const crudo = typeof params.estado === "string" ? params.estado : undefined;
  return (ESTADOS_SOLICITUD_MATRICULACION as readonly string[]).includes(crudo ?? "")
    ? (crudo as EstadoSolicitudMatriculacion)
    : undefined;
}

function hrefListado(estado: EstadoSolicitudMatriculacion | undefined) {
  return estado
    ? `/panel/solicitudes-matriculacion?estado=${estado}`
    : "/panel/solicitudes-matriculacion";
}

/** Filas sin correo ni teléfono: el contacto solo sale en el detalle (H-3.16). */
function ListaSolicitudes({ pagina }: { pagina: Pagina<SolicitudMatriculacion> }) {
  return (
    <ul aria-label="Solicitudes de matriculación" className="flex flex-col gap-3">
      {pagina.datos.map((solicitud) => (
        <li key={solicitud.id}>
          <Link
            href={`/panel/solicitudes-matriculacion/${solicitud.id}`}
            className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-card px-4 py-4 transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            <span className="min-w-0 basis-full break-words text-lg font-bold sm:flex-1">
              {solicitud.nombreCompleto}
            </span>
            <span className="text-base text-muted-foreground">
              {formatearFecha(solicitud.creadoEn) ?? ""}
            </span>
            <Badge variant="outline" className="h-auto px-3 py-1 text-base font-bold">
              {ETIQUETA_ESTADO_SOLICITUD[solicitud.estado]}
            </Badge>
            <span className="text-base text-muted-foreground">
              {solicitud.documentos.length}{" "}
              {solicitud.documentos.length === 1 ? "documento declarado" : "documentos declarados"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

async function ContenidoSolicitudes({ searchParams }: { searchParams: SearchParams }) {
  const estadoFiltro = leerEstado(await searchParams);
  const acceso = await requerirPermiso("solicitudes_matriculacion.leer", hrefListado(estadoFiltro));
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  let pagina: Pagina<SolicitudMatriculacion> | null = null;
  let error: unknown = null;
  try {
    pagina = await apiServidor().listSolicitudesMatriculacion({
      estado: estadoFiltro,
      limite: 50,
    });
  } catch (e) {
    error = e;
  }

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {FILTROS_ESTADO_SOLICITUD.map((filtro) => (
          <Link
            key={filtro.etiqueta}
            href={hrefListado(filtro.valor)}
            aria-current={filtro.valor === estadoFiltro ? "true" : undefined}
            className={cn(
              "flex min-h-12 items-center rounded-full border px-5 text-lg font-bold transition-colors outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              filtro.valor === estadoFiltro
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card hover:border-primary",
            )}
          >
            {filtro.etiqueta}
          </Link>
        ))}
      </nav>

      {error ? (
        <EstadoPorError
          error={error}
          textoError="No pudimos cargar las solicitudes. Revise su conexión e intente de nuevo."
          volver={hrefListado(estadoFiltro)}
        />
      ) : pagina && pagina.datos.length === 0 ? (
        <EstadoVacio titulo="Sin solicitudes" descripcion="No hay solicitudes con este estado." />
      ) : pagina ? (
        <ListaSolicitudes pagina={pagina} />
      ) : null}
    </div>
  );
}

export default function Page(props: PageProps<"/panel/solicitudes-matriculacion">) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Solicitudes de matriculación
        </h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Solicitudes de personas recién egresadas que quieren matricularse en el Colegio.
        </p>
        <p className="rounded-xl border border-border bg-card px-4 py-2 text-base text-muted-foreground">
          Las consultas de esta sección quedan registradas.
        </p>
      </div>
      <Suspense
        fallback={
          <div className="flex flex-col gap-4" aria-hidden="true">
            <Skeleton className="h-12 w-full max-w-lg rounded-full" />
            <Skeleton className="h-24 w-full rounded-xl" />
            <Skeleton className="h-24 w-full rounded-xl" />
          </div>
        }
      >
        <ContenidoSolicitudes searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
