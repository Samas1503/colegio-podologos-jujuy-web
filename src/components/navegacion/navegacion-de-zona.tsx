import { EnlaceDeZona } from "@/components/navegacion/enlace-de-zona";
import type { EnlaceNav } from "@/config/navegacion";

export function NavegacionDeZona({
  titulo,
  enlaces,
}: {
  titulo: string;
  enlaces: readonly EnlaceNav[];
}) {
  const raiz = enlaces[0]?.href ?? "/";
  return (
    <aside className="w-full shrink-0 rounded-xl bg-sidebar px-3 py-4 text-sidebar-foreground lg:sticky lg:top-6 lg:w-72 lg:self-start">
      <p className="px-3 pb-2 text-base font-bold text-oro">{titulo}</p>
      <nav aria-label={titulo}>
        <ul className="flex flex-col gap-1">
          {enlaces.map((enlace) => (
            <li key={enlace.href}>
              <EnlaceDeZona href={enlace.href} etiqueta={enlace.etiqueta} raiz={raiz} />
            </li>
          ))}
        </ul>
      </nav>
    </aside>
  );
}
