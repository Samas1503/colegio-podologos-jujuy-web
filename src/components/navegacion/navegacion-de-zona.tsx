import { ListaDeEnlaces } from "@/components/navegacion/lista-de-enlaces";
import type { EnlaceNav } from "@/config/navegacion";

export function NavegacionDeZona({
  titulo,
  enlaces,
}: {
  titulo: string;
  enlaces: readonly EnlaceNav[];
}) {
  return (
    <aside className="w-full shrink-0 rounded-xl bg-sidebar px-3 py-4 text-sidebar-foreground md:w-72">
      <p className="px-3 pb-2 text-base font-bold text-oro">{titulo}</p>
      <ListaDeEnlaces enlaces={enlaces} etiqueta={titulo} />
    </aside>
  );
}
