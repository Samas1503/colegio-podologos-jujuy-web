import type { Metadata } from "next";
import { Suspense } from "react";
import { TIPOS_SITIO_PUBLICO } from "@/lib/contenidos/sitio-publico";
import { EsqueletoFormularioContenido } from "@/components/panel-contenidos/esqueleto-contenidos";
import { NuevoContenidoSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Nuevo contenido",
};

export default function Page(props: PageProps<"/panel/sitio-publico/nuevo">) {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Nuevo contenido</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Curso, evento, autoridad o legislación que se publica en el sitio.
        </p>
      </header>
      <Suspense fallback={<EsqueletoFormularioContenido />}>
        <NuevoContenidoSeccion
          tipos={TIPOS_SITIO_PUBLICO}
          rutaBase="/panel/sitio-publico"
          searchParams={props.searchParams}
        />
      </Suspense>
    </div>
  );
}
