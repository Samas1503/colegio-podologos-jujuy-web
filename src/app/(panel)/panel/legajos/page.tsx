import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import type { Pagina, Profesional } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { BotonNuevoLegajo } from "@/components/legajos/formulario/boton-nuevo-legajo";
import {
  hrefConFiltros,
  leerFiltrosLegajos,
  type FiltrosLeidosLegajos,
} from "@/lib/legajos/filtros";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ListaLegajos } from "@/components/legajos/lista/lista-legajos";
import { EsqueletoListaLegajos } from "@/components/legajos/lista/esqueleto-lista";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Legajos",
};

type SearchParams = PageProps<"/panel/legajos">["searchParams"];

export default function Page(props: PageProps<"/panel/legajos">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Legajos</h1>
      <Suspense fallback={<EsqueletoListaLegajos />}>
        <ZonaLegajos searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function ZonaLegajos({ searchParams }: { searchParams: SearchParams }) {
  const filtros = leerFiltrosLegajos(await searchParams);
  // La clave reinicia el boundary al cambiar los filtros: se vuelve a ver el skeleton.
  return (
    <Suspense key={hrefConFiltros(filtros)} fallback={<EsqueletoListaLegajos />}>
      <ContenidoLegajos filtros={filtros} />
    </Suspense>
  );
}

function FormularioFiltros({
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
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:flex-row md:items-end"
    >
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor="busqueda-legajos">Buscar por nombre o matrícula</Label>
        <Input
          id="busqueda-legajos"
          type="search"
          name="q"
          defaultValue={filtros.q ?? ""}
          autoComplete="off"
          enterKeyHint="search"
          aria-invalid={filtros.errorQ ? true : undefined}
          aria-describedby={filtros.errorQ ? "error-busqueda-legajos" : undefined}
        />
        {filtros.errorQ ? (
          <p id="error-busqueda-legajos" className="text-base text-error">
            {filtros.errorQ}
          </p>
        ) : null}
      </div>
      <div className="flex flex-col gap-2 md:w-64">
        <Label htmlFor="filtro-estado-legajos">Estado de habilitación</Label>
        <select
          id="filtro-estado-legajos"
          name="estadoHabilitacion"
          defaultValue={filtros.estadoHabilitacion ?? ""}
          className="h-12 w-full rounded-lg border border-input bg-card px-3.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <option value="">Todos los estados</option>
          <option value="habilitado">Habilitado</option>
          <option value="no_habilitado">No habilitado</option>
          <option value="pendiente">Pendiente de revisión</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-3">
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

async function ContenidoLegajos({ filtros }: { filtros: FiltrosLeidosLegajos }) {
  const acceso = await requerirPermiso("profesionales.leer", hrefConFiltros(filtros));
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  const hayFiltros = Boolean(filtros.q || filtros.estadoHabilitacion);
  const puedeCrear = tienePermiso(acceso.sesion, "profesionales.crear");

  let pagina: Pagina<Profesional> | null = null;
  let error: unknown = null;
  try {
    pagina = await apiServidor().listProfesionales({
      q: filtros.q,
      estadoHabilitacion: filtros.estadoHabilitacion,
      limite: 50,
    });
  } catch (e) {
    error = e;
  }

  return (
    <div className="flex flex-col gap-6">
      {puedeCrear ? <BotonNuevoLegajo /> : null}
      <FormularioFiltros filtros={filtros} hayFiltros={hayFiltros} />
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
        />
      ) : null}
    </div>
  );
}
