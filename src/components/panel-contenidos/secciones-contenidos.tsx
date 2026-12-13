import Link from "next/link";
import { connection } from "next/server";
import { apiServidor } from "@/lib/api/servidor";
import type { Contenido, Pagina, TipoContenido } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import {
  hrefNuevoSitioPublico,
  hrefSitioPublico,
  RUTA_SITIO_PUBLICO,
} from "@/lib/contenidos/sitio-publico";
import { ETIQUETA_NUEVO_CONTENIDO, esTipoCapacitacion } from "@/lib/contenidos/validacion";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ListaContenidos } from "@/components/panel-contenidos/lista-contenidos";
import { ResumenCapacitaciones } from "@/components/panel-contenidos/resumen-capacitaciones";
import { FormularioContenido } from "@/components/panel-contenidos/formulario-contenido";
import { SeccionPortada } from "@/components/panel-contenidos/seccion-portada";
import { Button } from "@/components/ui/button";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

function primero(valor: string | string[] | undefined) {
  return Array.isArray(valor) ? valor[0] : valor;
}

/**
 * Listado del panel de contenidos (server component compartido por `/panel/sitio-publico`
 * y las rutas viejas `/panel/cursos` y `/panel/portal`, que hoy redirigen): permiso
 * `contenidos.gestionar`, filtro «Ver eliminados» solo con `contenidos.restaurar`,
 * alta por tipo y edición en `rutaBase/<id>`.
 *
 * Con `tipoActivo` (pestaña de `/panel/sitio-publico`) la lista muestra solo ese
 * tipo y todos los enlaces generados conservan la pestaña (`?tipo=`): volver a la
 * lista, «Ver eliminados», alta y estado vacío.
 */
export async function ListadoContenidosSeccion({
  tipos,
  rutaBase,
  textoVacio,
  textoError,
  searchParams,
  resumenCapacitaciones = false,
  tipoActivo,
}: {
  tipos: TipoContenido[];
  rutaBase: "/panel/cursos" | "/panel/portal" | typeof RUTA_SITIO_PUBLICO;
  textoVacio: string;
  textoError: string;
  searchParams: SearchParams;
  /** `/panel/cursos`: KPIs + calendario encima del listado, y un único CTA de alta. */
  resumenCapacitaciones?: boolean;
  /** Pestaña elegida en `/panel/sitio-publico`: filtra la lista y viaja en sus hrefs. */
  tipoActivo?: TipoContenido;
}) {
  const params = await searchParams;
  // Pestaña activa: el listado y sus enlaces cuelgan de ella (`?tipo=`).
  const tiposListado = tipoActivo && tipos.includes(tipoActivo) ? [tipoActivo] : tipos;
  const hrefLista = tipoActivo ? hrefSitioPublico(tipoActivo) : rutaBase;
  const acceso = await requerirPermiso("contenidos.gestionar", hrefLista);
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  const puedeRestaurar = tienePermiso(acceso.sesion, "contenidos.restaurar");
  const verEliminados = puedeRestaurar && primero(params.eliminados) === "1";

  let contenidos: Contenido[] = [];
  let error: unknown = null;
  try {
    const paginas: Pagina<Contenido>[] = await Promise.all(
      tiposListado.map((tipo) =>
        apiServidor().listContenidos({
          tipo,
          incluirEliminados: verEliminados || undefined,
          limite: 100,
        }),
      ),
    );
    contenidos = paginas
      .flatMap((pagina) => pagina.datos)
      .filter((contenido) => (verEliminados ? Boolean(contenido.eliminadoEn) : true))
      .sort((a, b) => b.actualizadoEn.localeCompare(a.actualizadoEn));
  } catch (e) {
    error = e;
  }

  if (error) {
    return <EstadoPorError error={error} textoError={textoError} volver={hrefLista} />;
  }

  // KPI «Eliminados»: solo con permiso de restaurar, que es quien puede verlos.
  // Si está en la vista «Ver eliminados» la lista misma ya es el total.
  let eliminados: number | null = null;
  if (resumenCapacitaciones && puedeRestaurar) {
    if (verEliminados) {
      eliminados = contenidos.length;
    } else {
      try {
        const paginasEliminados = await Promise.all(
          tiposListado.map((tipo) =>
            apiServidor().listContenidos({ tipo, incluirEliminados: true }),
          ),
        );
        eliminados = paginasEliminados
          .flatMap((pagina) => pagina.datos)
          .filter((contenido) => Boolean(contenido.eliminadoEn)).length;
      } catch {
        eliminados = null;
      }
    }
  }

  if (resumenCapacitaciones) await connection();

  return (
    <div className="flex flex-col gap-6">
      {resumenCapacitaciones ? (
        <ResumenCapacitaciones contenidos={contenidos} eliminados={eliminados} />
      ) : null}
      <div className="flex flex-wrap items-center gap-3">
        {tipoActivo ? (
          <Button asChild>
            <Link href={hrefNuevoSitioPublico(tipoActivo)}>
              {ETIQUETA_NUEVO_CONTENIDO[tipoActivo]}
            </Link>
          </Button>
        ) : resumenCapacitaciones ? (
          <Button asChild size="lg">
            <Link href={`${rutaBase}/nuevo`}>Nuevo curso o evento</Link>
          </Button>
        ) : (
          tipos.map((tipo) => (
            <Button key={tipo} asChild>
              <Link href={`${rutaBase}/nuevo?tipo=${tipo}`}>{ETIQUETA_NUEVO_CONTENIDO[tipo]}</Link>
            </Button>
          ))
        )}
        {puedeRestaurar ? (
          <Link
            href={
              verEliminados
                ? hrefLista
                : tipoActivo
                  ? hrefSitioPublico(tipoActivo, { eliminados: true })
                  : `${rutaBase}?eliminados=1`
            }
            className="rounded-sm px-2 py-3 font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
          >
            {verEliminados ? "Ver activos" : "Ver eliminados"}
          </Link>
        ) : null}
      </div>

      {/* La lista se renderiza siempre, aunque quede vacía: al restaurar el último
          eliminado el aviso de confirmación no se pierde con el desmontaje. */}
      <ListaContenidos
        contenidos={contenidos}
        rutaBase={rutaBase}
        puedeRestaurar={puedeRestaurar}
        vacio={
          verEliminados ? (
            <EstadoVacio
              titulo="Sin contenidos eliminados"
              descripcion="No hay contenidos eliminados para restaurar."
            />
          ) : (
            <EstadoVacio
              titulo="Sin contenidos"
              descripcion={textoVacio}
              accion={
                <Button asChild>
                  <Link
                    href={
                      tipoActivo
                        ? hrefNuevoSitioPublico(tipoActivo)
                        : `${rutaBase}/nuevo?tipo=${tipos[0]}`
                    }
                  >
                    {ETIQUETA_NUEVO_CONTENIDO[tiposListado[0]]}
                  </Link>
                </Button>
              }
            />
          )
        }
      />
    </div>
  );
}

