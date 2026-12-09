import Link from "next/link";
import { Suspense } from "react";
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
    <section className="border-t border-border py-16 md:py-24">
      <div className="flex flex-col gap-8">
        <div className="flex max-w-2xl flex-col gap-3">
          <h2 className="text-balance text-3xl font-bold tracking-tight">
            Próximas capacitaciones
          </h2>
          <p className="text-lg text-muted-foreground">
            Cursos y eventos que publica el Colegio. Varias propuestas están abiertas a
            profesionales matriculados de otras provincias.
          </p>
        </div>
        <Suspense fallback={<EsqueletoProximas />}>
          <ListaProximasCapacitaciones />
        </Suspense>
        <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap">
          <Link
            href="/cursos"
            className="inline-flex min-h-12 items-center font-semibold text-primary underline underline-offset-4"
          >
            Ver todos los cursos
          </Link>
          <Link
            href="/eventos"
            className="inline-flex min-h-12 items-center font-semibold text-primary underline underline-offset-4"
          >
            Ver eventos
          </Link>
        </div>
      </div>
    </section>
  );
}
