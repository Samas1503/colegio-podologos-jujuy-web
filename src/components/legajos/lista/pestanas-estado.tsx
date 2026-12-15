import Link from "next/link";

export type PestanaEstado = {
  id: string;
  etiqueta: string;
  href: string;
};

/**
 * Filtro por URL como control segmentado de enlaces: cada opción es un `Link`
 * a la URL con sus filtros, así funciona sin JavaScript y se renderiza en el
 * servidor. Bajo `md` no entran las 4 opciones en una línea: `flex-wrap` con
 * `w-1/2` las apila de a dos. `etiqueta` nombra el nav (por defecto, el filtro
 * de estado de la lista de legajos; también la usan las pestañas de otras vistas).
 */
export function PestanasEstado({
  seleccionada,
  pestanas,
  etiqueta = "Estado de habilitación",
}: {
  seleccionada: string;
  pestanas: PestanaEstado[];
  /** `aria-label` del nav: qué alternan las pestañas. */
  etiqueta?: string;
}) {
  return (
    <nav aria-label={etiqueta} className="w-full min-w-0 md:w-auto">
      <ul className="flex w-full min-w-0 flex-wrap rounded-full bg-muted p-1 md:w-max md:flex-nowrap">
        {pestanas.map((pestana) => {
          const activa = pestana.id === seleccionada;
          return (
            <li key={pestana.id} className="flex w-1/2 md:w-auto">
              <Link
                href={pestana.href}
                aria-current={activa ? "page" : undefined}
                className={`flex min-h-12 w-full items-center justify-center rounded-full px-5 text-lg whitespace-nowrap ${
                  activa
                    ? "bg-background font-bold text-foreground shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                {pestana.etiqueta}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
