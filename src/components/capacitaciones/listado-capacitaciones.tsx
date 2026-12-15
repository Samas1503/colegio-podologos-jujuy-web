import Link from "next/link";
import { connection } from "next/server";
import { contenidosPublicos } from "@/lib/api/publico-servidor";
import { ahoraMs } from "@/lib/formato";
import type { TipoContenido } from "@/lib/api/tipos";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { FiltrosCapacitaciones, type FiltrosCapacitacion } from "./filtros-capacitaciones";
import { CarteleraCapacitaciones } from "./cartelera-capacitaciones";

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

/** Skeleton con la forma de la cartelera: filtros, destacada y tarjetas con portada. */
export function EsqueletoListado() {
  return (
    <ZonaCargando etiqueta="Cargando capacitaciones…">
      <Skeleton className="h-14 w-full rounded-2xl" />
      <Skeleton className="h-52 w-full rounded-2xl" />
      <div className="grid gap-5 sm:grid-cols-2">
        <Skeleton className="h-64 w-full rounded-2xl" />
        <Skeleton className="h-64 w-full rounded-2xl" />
      </div>
    </ZonaCargando>
  );
}

/**
 * Listado público de cursos o eventos: pide `contenidosPublicos` en el servidor
 * (caché corta compartida) con los filtros de la URL y los entrega a la cartelera.
 * El instante actual se fija con `connection()` y viaja como `ahora`: la cartelera
 * clasifica estados igual en servidor y navegador (sin desajuste de hidratación).
 * Sin inscripción ni precios: no es alcance.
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

  if (datos.datos.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <FiltrosCapacitaciones accion={`/${config.seccion}`} filtros={filtros} />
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
      </div>
    );
  }

  await connection();
  const ahora = ahoraMs();

  return (
    <div className="flex flex-col gap-6">
      <FiltrosCapacitaciones accion={`/${config.seccion}`} filtros={filtros} />
      <CarteleraCapacitaciones contenidos={datos.datos} ahora={ahora} seccion={config.seccion} />
    </div>
  );
}
