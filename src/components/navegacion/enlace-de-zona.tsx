"use client";

import NextLink from "next/link";
import { Link, Tooltip } from "@heroui/react";
import type { EnlaceNav } from "@/config/navegacion";
import { cn } from "@/lib/utils";
import { useBarraLateral } from "@/components/navegacion/barra-lateral";
import { ICONO_NAV_POR_DEFECTO, ICONOS_NAV } from "@/components/navegacion/iconos-navegacion";

/**
 * Ítem del riel lateral: ícono de línea + etiqueta. El activo es una pastilla clara con
 * marcador dorado a la izquierda y `aria-current="page"`. Contraído queda solo el ícono
 * (la etiqueta sigue como nombre accesible) y aparece un tooltip a la derecha.
 */
export function EnlaceDeZona({ enlace, activo }: { enlace: EnlaceNav; activo: boolean }) {
  const { contraida, alNavegar } = useBarraLateral();
  const Icono = enlace.icono ? ICONOS_NAV[enlace.icono] : ICONO_NAV_POR_DEFECTO;

  const claseEnlace = cn(
    "group/enlace relative flex min-h-12 w-full items-center gap-3 rounded-full px-3 text-lg font-semibold no-underline transition-colors duration-200 hover:no-underline",
    "group-data-[contraida=true]/barra:mx-auto group-data-[contraida=true]/barra:size-12 group-data-[contraida=true]/barra:justify-center group-data-[contraida=true]/barra:px-0",
    activo
      ? "bg-white/12 text-white before:absolute before:inset-y-3 before:left-1.5 before:w-1 before:rounded-full before:bg-oro"
      : "text-white/80 hover:bg-white/8 hover:text-white",
  );

  const contenido = (
    <>
      <Icono
        aria-hidden="true"
        strokeWidth={1.75}
        className={cn(
          "size-6 shrink-0 transition-transform duration-200 group-hover/enlace:scale-110",
          activo ? "text-oro" : "text-white/70 group-hover/enlace:text-white",
        )}
      />
      <span className="truncate group-data-[contraida=true]/barra:sr-only">{enlace.etiqueta}</span>
      {enlace.archivo ? <span className="sr-only"> (se abre en otra pestaña)</span> : null}
    </>
  );

  return (
    <Tooltip delay={150} closeDelay={0} isDisabled={!contraida}>
      {enlace.archivo ? (
        <Link
          href={enlace.href}
          target="_blank"
          rel="noopener noreferrer"
          onPress={alNavegar}
          className={claseEnlace}
        >
          {contenido}
        </Link>
      ) : (
        <Link
          href={enlace.href}
          onPress={alNavegar}
          className={claseEnlace}
          render={({ ref, ...domProps }) => (
            <NextLink
              {...domProps}
              ref={ref as React.Ref<HTMLAnchorElement>}
              href={enlace.href}
              aria-current={activo ? "page" : undefined}
            />
          )}
        >
          {contenido}
        </Link>
      )}
      <Tooltip.Content placement="right" offset={14} showArrow className="text-base font-semibold">
        <Tooltip.Arrow />
        {enlace.etiqueta}
      </Tooltip.Content>
    </Tooltip>
  );
}
