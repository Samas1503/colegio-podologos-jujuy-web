import type { Metadata } from "next";
import { Suspense } from "react";
import { EsqueletoFormularioContenido } from "@/components/panel-contenidos/esqueleto-contenidos";
import { EdicionContenidoSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Editar curso o evento",
};

export default function Page(props: PageProps<"/panel/cursos/[contenidoId]">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Editar curso o evento</h1>
      <Suspense fallback={<EsqueletoFormularioContenido />}>
        <ContenidoEdicion params={props.params} />
      </Suspense>
    </div>
  );
}

async function ContenidoEdicion({
  params,
}: {
  params: PageProps<"/panel/cursos/[contenidoId]">["params"];
}) {
  const { contenidoId } = await params;
  return (
    <EdicionContenidoSeccion
      contenidoId={contenidoId}
      tipos={["curso", "evento"]}
      rutaBase="/panel/cursos"
      textoError="No pudimos cargar el contenido. Revise su conexión e intente de nuevo."
    />
  );
}
