"use client";

import { Tabs } from "@heroui/react";
import Link from "next/link";
import type { ComponentProps } from "react";

export type PestanaEstado = {
  id: string;
  etiqueta: string;
  href: string;
};

type PropiedadesEnlace = ComponentProps<typeof Link>;

/**
 * Filtro de estado como pestañas-enlace: cada pestaña es un `Link` a la URL con sus
 * filtros (prop `render` de HeroUI/RAC sobre `Tabs.Tab`, como en el ejemplo «Render
 * Function» de la doc). Es cliente porque `render` no cruza la frontera servidor→cliente.
 */
export function PestanasEstado({
  seleccionada,
  pestanas,
}: {
  seleccionada: string;
  pestanas: PestanaEstado[];
}) {
  return (
    <Tabs selectedKey={seleccionada} className="w-full min-w-0 md:w-auto">
      <Tabs.ListContainer>
        {/* Bajo `md` no entran las 4 pestañas en una línea: `w-full`+`flex-wrap` las
            apila de a dos y el ScrollShadow nunca desborda — los chevrones de
            HeroUI (16×16, quedan `hidden` sin overflow) no aparecen a ningún ancho. */}
        <Tabs.List
          aria-label="Estado de habilitación"
          className="w-full min-w-0 flex-wrap md:w-max md:min-w-full md:flex-nowrap"
        >
          {pestanas.map((pestana) => (
            <Tabs.Tab
              key={pestana.id}
              id={pestana.id}
              href={pestana.href}
              /* `text-muted` de HeroUI apunta a nuestra superficie clara `--muted`: sin el
                 override la etiqueta queda invisible. `:not([data-selected])` sube la
                 especificidad sin `!important` y deja intacto el color del tab elegido. */
              className="min-h-12 w-1/2 px-5 text-lg whitespace-nowrap md:w-full [&:not([data-selected])]:text-muted-foreground"
              render={(props) => <Link {...(props as PropiedadesEnlace)} />}
            >
              {pestana.etiqueta}
              <Tabs.Indicator />
            </Tabs.Tab>
          ))}
        </Tabs.List>
      </Tabs.ListContainer>
    </Tabs>
  );
}
