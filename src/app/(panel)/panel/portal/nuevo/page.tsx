import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormularioContenido } from "@/components/panel-contenidos/esqueleto-contenidos";
import { NuevoContenidoSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Nuevo contenido del portal",
};

export default function Page(props: PageProps<"/panel/portal/nuevo">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Nuevo contenido del portal</h1>
      <Suspense fallback={<EsqueletoFormularioContenido />}>
        <NuevoContenidoSeccion
          tipos={["autoridad", "legislacion"]}
          rutaBase="/panel/portal"
          searchParams={props.searchParams}
        />
      </Suspense>
    </div>
  );
}
