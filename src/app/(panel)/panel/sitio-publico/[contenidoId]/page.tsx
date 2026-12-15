import type { Metadata } from "next";
import { Suspense } from "react";
import { TIPOS_SITIO_PUBLICO } from "@/lib/contenidos/sitio-publico";
import { EsqueletoFormularioContenido } from "@/components/panel-contenidos/esqueleto-contenidos";
import { EdicionContenidoSeccion } from "@/components/panel-contenidos/secciones-contenidos";

export const metadata: Metadata = {
  title: "Editar contenido",
};

export default function Page(props: PageProps<"/panel/sitio-publico/[contenidoId]">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Editar contenido</h1>
      <Suspense fallback={<EsqueletoFormularioContenido />}>
        <ContenidoEdicion params={props.params} />
      </Suspense>
    </div>
  );
}

async function ContenidoEdicion({
  params,
}: {
  params: PageProps<"/panel/sitio-publico/[contenidoId]">["params"];
}) {
  const { contenidoId } = await params;
  return (
    <EdicionContenidoSeccion
      contenidoId={contenidoId}
      tipos={TIPOS_SITIO_PUBLICO}
      rutaBase="/panel/sitio-publico"
      textoError="No pudimos cargar el contenido. Revise su conexión e intente de nuevo."
    />
  );
}
