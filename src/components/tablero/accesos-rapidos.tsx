import Link from "next/link";
import { ArrowRight } from "lucide-react";
import type { EnlaceNav } from "@/config/navegacion";

/**
 * Accesos rápidos del inicio del panel: las secciones que la sesión puede usar,
 * ya filtradas por permiso. No depende de datos: renderiza sin esperar a la API.
 */
export function AccesosRapidos({ enlaces }: { enlaces: readonly EnlaceNav[] }) {
  return (
    <section aria-labelledby="accesos-rapidos" className="flex flex-col gap-4">
      <h2 id="accesos-rapidos" className="text-xl font-bold">
        Accesos rápidos
      </h2>
      <nav aria-label="Accesos rápidos">
        <ul className="grid gap-4 sm:grid-cols-2">
          {enlaces.map((enlace) => (
            <li key={enlace.href}>
              <Link
                href={enlace.href}
                className="flex min-h-12 flex-col gap-2 rounded-xl border bg-card px-5 py-4 transition-colors outline-none hover:border-primary focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="flex items-center justify-between gap-2 text-lg font-bold text-primary">
                  {enlace.etiqueta}
                  <ArrowRight aria-hidden="true" className="size-5 shrink-0" />
                </span>
                <span className="text-base text-muted-foreground">{enlace.descripcion}</span>
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </section>
  );
}
