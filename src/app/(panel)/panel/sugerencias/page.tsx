import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import type { EstadoSugerencia, Pagina, Sugerencia } from "@/lib/api/tipos";
import { ESTADOS_SUGERENCIA } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { formatearFecha } from "@/lib/formato";
import { ETIQUETA_ESTADO_SUGERENCIA, ETIQUETA_TIPO_SUGERENCIA } from "@/lib/sugerencias/estado";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Quejas y sugerencias",
};

type SearchParams = PageProps<"/panel/sugerencias">["searchParams"];

const FILTROS = [
  { valor: undefined, etiqueta: "Todas" },
  { valor: "nueva" as const, etiqueta: "Nuevas" },
  { valor: "en_revision" as const, etiqueta: "En revisión" },
  { valor: "respondida" as const, etiqueta: "Respondidas" },
  { valor: "cerrada" as const, etiqueta: "Cerradas" },
];

function hrefBandeja(estado: EstadoSugerencia | undefined) {
  return estado ? `/panel/sugerencias?estado=${estado}` : "/panel/sugerencias";
}

async function ContenidoSugerencias({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const crudo = typeof params.estado === "string" ? params.estado : undefined;
  const estadoFiltro = (ESTADOS_SUGERENCIA as readonly string[]).includes(crudo ?? "")
    ? (crudo as EstadoSugerencia)
    : undefined;

  const acceso = await requerirPermiso("sugerencias.leer", hrefBandeja(estadoFiltro));
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  let pagina: Pagina<Sugerencia> | null = null;
  let error: unknown = null;
  try {
    pagina = await apiServidor().listSugerencias({ estado: estadoFiltro, limite: 50 });
  } catch (e) {
    error = e;
  }

  return (
    <div className="flex flex-col gap-6">
      <nav aria-label="Filtrar por estado" className="flex flex-wrap gap-2">
        {FILTROS.map((filtro) => (
          <Link
            key={filtro.etiqueta}
            href={hrefBandeja(filtro.valor)}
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
          textoError="No pudimos cargar la bandeja. Revise su conexión e intente de nuevo."
          volver={hrefBandeja(estadoFiltro)}
        />
      ) : pagina && pagina.datos.length === 0 ? (
        <EstadoVacio
          titulo="Bandeja vacía"
          descripcion="No hay quejas ni sugerencias con este filtro."
        />
      ) : pagina ? (
        <ul aria-label="Quejas y sugerencias" className="flex flex-col gap-3">
          {pagina.datos.map((sugerencia) => (
            <li key={sugerencia.id}>
              <Link
                href={`/panel/sugerencias/${sugerencia.id}`}
                className="flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-border bg-card px-4 py-4 transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="text-lg font-bold">
                  {ETIQUETA_TIPO_SUGERENCIA[sugerencia.tipo]}
                </span>
                <span className="text-base text-muted-foreground">
                  {formatearFecha(sugerencia.creadoEn) ?? ""}
                </span>
                <Badge variant="outline" className="h-auto px-3 py-1 text-base font-bold">
                  {ETIQUETA_ESTADO_SUGERENCIA[sugerencia.estado]}
                </Badge>
                <span className="min-w-0 flex-1 truncate text-base text-muted-foreground">
                  {sugerencia.texto.length > 200
                    ? `${sugerencia.texto.slice(0, 200)}…`
                    : sugerencia.texto}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

export default function Page(props: PageProps<"/panel/sugerencias">) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Quejas y sugerencias</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Buzón de la comisión directiva. Las consultas de esta sección quedan registradas.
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
        <ContenidoSugerencias searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
