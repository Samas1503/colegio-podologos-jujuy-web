import { contenidosPublicos } from "@/lib/api/publico-servidor";
import type { TipoContenido } from "@/lib/api/tipos";
import { ContenidoMarkdown } from "@/components/contenido/markdown";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";

/** Skeleton con la forma de las secciones de contenido institucional. */
export function EsqueletoContenidosInstitucionales() {
  return (
    <ZonaCargando etiqueta="Cargando el contenido…">
      <Skeleton className="h-8 w-2/5 rounded" />
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-8 w-1/3 rounded" />
      <Skeleton className="h-28 w-full rounded-xl" />
    </ZonaCargando>
  );
}

/**
 * Listado público de contenido institucional (autoridades o legislación, etapa 3).
 * Cada contenido publicado es una sección con su título y el cuerpo Markdown renderizado
 * sin HTML crudo. Nada se inventa: si el Colegio no cargó contenido, se muestra el vacío.
 */
export async function ListadoContenidosInstitucionales({
  tipo,
  textoError,
  textoVacio,
}: {
  tipo: TipoContenido;
  textoError: string;
  textoVacio: string;
}) {
  let datos;
  try {
    datos = await contenidosPublicos({ tipo, limite: 50 });
  } catch (error) {
    return <EstadoPorError error={error} textoError={textoError} />;
  }

  if (datos.datos.length === 0) {
    return <EstadoVacio titulo={textoVacio} />;
  }

  return (
    <div className="flex flex-col gap-10">
      {datos.datos.map((contenido) => (
        <section
          key={contenido.id}
          className="flex flex-col gap-4 border-t border-border pt-8 first:border-t-0 first:pt-0"
        >
          <h2 className="text-2xl font-bold">{contenido.titulo}</h2>
          <ContenidoMarkdown texto={contenido.cuerpo} />
        </section>
      ))}
    </div>
  );
}
