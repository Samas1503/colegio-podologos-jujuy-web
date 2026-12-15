import type { Metadata } from "next";
import { Suspense } from "react";
import {
  EsqueletoListado,
  leerFiltros,
  ListadoCapacitaciones,
} from "@/components/capacitaciones/listado-capacitaciones";

export const metadata: Metadata = {
  title: "Cursos",
  description:
    "Cursos y capacitaciones del Colegio de Podólogos de la Provincia de Jujuy. Varias propuestas están abiertas a profesionales matriculados de otras provincias.",
  openGraph: {
    title: "Cursos y capacitaciones",
    description:
      "Capacitaciones del Colegio de Podólogos de Jujuy, varias abiertas a profesionales de otras provincias.",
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
        tipo: "curso",
        seccion: "cursos",
        textoError: "No pudimos cargar los cursos. Intente de nuevo en unos minutos.",
        textoVacio: "No hay cursos próximos publicados.",
      }}
      filtros={filtros}
    />
  );
}

export default function Page(props: PageProps<"/cursos">) {
  return (
    <div className="tarjeta-flotante flex flex-col gap-6 p-5 md:p-8">
      <header className="flex max-w-prose flex-col gap-3">
        <p className="text-sm font-bold tracking-[0.22em] text-acento-1-texto uppercase">
          Capacitación
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">Cursos</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          Capacitaciones del Colegio para el ejercicio profesional. Varias propuestas están abiertas
          a profesionales matriculados de otras provincias: cada curso lo indica con una insignia.
        </p>
      </header>
      <Suspense fallback={<EsqueletoListado />}>
        <Listado searchParams={props.searchParams} />
      </Suspense>
    </div>
  );
}
