import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormularioContenido } from "@/components/panel-contenidos/esqueleto-contenidos";
import { EdicionContenidoSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Editar contenido del portal",
};

export default function Page(props: PageProps<"/panel/portal/[contenidoId]">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Editar contenido del portal</h1>
      <Suspense fallback={<EsqueletoFormularioContenido />}>
        <ContenidoEdicion params={props.params} />
      </Suspense>
    </div>
  );
}

async function ContenidoEdicion({
  params,
}: {
  params: PageProps<"/panel/portal/[contenidoId]">["params"];
}) {
  const { contenidoId } = await params;
  return (
    <EdicionContenidoSeccion
      contenidoId={contenidoId}
      tipos={["autoridad", "legislacion"]}
      rutaBase="/panel/portal"
      textoError="No pudimos cargar el contenido. Revise su conexión e intente de nuevo."
    />
  );
}
