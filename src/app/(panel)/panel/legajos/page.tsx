import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { Download, FileWarning } from "lucide-react";
import { Label, SearchField, buttonVariants } from "@heroui/react";
import { apiServidor } from "@/lib/api/servidor";
import { ESTADOS_HABILITACION, type EstadoHabilitacion } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { BotonNuevoLegajo } from "@/components/legajos/formulario/boton-nuevo-legajo";
import {
  hrefConFiltros,
  hrefCsvLegajos,
  leerFiltrosLegajos,
  leerVistaLegajos,
  type FiltrosLeidosLegajos,
} from "@/lib/legajos/filtros";
import type { ResumenLegajos } from "@/lib/legajos/resumen";
import { resumenLegajos } from "@/lib/legajos/resumen";
import {
  resumenDocumentacionPendiente,
  type ResumenDocumentacionPendiente,
} from "@/lib/legajos/documentacion-pendiente";
import { fotosDeProfesionales } from "@/lib/legajos/fotos";
import { hrefConFiltrosDocumentacion, leerFiltrosDocumentacion } from "@/lib/documentacion/filtros";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ContenidoDocumentacion } from "@/components/documentacion/contenido-documentacion";
import { EsqueletoDocumentacion } from "@/components/documentacion/esqueleto-documentacion";
import { ListaLegajos } from "@/components/legajos/lista/lista-legajos";
import { EsqueletoListaLegajos } from "@/components/legajos/lista/esqueleto-lista";
import { PestanasEstado, type PestanaEstado } from "@/components/legajos/lista/pestanas-estado";
import { TarjetasResumen } from "@/components/legajos/lista/tarjetas-resumen";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const metadata: Metadata = {
  title: "Legajos",
};

type SearchParams = PageProps<"/panel/legajos">["searchParams"];

const PESTANA_TODOS = "todos";

/** En las pestañas el plural lee mejor que la etiqueta singular de la insignia. */
const ETIQUETA_PESTANA: Record<EstadoHabilitacion, string> = {
  habilitado: "Habilitados",
  no_habilitado: "No habilitados",
  pendiente: "Pendientes",
};