/** Alta de contenido: valida el permiso y el `tipo` de la URL contra los de la sección. */
export async function NuevoContenidoSeccion({
  tipos,
  rutaBase,
  searchParams,
}: {
  tipos: TipoContenido[];
  rutaBase: "/panel/cursos" | "/panel/portal" | typeof RUTA_SITIO_PUBLICO;
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const acceso = await requerirPermiso("contenidos.gestionar", rutaBase);
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  const pedido = primero(params.tipo) as TipoContenido | undefined;
  const tipoInicial = pedido && tipos.includes(pedido) ? pedido : tipos[0];

  return (
    <FormularioContenido
      modo="nuevo"
      tiposPermitidos={tipos}
      tipoInicial={tipoInicial}
      rutaVolver={rutaBase === RUTA_SITIO_PUBLICO ? hrefSitioPublico(tipoInicial) : rutaBase}
    />
  );
}

/** Edición: trae el contenido y controla que sea de un tipo de la sección. */
export async function EdicionContenidoSeccion({
  contenidoId,
  tipos,
  rutaBase,
  textoError,
}: {
  contenidoId: string;
  tipos: TipoContenido[];
  rutaBase: "/panel/cursos" | "/panel/portal" | typeof RUTA_SITIO_PUBLICO;
  textoError: string;
}) {
  const acceso = await requerirPermiso("contenidos.gestionar", rutaBase);
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  let contenido: Contenido | null = null;
  let error: unknown = null;
  try {
    contenido = await apiServidor().getContenido(contenidoId);
  } catch (e) {
    error = e;
  }

  if (error) {
    return (
      <EstadoPorError
        error={error}
        textoError={textoError}
        textoNoEncontrado="El contenido no existe o fue eliminado."
        volver={rutaBase}
      />
    );
  }
  if (!contenido || !tipos.includes(contenido.tipo)) {
    return (
      <EstadoVacio
        titulo="No encontrado"
        descripcion="El contenido no existe en esta sección o fue eliminado."
      />
    );
  }

  // La portada se sube solo en edición (en el alta el contenido todavía no existe)
  // y solo para cursos y eventos: el backend no sirve portada de otros tipos.
  const mostrarPortada = esTipoCapacitacion(contenido.tipo);
  const puedeSubirArchivos = tienePermiso(acceso.sesion, "archivos.subir");

  return (
    <div className="flex flex-col gap-8">
      <FormularioContenido
        modo="edicion"
        contenido={contenido}
        tiposPermitidos={tipos}
        tipoInicial={contenido.tipo}
        rutaVolver={rutaBase === RUTA_SITIO_PUBLICO ? hrefSitioPublico(contenido.tipo) : rutaBase}
      />
      {mostrarPortada ? (
        <SeccionPortada contenido={contenido} puedeSubir={puedeSubirArchivos} />
      ) : null}
    </div>
  );
}
