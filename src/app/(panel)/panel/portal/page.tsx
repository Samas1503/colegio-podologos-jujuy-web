import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoListaContenidos } from "@/components/panel-contenidos/esqueleto-contenidos";
import { ListadoContenidosSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Contenido institucional del portal",
};

export default function Page(props: PageProps<"/panel/portal">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Autoridades y legislación</h1>
      <Suspense fallback={<EsqueletoListaContenidos />}>
        <ListadoContenidosSeccion
          tipos={["autoridad", "legislacion"]}
          rutaBase="/panel/portal"
          textoVacio="Todavía no hay contenido institucional cargado. Cree la primera autoridad o norma."
          textoError="No pudimos cargar el contenido institucional. Revise su conexión e intente de nuevo."
          searchParams={props.searchParams}
        />
      </Suspense>
    </div>
  );
}