export default function Page(props: PageProps<"/panel/legajos">) {
  return (
    <div className="flex flex-col gap-6">
      <Suspense fallback={<EsqueletoEncabezado />}>
        <EncabezadoLegajos searchParams={props.searchParams} />
      </Suspense>
      <Suspense fallback={<EsqueletoListaLegajos />}>
        <ZonaLegajos searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

/** Lugar del encabezado mientras se lee `?vista=` de la URL. */
function EsqueletoEncabezado() {
  return (
    <div className="flex flex-col gap-2" aria-hidden="true">
      <Skeleton className="h-9 w-56 rounded-lg" />
      <Skeleton className="h-6 w-full max-w-2xl rounded-lg" />
    </div>
  );
}

/** Encabezado según la vista: la lista (con sus acciones) o la documentación pendiente. */
async function EncabezadoLegajos({ searchParams }: { searchParams: SearchParams }) {
  const vista = leerVistaLegajos(await searchParams);
  if (vista === "documentacion") {
    return (
      <header className="flex flex-col gap-4">
        <div className="flex flex-col gap-2">
          <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Documentación pendiente</h1>
          <p className="max-w-2xl text-lg text-muted-foreground">
            Qué documentación debe cada matriculado y acceso directo a su legajo.
          </p>
        </div>
        <p>
          <Link
            href="/panel/legajos"
            className="inline-flex min-h-12 items-center rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            ← Volver a legajos
          </Link>
        </p>
      </header>
    );
  }

  return (
    <header className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Legajos</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Matriculados del Colegio: datos, habilitación y documentación.
        </p>
      </div>
      <Suspense fallback={<EsqueletoAcciones />}>
        <AccionesLegajos searchParams={searchParams} />
      </Suspense>
    </header>
  );
}

/** Lugar de los botones mientras se leen filtros y sesión. */
function EsqueletoAcciones() {
  return (
    <div className="flex flex-col gap-3 sm:flex-row" aria-hidden="true">
      <Skeleton className="h-12 w-full rounded-full sm:w-40" />
      <Skeleton className="h-12 w-full rounded-full sm:w-36" />
    </div>
  );
}

/** Acciones del encabezado: exportación con los filtros actuales y alta (con permiso). */
async function AccionesLegajos({ searchParams }: { searchParams: SearchParams }) {
  const filtros = leerFiltrosLegajos(await searchParams);
  const acceso = await requerirPermiso("profesionales.leer", hrefConFiltros(filtros));
  if (acceso.estado !== "permitido") return null;
  const puedeCrear = tienePermiso(acceso.sesion, "profesionales.crear");

  return (
    <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
      {/* Enlace común (no Link): la ruta CSV no se precarga y `download` la baja directo. */}
      <a
        href={hrefCsvLegajos(filtros)}
        download
        className={cn(
          buttonVariants({ variant: "outline" }),
          "min-h-12 justify-center px-5 text-lg",
        )}
      >
        <Download aria-hidden="true" />
        Exportar CSV
      </a>
      {puedeCrear ? <BotonNuevoLegajo /> : null}
    </div>
  );
}

async function ZonaLegajos({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  if (leerVistaLegajos(params) === "documentacion") {
    const filtros = leerFiltrosDocumentacion(params);
    // La clave reinicia el boundary al cambiar los filtros: se vuelve a ver el skeleton.
    return (
      <Suspense key={hrefConFiltrosDocumentacion(filtros)} fallback={<EsqueletoDocumentacion />}>
        <ContenidoDocumentacion filtros={filtros} />
      </Suspense>
    );
  }

  const filtros = leerFiltrosLegajos(params);
  return (
    <Suspense key={hrefConFiltros(filtros)} fallback={<EsqueletoListaLegajos />}>
      <ContenidoLegajos filtros={filtros} />
    </Suspense>
  );
}

/** Búsqueda GET: mantiene `q` en la URL y conserva la pestaña de estado activa. */
function FormularioBusqueda({
  filtros,
  hayFiltros,
}: {
  filtros: FiltrosLeidosLegajos;
  hayFiltros: boolean;
}) {
  return (
    <form
      action="/panel/legajos"
      method="get"
      className="flex flex-col gap-3 sm:flex-row sm:items-end md:shrink-0"
    >
      {filtros.estadoHabilitacion ? (
        <input type="hidden" name="estadoHabilitacion" value={filtros.estadoHabilitacion} />
      ) : null}
      <SearchField
        name="q"
        defaultValue={filtros.q ?? ""}
        isInvalid={Boolean(filtros.errorQ)}
        fullWidth
        className="sm:w-96"
      >
        {/* Misma tipografía que `@/components/ui/label`; sin ClearButton de HeroUI
            (20×20, bajo el mínimo): para vaciar la búsqueda está «Limpiar filtros». */}
        <Label className="text-lg leading-snug font-bold">Buscar por nombre o matrícula</Label>
        <SearchField.Group className="h-12">
          <SearchField.SearchIcon />
          <SearchField.Input
            className="text-lg"
            enterKeyHint="search"
            autoComplete="off"
            aria-describedby={filtros.errorQ ? "error-busqueda-legajos" : undefined}
          />
        </SearchField.Group>
        {filtros.errorQ ? (
          <p id="error-busqueda-legajos" className="text-base text-error">
            {filtros.errorQ}
          </p>
        ) : null}
      </SearchField>
      <div className="flex items-center gap-3">
        <Button type="submit">Buscar</Button>
        {hayFiltros ? (
          <Link
            href="/panel/legajos"
            className="rounded-sm px-2 py-3 font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Limpiar filtros
          </Link>
        ) : null}
      </div>
    </form>
  );
}

/**
 * Enlace a la vista «Documentación pendiente» junto a las pestañas de estado:
 * muestra cuántos legajos deben documentación en el año en curso. Si el conteo
 * no carga, el enlace queda igual y solo pierde el número.
 */
function EnlaceDocumentacionPendiente({
  anio,
  resumen,
}: {
  anio: number;
  resumen: ResumenDocumentacionPendiente | null;
}) {
  return (
    <Link
      href={hrefConFiltrosDocumentacion({ anio })}
      className="flex min-h-12 w-fit items-center gap-3 rounded-2xl border border-border bg-card px-4 py-2 shadow-sm transition-colors outline-none hover:border-primary focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <FileWarning aria-hidden="true" className="size-6 shrink-0 text-acento-3-texto" />
      <span className="flex flex-col leading-snug">
        <span className="font-bold">Documentación pendiente</span>
        <span className="text-base text-muted-foreground">
          {resumen
            ? `${resumen.legajos}${resumen.completo ? "" : "+"} legajos en ${anio}`
            : `Ver el detalle de ${anio}`}
        </span>
      </span>
    </Link>
  );
}

/**
 * Pestañas de estado. El conteo entre paréntesis solo aparece sin búsqueda activa:
 * con `q` cada pestaña tendría un subtotal distinto que el resumen no conoce.
 */
function pestanasDeEstado(
  filtros: FiltrosLeidosLegajos,
  resumen: ResumenLegajos | null,
): PestanaEstado[] {
  const conteos = filtros.q ? null : resumen;
  const sufijo = (clave: keyof Omit<ResumenLegajos, "completo">) =>
    conteos ? ` (${conteos[clave]}${conteos.completo ? "" : "+"})` : "";
  const soloQ = { q: filtros.q };

  return [
    {
      id: PESTANA_TODOS,
      etiqueta: `Todos${sufijo("total")}`,
      href: hrefConFiltros(soloQ),
    },
    ...ESTADOS_HABILITACION.map((estado) => ({
      id: estado,
      etiqueta: `${ETIQUETA_PESTANA[estado]}${sufijo(estado)}`,
      href: hrefConFiltros({ ...soloQ, estadoHabilitacion: estado }),
    })),
  ];
}

async function ContenidoLegajos({ filtros }: { filtros: FiltrosLeidosLegajos }) {
  const acceso = await requerirPermiso("profesionales.leer", hrefConFiltros(filtros));
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  const hayFiltros = Boolean(filtros.q || filtros.estadoHabilitacion);
  const puedeLeerDocumentos = tienePermiso(acceso.sesion, "documentos.leer");

  // Año en curso para la tarjeta «Documentación pendiente»: `connection()` fija
  // el instante al request (sin esto, el prerender de Next 16 rechaza leer el reloj).
  await connection();
  const anioActual = new Date().getFullYear();

  // En paralelo: la página filtrada, los totales del registro, el mapa de fotos y
  // el conteo de documentación pendiente (solo con `documentos.leer`). Todo menos
  // la página degradada: un error secundario no impide mostrar la lista.
  const [resultadoPagina, resultadoResumen, resultadoFotos, resultadoPendientes] =
    await Promise.allSettled([
      apiServidor().listProfesionales({
        q: filtros.q,
        estadoHabilitacion: filtros.estadoHabilitacion,
        limite: 50,
      }),
      resumenLegajos(),
      fotosDeProfesionales(),
      puedeLeerDocumentos ? resumenDocumentacionPendiente(anioActual) : Promise.resolve(null),
    ]);

  const pagina = resultadoPagina.status === "fulfilled" ? resultadoPagina.value : null;
  const error = resultadoPagina.status === "rejected" ? resultadoPagina.reason : null;
  const resumen = resultadoResumen.status === "fulfilled" ? resultadoResumen.value : null;
  const fotos = resultadoFotos.status === "fulfilled" ? resultadoFotos.value : {};
  const pendientes = resultadoPendientes.status === "fulfilled" ? resultadoPendientes.value : null;

  return (
    <div className="flex flex-col gap-6">
      {resumen ? <TarjetasResumen resumen={resumen} /> : null}
      <section aria-label="Búsqueda y listado de legajos" className="flex flex-col gap-4">
        {/* Si no alcanza el ancho, el buscador baja de línea en vez de desbordar. */}
        <div className="flex flex-col flex-wrap gap-4 lg:flex-row lg:items-end lg:justify-between">
          <PestanasEstado
            seleccionada={filtros.estadoHabilitacion ?? PESTANA_TODOS}
            pestanas={pestanasDeEstado(filtros, resumen)}
          />
          {puedeLeerDocumentos ? (
            <EnlaceDocumentacionPendiente anio={anioActual} resumen={pendientes} />
          ) : null}
          <FormularioBusqueda filtros={filtros} hayFiltros={hayFiltros} />
        </div>
        {error ? (
          <EstadoPorError
            error={error}
            textoError="No pudimos cargar los legajos. Revise su conexión e intente de nuevo."
            volver={hrefConFiltros(filtros)}
          />
        ) : pagina && pagina.datos.length === 0 ? (
          hayFiltros ? (
            <EstadoVacio
              titulo="Sin resultados"
              descripcion="No hay legajos que coincidan con la búsqueda. Pruebe con otro nombre o matrícula."
              accion={
                <Button asChild variant="outline">
                  <Link href="/panel/legajos">Limpiar filtros</Link>
                </Button>
              }
            />
          ) : (
            <EstadoVacio titulo="Sin legajos" descripcion="Todavía no hay legajos cargados." />
          )
        ) : pagina ? (
          <ListaLegajos
            paginaInicial={pagina}
            q={filtros.q}
            estadoHabilitacion={filtros.estadoHabilitacion}
            fotos={fotos}
          />
        ) : null}
      </section>
    </div>
  );
}
