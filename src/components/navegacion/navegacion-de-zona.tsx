import { Suspense } from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { EnlaceDeZona } from "@/components/navegacion/enlace-de-zona";
import type { EnlaceNav } from "@/config/navegacion";

function Enlaces({ enlaces, activos }: { enlaces: readonly EnlaceNav[]; activos: boolean }) {
  const raiz = enlaces[0]?.href ?? "/";
  return (
    <ul className="flex flex-col gap-1">
      {enlaces.map((enlace) => (
        <li key={enlace.href}>
          {activos ? (
            <EnlaceDeZona href={enlace.href} etiqueta={enlace.etiqueta} raiz={raiz} />
          ) : (
            <Link
              href={enlace.href}
              className="flex min-h-12 items-center justify-between gap-2 rounded-lg border-l-4 border-transparent px-3 text-lg font-semibold text-inherit underline-offset-4 hover:bg-sidebar-accent hover:underline"
            >
              {enlace.etiqueta}
              <ChevronRight aria-hidden="true" className="size-5 shrink-0 opacity-80" />
            </Link>
          )}
        </li>
      ))}
    </ul>
  );
}

export function NavegacionDeZona({
  titulo,
  enlaces,
}: {
  titulo: string;
  enlaces: readonly EnlaceNav[];
}) {
  return (
    <aside className="w-full shrink-0 rounded-xl bg-sidebar px-3 py-4 text-sidebar-foreground print:hidden lg:sticky lg:top-6 lg:w-72 lg:self-start">
      <p className="px-3 pb-2 text-base font-bold text-oro">{titulo}</p>
      <nav aria-label={titulo}>
        {/* El ítem activo depende de la URL: se marca después del prerender. */}
        <Suspense fallback={<Enlaces enlaces={enlaces} activos={false} />}>
          <Enlaces enlaces={enlaces} activos />
        </Suspense>
      </nav>
    </aside>
  );
}
