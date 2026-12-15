import type { Metadata } from "next";
import { Suspense } from "react";
import {
  EsqueletoListado,
  leerFiltros,
  ListadoCapacitaciones,
} from "@/components/capacitaciones/listado-capacitaciones";

export const metadata: Metadata = {
  title: "Eventos",
  description:
    "Jornadas y eventos del Colegio de Podólogos de la Provincia de Jujuy. Algunas actividades están abiertas a profesionales matriculados de otras provincias.",
  openGraph: {
    title: "Eventos",
    description:
      "Jornadas y eventos del Colegio de Podólogos de Jujuy, algunos abiertos a profesionales de otras provincias.",
  },
};

async function Listado({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const filtros = leerFiltros(await searchParams);
  return (
    <ListadoCapacitaciones
      config={{
        tipo: "evento",
        seccion: "eventos",
        textoError: "No pudimos cargar los eventos. Intente de nuevo en unos minutos.",
        textoVacio: "No hay eventos próximos publicados.",
      }}
      filtros={filtros}
    />
  );
}

export default function Page(props: PageProps<"/eventos">) {
  return (
    <div className="tarjeta-flotante flex flex-col gap-6 p-5 md:p-8">
      <header className="flex max-w-prose flex-col gap-3">
        <p className="text-sm font-bold tracking-[0.22em] text-acento-2-texto uppercase">Agenda</p>
        <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">Eventos</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          Jornadas y actividades del Colegio. Algunas están abiertas a profesionales matriculados de
          otras provincias: cada evento lo indica con una insignia.
        </p>
      </header>
      <Suspense fallback={<EsqueletoListado />}>
        <Listado searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
