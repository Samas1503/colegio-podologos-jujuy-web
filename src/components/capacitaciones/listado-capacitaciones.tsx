import Link from "next/link";
import { contenidosPublicos } from "@/lib/api/publico-servidor";
import type { TipoContenido } from "@/lib/api/tipos";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { FiltrosCapacitaciones, type FiltrosCapacitacion } from "./filtros-capacitaciones";
import { TarjetaCapacitacion } from "./tarjeta-capacitacion";

export type ConfigSeccion = {
  tipo: TipoContenido;
  seccion: "cursos" | "eventos";
  textoError: string;
  textoVacio: string;
};

/** Lee los filtros de la URL (searchParams ya await-eados por la página). */
export function leerFiltros(searchParams: Record<string, string | string[] | undefined>) {
  const valor = (clave: string) => {
    const crudo = searchParams[clave];
    return Array.isArray(crudo) ? crudo[0] : crudo;
  };
  return {
    abiertoOtrasProvincias: valor("abiertoOtrasProvincias") === "true",
    incluirTerminados: valor("vigentes") === "false",
  } satisfies FiltrosCapacitacion;
}

/** Skeleton con la forma de los filtros y las tarjetas del listado. */
export function EsqueletoListado() {
  return (
    <ZonaCargando etiqueta="Cargando capacitaciones…">
      <Skeleton className="h-28 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
      <Skeleton className="h-40 w-full rounded-xl" />
    </ZonaCargando>
  );
}

/**
 * Listado público de cursos o eventos: pide `contenidosPublicos` en el servidor
 * (caché corta compartida), con filtros en la URL. Sin inscripción ni precios: no es alcance.
 */
export async function ListadoCapacitaciones({
  config,
  filtros,
}: {
  config: ConfigSeccion;
  filtros: FiltrosCapacitacion;
}) {
  let datos;
  try {
    datos = await contenidosPublicos({
      tipo: config.tipo,
      abiertoOtrasProvincias: filtros.abiertoOtrasProvincias || undefined,
      vigentes: filtros.incluirTerminados ? false : undefined,
      limite: 50,
    });
  } catch (error) {
    return <EstadoPorError error={error} textoError={config.textoError} />;
  }

  return (
    <div className="flex flex-col gap-6">
      <FiltrosCapacitaciones accion={`/${config.seccion}`} filtros={filtros} />
      {datos.datos.length === 0 ? (
        <EstadoVacio
          titulo={config.textoVacio}
          descripcion={
            filtros.incluirTerminados
              ? "Cuando el Colegio publique una nueva capacitación va a aparecer acá."
              : "Puede probar marcando «Incluir terminados» para ver las capacitaciones que ya pasaron."
          }
          accion={
            <Link href="/" className="font-semibold text-primary underline underline-offset-4">
              Volver al inicio
            </Link>
          }
        />
      ) : (
        <ul className="flex flex-col gap-4" aria-live="polite">
          {datos.datos.map((contenido) => (
            <TarjetaCapacitacion
              key={contenido.id}
              contenido={contenido}
              seccion={config.seccion}
            />
          ))}
        </ul>
      )}
    </div>
  );
}
