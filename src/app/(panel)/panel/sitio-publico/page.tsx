import type { Metadata } from "next";
import { Suspense } from "react";
import type { TipoContenido } from "@/lib/api/tipos";
import {
  hrefSitioPublico,
  leerTipoSitioPublico,
  primerParametro,
  TIPOS_SITIO_PUBLICO,
} from "@/lib/contenidos/sitio-publico";
import { EsqueletoListaContenidos } from "@/components/panel-contenidos/esqueleto-contenidos";
import { ListadoContenidosSeccion } from "@/components/panel-contenidos/secciones-contenidos";
import { PestanasEstado } from "@/components/legajos/lista/pestanas-estado";

export const metadata: Metadata = {
  title: "Agenda de eventos",
};

type SearchParams = PageProps<"/panel/sitio-publico">["searchParams"];

/** En las pestañas el plural lee mejor que la etiqueta singular del tipo. */
const ETIQUETA_PESTANA: Record<TipoContenido, string> = {
  curso: "Cursos",
  evento: "Eventos",
  autoridad: "Autoridades",
  legislacion: "Legislación",
};

/** Texto del estado vacío según la pestaña. */
const TEXTO_VACIO: Record<TipoContenido, string> = {
  curso: "Todavía no hay cursos cargados.",
  evento: "Todavía no hay eventos cargados.",
  autoridad: "Todavía no hay autoridades cargadas.",
  legislacion: "Todavía no hay legislación cargada.",
};

export default function Page(props: PageProps<"/panel/sitio-publico">) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Agenda de eventos</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Lo que se publica en el sitio: cursos, eventos, autoridades y legislación.
        </p>
      </header>
      <Suspense fallback={<EsqueletoListaContenidos />}>
        <ZonaSitioPublico searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function ZonaSitioPublico({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const tipoActivo = leerTipoSitioPublico(params);
  // `eliminados` viaja en las pestañas para no perder la vista al cambiar de tipo;
  // el listado después lo aplica solo si el rol puede restaurar.
  const verEliminados = primerParametro(params.eliminados) === "1";

  return (
    <div className="flex flex-col gap-6">
      <PestanasEstado
        etiqueta="Tipo de contenido"
        seleccionada={tipoActivo}
        pestanas={TIPOS_SITIO_PUBLICO.map((tipo) => ({
          id: tipo,
          etiqueta: ETIQUETA_PESTANA[tipo],
          href: hrefSitioPublico(tipo, { eliminados: verEliminados }),
        }))}
      />
      {/* La clave reinicia el boundary al cambiar de pestaña: se vuelve a ver el skeleton. */}
      <Suspense
        key={hrefSitioPublico(tipoActivo, { eliminados: verEliminados })}
        fallback={<EsqueletoListaContenidos />}
      >
        <ListadoContenidosSeccion
          tipos={TIPOS_SITIO_PUBLICO}
          rutaBase="/panel/sitio-publico"
          tipoActivo={tipoActivo}
          resumenCapacitaciones={tipoActivo === "curso" || tipoActivo === "evento"}
          textoVacio={TEXTO_VACIO[tipoActivo]}
          textoError="No pudimos cargar el contenido del sitio. Revise su conexión e intente de nuevo."
          searchParams={searchParams}
        />
      </Suspense>
    </div>
  );
}
