"use client";

import { useId } from "react";
import { usePathname } from "next/navigation";
import type { EnlaceNav } from "@/config/navegacion";
import { EnlaceDeZona } from "@/components/navegacion/enlace-de-zona";

export type SeccionMenu = {
  titulo: string;
  enlaces: readonly EnlaceNav[];
};

/**
 * Menú con el ítem activo resuelto desde la ruta actual. `usePathname` solo vive acá:
 * con `cacheComponents` un hook de ruta en el layout debe quedar dentro de un Suspense
 * (el fallback usa `MenuBarra` con `ruta={null}` y nunca marca activo).
 */
export function MenuBarraActivo(props: { titulo: string; secciones: readonly SeccionMenu[] }) {
  const ruta = usePathname();
  return <MenuBarra {...props} ruta={ruta} />;
}

/** Lista seccionada del riel: etiqueta en mayúsculas (oculta al contraer) e ítems de 48px. */
export function MenuBarra({
  titulo,
  secciones,
  ruta,
}: {
  titulo: string;
  secciones: readonly SeccionMenu[];
  ruta: string | null;
}) {
  const idBase = useId();
  const raiz = secciones[0]?.enlaces[0]?.href;
  let indiceGlobal = 0;

  const esActivo = (enlace: EnlaceNav) => {
    if (ruta === null || enlace.archivo) return false;
    if (enlace.href === raiz || enlace.href === "/") return ruta === enlace.href;
    return ruta === enlace.href || ruta.startsWith(`${enlace.href}/`);
  };

  return (
    <nav aria-label={titulo} className="flex flex-col gap-6">
      {secciones.map((seccion) => {
        const idEtiqueta = `${idBase}-${seccion.titulo}`;
        return (
          <div key={seccion.titulo}>
            <p
              id={idEtiqueta}
              className="mb-2 px-3 text-sm font-bold uppercase tracking-[0.14em] text-white/65 group-data-[contraida=true]/barra:sr-only"
            >
              {seccion.titulo}
            </p>
            <span
              aria-hidden="true"
              className="mx-auto mb-3 hidden h-px w-8 bg-white/20 group-data-[contraida=true]/barra:block"
            />
            <ul aria-labelledby={idEtiqueta} className="flex flex-col gap-1">
              {seccion.enlaces.map((enlace) => {
                const indice = indiceGlobal++;
                return (
                  <li
                    key={enlace.href}
                    className="animacion-entrada-lateral"
                    style={{ animationDelay: `${indice * 35}ms` }}
                  >
                    <EnlaceDeZona enlace={enlace} activo={esActivo(enlace)} />
                  </li>
                );
              })}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}
