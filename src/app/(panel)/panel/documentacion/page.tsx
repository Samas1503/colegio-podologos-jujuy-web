import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import type { FaltanteProfesional, Pagina, TipoDocumento } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import {
  aniosParaFiltro,
  hrefConFiltrosDocumentacion,
  leerFiltrosDocumentacion,
  type FiltrosDocumentacion,
} from "@/lib/documentacion/filtros";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { EsqueletoDocumentacion } from "@/components/documentacion/esqueleto-documentacion";
import { ListaFaltantes } from "@/components/documentacion/lista-faltantes";
import { TiposDocumentoAyuda } from "@/components/documentacion/tipos-ayuda";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export const metadata: Metadata = {
  title: "Documentación pendiente",
};

const CLASE_SELECT =
  "h-12 w-full rounded-lg border border-input bg-card px-3.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

type SearchParams = PageProps<"/panel/documentacion">["searchParams"];

export default function Page(props: PageProps<"/panel/documentacion">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Documentación pendiente</h1>
      <Suspense fallback={<EsqueletoDocumentacion />}>
        <ZonaDocumentacion searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}

async function ZonaDocumentacion({ searchParams }: { searchParams: SearchParams }) {
  const filtros = leerFiltrosDocumentacion(await searchParams);
  // La clave reinicia el boundary al cambiar los filtros: se vuelve a ver el skeleton.
  return (
    <Suspense key={hrefConFiltrosDocumentacion(filtros)} fallback={<EsqueletoDocumentacion />}>
      <ContenidoDocumentacion filtros={filtros} />
    </Suspense>
  );
}

function FormularioFiltros({
  filtros,
  tipos,
  hayFiltros,
}: {
  filtros: FiltrosDocumentacion;
  tipos: TipoDocumento[];
  hayFiltros: boolean;
}) {
  const anios = aniosParaFiltro(new Date().getFullYear());

  return (
    <form
      action="/panel/documentacion"
      method="get"
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 md:flex-row md:items-end"
    >
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor="filtro-anio-documentacion">Año</Label>
        <select
          id="filtro-anio-documentacion"
          name="anio"
          defaultValue={filtros.anio ? String(filtros.anio) : ""}
          className={CLASE_SELECT}
        >
          <option value="">Todos los años</option>
          {anios.map((anio) => (
            <option key={anio} value={anio}>
              {anio}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor="filtro-tipo-documentacion">Tipo de documento</Label>
        <select
          id="filtro-tipo-documentacion"
          name="tipoDocumentoId"
          defaultValue={filtros.tipoDocumentoId ?? ""}
          className={CLASE_SELECT}
        >
          <option value="">Todos los tipos</option>
          {tipos.map((tipo) => (
            <option key={tipo.id} value={tipo.id}>
              {tipo.nombre}
            </option>
          ))}
        </select>
      </div>
      <div className="flex flex-1 flex-col gap-2">
        <Label htmlFor="filtro-estado-documentacion">Estado de habilitación</Label>
        <select
          id="filtro-estado-documentacion"
          name="estadoHabilitacion"
          defaultValue={filtros.estadoHabilitacion ?? ""}
          className={CLASE_SELECT}
        >
          <option value="">Todos los estados</option>
          <option value="habilitado">Habilitado</option>
          <option value="no_habilitado">No habilitado</option>
          <option value="pendiente">Pendiente de revisión</option>
        </select>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button type="submit">Filtrar</Button>
        {hayFiltros ? (
          <Link
            href="/panel/documentacion"
            className="rounded-sm px-2 py-3 font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            Limpiar filtros
          </Link>
        ) : null}
      </div>
    </form>
  );
}

async function ContenidoDocumentacion({ filtros }: { filtros: FiltrosDocumentacion }) {
  const acceso = await requerirPermiso("documentos.leer", hrefConFiltrosDocumentacion(filtros));
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  const hayFiltros = Boolean(filtros.anio || filtros.tipoDocumentoId || filtros.estadoHabilitacion);

  let faltantes: Pagina<FaltanteProfesional> | null = null;
  let tipos: TipoDocumento[] = [];
  let error: unknown = null;
  try {
    const [paginaFaltantes, paginaTipos] = await Promise.all([
      apiServidor().listDocumentosFaltantes({
        anio: filtros.anio,
        tipoDocumentoId: filtros.tipoDocumentoId,
        estadoHabilitacion: filtros.estadoHabilitacion,
        limite: 100,
      }),
      apiServidor().listTiposDocumento({ limite: 100 }),
    ]);
    faltantes = paginaFaltantes;
    tipos = paginaTipos.datos;
  } catch (e) {
    error = e;
  }

  return (
    <div className="flex flex-col gap-6">
      <FormularioFiltros filtros={filtros} tipos={tipos} hayFiltros={hayFiltros} />
      {error ? (
        <EstadoPorError
          error={error}
          textoError="No pudimos cargar la documentación. Revise su conexión e intente de nuevo."
          volver={hrefConFiltrosDocumentacion(filtros)}
        />
      ) : faltantes && faltantes.datos.length === 0 ? (
        <EstadoVacio
          titulo="Sin documentación pendiente"
          descripcion="No hay documentación pendiente para los filtros elegidos."
        />
      ) : faltantes ? (
        <ListaFaltantes faltantes={faltantes.datos} />
      ) : null}
      {tipos.length > 0 ? <TiposDocumentoAyuda tipos={tipos} /> : null}
    </div>
  );
}
