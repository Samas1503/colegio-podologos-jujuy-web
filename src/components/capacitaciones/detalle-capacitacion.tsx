import Link from "next/link";
import { contenidoPublico } from "@/lib/api/publico-servidor";
import { esErrorApi } from "@/lib/api/errores";
import type { ContenidoPublico } from "@/lib/api/tipos";
import { SITIO } from "@/config/sitio";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { ContenidoMarkdown } from "@/components/contenido/markdown";
import { Skeleton } from "@/components/ui/skeleton";
import { FechasCapacitacion } from "./tarjeta-capacitacion";
import { InsigniaAbiertoOtrasProvincias } from "./insignia-abierto";

const ETIQUETA_SECCION = { cursos: "cursos", eventos: "eventos" } as const;

/** JSON-LD `Event` (guía json-ld de Next): solo cuando hay fecha de inicio. Sin `location`:
 * el contrato no tiene campo de lugar; si viene, va en el cuerpo Markdown. */
export function jsonLdEvento(contenido: ContenidoPublico) {
  if (!contenido.inicio) return null;
  return {
    "@context": "https://schema.org",
    "@type": "Event",
    name: contenido.titulo,
    startDate: contenido.inicio,
    ...(contenido.fin ? { endDate: contenido.fin } : {}),
    eventStatus: "https://schema.org/EventScheduled",
    organizer: { "@type": "Organization", name: SITIO.nombre },
  };
}

/** Vacío uniforme de la etapa 3: el 404 no revela si el contenido existe como borrador. */
export function VacioCapacitacion({ seccion }: { seccion: "cursos" | "eventos" }) {
  return (
    <EstadoVacio
      titulo="No encontramos esa capacitación"
      descripcion="Puede haber sido despublicada."
      accion={
        <Link
          href={`/${seccion}`}
          className="font-semibold text-primary underline underline-offset-4"
        >
          Volver a {ETIQUETA_SECCION[seccion]}
        </Link>
      }
    />
  );
}

export function EsqueletoDetalle() {
  return (
    <ZonaCargando etiqueta="Cargando capacitación…">
      <Skeleton className="h-9 w-2/3" />
      <Skeleton className="h-5 w-1/3" />
      <Skeleton className="h-28 w-full" />
      <Skeleton className="h-28 w-full" />
    </ZonaCargando>
  );
}

/**
 * Detalle público de un curso o evento. Si la API devuelve 404 uniforme o el contenido
 * es de otro tipo (un evento bajo /cursos), se muestra el mismo vacío sin revelar nada.
 * Decisión: no se usa `notFound()` para que el vacío uniforme sea siempre visible.
 */
export async function DetalleCapacitacion({
  id,
  tipo,
  seccion,
  textoError,
}: {
  id: string;
  tipo: string;
  seccion: "cursos" | "eventos";
  textoError: string;
}) {
  let contenido: ContenidoPublico;
  try {
    contenido = await contenidoPublico(id);
  } catch (error) {
    if (esErrorApi(error) && error.estado === 404) {
      return <VacioCapacitacion seccion={seccion} />;
    }
    return <EstadoPorError error={error} textoError={textoError} />;
  }

  if (contenido.tipo !== tipo) {
    return <VacioCapacitacion seccion={seccion} />;
  }

  const jsonLd = jsonLdEvento(contenido);

  return (
    <article className="flex max-w-prose flex-col gap-6 py-8">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
          }}
        />
      ) : null}
      <header className="flex flex-col gap-3">
        <h1 className="text-3xl font-bold leading-tight">{contenido.titulo}</h1>
        <FechasCapacitacion inicio={contenido.inicio} fin={contenido.fin} />
        {contenido.abiertoOtrasProvincias ? (
          <div>
            <InsigniaAbiertoOtrasProvincias />
          </div>
        ) : null}
      </header>
      <ContenidoMarkdown texto={contenido.cuerpo} />
      <p>
        <Link
          href={`/${seccion}`}
          className="inline-flex min-h-12 items-center font-semibold text-primary underline underline-offset-4"
        >
          Volver a {ETIQUETA_SECCION[seccion]}
        </Link>
      </p>
    </article>
  );
}
