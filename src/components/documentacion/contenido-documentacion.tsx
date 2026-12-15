import Link from "next/link";
import { apiServidor } from "@/lib/api/servidor";
import type { FaltanteProfesional, Pagina, TipoDocumento } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import {
  aniosParaFiltro,
  hrefConFiltrosDocumentacion,
  type FiltrosDocumentacion,
} from "@/lib/documentacion/filtros";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ListaFaltantes } from "@/components/documentacion/lista-faltantes";
import { TiposDocumentoAyuda } from "@/components/documentacion/tipos-ayuda";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

const CLASE_SELECT =
  "h-12 w-full rounded-xl border border-input bg-card px-3.5 text-lg transition-colors outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50";

/**
 * Filtros GET de la vista «Documentación pendiente» dentro de Legajos: el año, el
 * tipo de documento y el estado de habilitación viajan en la URL junto con
 * `vista=documentacion` (oculto), así la vista no vuelve a la lista al filtrar.
 */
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
      action="/panel/legajos"
      method="get"
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 shadow-sm md:flex-row md:items-end"
    >
      <input type="hidden" name="vista" value="documentacion" />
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
            href={hrefConFiltrosDocumentacion({})}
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
 * Vista «Documentación pendiente» de `/panel/legajos` (`?vista=documentacion`):
 * qué profesionales deben piezas, con acceso directo a la documentación de cada
 * legajo. Permiso `documentos.leer` (la interfaz oculta; el backend decide).
 */
export async function ContenidoDocumentacion({ filtros }: { filtros: FiltrosDocumentacion }) {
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
