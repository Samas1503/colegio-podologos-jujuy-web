import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormularioContenido } from "@/components/panel-contenidos/esqueleto-contenidos";
import { NuevoContenidoSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Nuevo curso o evento",
};

export default function Page(props: PageProps<"/panel/cursos/nuevo">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Nuevo curso o evento</h1>
      <Suspense fallback={<EsqueletoFormularioContenido />}>
        <NuevoContenidoSeccion
          tipos={["curso", "evento"]}
          rutaBase="/panel/cursos"
          searchParams={props.searchParams}
        />
      </Suspense>
    </div>
  );
}
