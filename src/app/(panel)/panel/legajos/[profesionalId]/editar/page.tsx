import type { Metadata } from "next";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { requerirPermiso } from "@/lib/auth/sesion";
import { valoresInicialesDeLegajo } from "@/lib/legajos/validacion-alta";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { FormularioLegajo } from "@/components/legajos/formulario/formulario-legajo";
import { EsqueletoFormularioLegajo } from "@/components/legajos/formulario/esqueleto-formulario-legajo";

export const metadata: Metadata = {
  title: "Editar legajo",
};

export default function Page(props: PageProps<"/panel/legajos/[profesionalId]/editar">) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Editar legajo</h1>
      <Suspense fallback={<EsqueletoFormularioLegajo />}>
        <SeccionEditarLegajo params={props.params} />
      </Suspense>
    </div>
  );
}

async function SeccionEditarLegajo({
  params,
}: {
  params: PageProps<"/panel/legajos/[profesionalId]/editar">["params"];
}) {
  const { profesionalId } = await params;
  const acceso = await requerirPermiso(
    "profesionales.editar",
    `/panel/legajos/${profesionalId}/editar`,
  );
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  let detalle;
  try {
    detalle = await apiServidor().getProfesional(profesionalId);
  } catch (error) {
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar el legajo para editarlo. Revise su conexión e intente de nuevo."
        textoNoEncontrado="No encontramos ese legajo. Puede haber sido dado de baja o el enlace es incorrecto."
        volver={`/panel/legajos/${profesionalId}`}
      />
    );
  }

  return (
    <FormularioLegajo
      modo="edicion"
      profesionalId={profesionalId}
      inicialesEdicion={{
        valores: valoresInicialesDeLegajo(detalle),
        datos: (detalle.datos ?? {}) as Record<string, unknown>,
      }}
    />
  );
}
