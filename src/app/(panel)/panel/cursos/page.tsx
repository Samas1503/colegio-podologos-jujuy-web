import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoListaContenidos } from "@/components/panel-contenidos/esqueleto-contenidos";
import { ListadoContenidosSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Cursos y eventos",
};

export default function Page(props: PageProps<"/panel/cursos">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Cursos y eventos</h1>
      <Suspense fallback={<EsqueletoListaContenidos />}>
        <ListadoContenidosSeccion
          tipos={["curso", "evento"]}
          rutaBase="/panel/cursos"
          textoVacio="Todavía no hay cursos ni eventos cargados."
          textoError="No pudimos cargar los cursos y eventos del panel. Revise su conexión e intente de nuevo."
          resumenCapacitaciones
          searchParams={props.searchParams}
        />
      </Suspense>
    </div>
  );
}
