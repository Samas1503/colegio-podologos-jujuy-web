import Link from "next/link";
import { Suspense } from "react";
import { ArrowRight } from "lucide-react";
import { EncabezadoSeccion } from "@/components/portada/encabezado-seccion";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { ListaProximasCapacitaciones } from "./lista-proximas";

/** Skeleton con la forma de las tarjetas de capacitación destacadas. */
function EsqueletoProximas() {
  return (
    <ZonaCargando etiqueta="Cargando las próximas capacitaciones…">
      <div className="grid gap-4 md:grid-cols-3">
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
        <Skeleton className="h-40 w-full rounded-xl" />
      </div>
    </ZonaCargando>
  );
}

/**
 * Sección «Próximas capacitaciones» de la portada. El listado va dentro de Suspense
 * para que el resto de la portada quede estático (cacheComponents).
 */
export function ProximasCapacitaciones() {
  return (
    <section className="py-16 md:py-24">
      <div className="flex flex-col gap-10">
        <EncabezadoSeccion
          rotulo="Agenda"
          titulo="Próximas capacitaciones"
          descripcion="Cursos y eventos que publica el Colegio. Varias propuestas están abiertas a profesionales matriculados de otras provincias."
          acento={1}
        />
        <Suspense fallback={<EsqueletoProximas />}>
          <ListaProximasCapacitaciones />
        </Suspense>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:gap-6">
          <Link
            href="/cursos"
            className="group inline-flex min-h-12 items-center gap-2 font-semibold text-primary underline underline-offset-4"
          >
            Ver todos los cursos
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
          <Link
            href="/eventos"
            className="group inline-flex min-h-12 items-center gap-2 font-semibold text-primary underline underline-offset-4"
          >
            Ver eventos
            <ArrowRight
              aria-hidden="true"
              className="size-4 transition-transform group-hover:translate-x-1"
            />
          </Link>
        </div>
      </div>
    </section>
  );
}
