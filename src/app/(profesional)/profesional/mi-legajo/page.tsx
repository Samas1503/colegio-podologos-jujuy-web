import type { Metadata } from "next";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi } from "@/lib/api/errores";
import { requerirPermiso } from "@/lib/auth/sesion";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { EsqueletoLegajoPropio } from "@/components/profesional/esqueleto-legajo-propio";
import { VistaLegajoPropio } from "@/components/profesional/vista-legajo-propio";
import { SubidorArchivos } from "@/components/archivos/subidor-archivos";

export const metadata: Metadata = {
  title: "Mi legajo",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold text-balance">Mi legajo</h1>
      <Suspense fallback={<EsqueletoLegajoPropio />}>
        <ContenidoMiLegajo />
      </Suspense>
    </div>
  );
}

async function ContenidoMiLegajo() {
  const acceso = await requerirPermiso("legajo_propio.leer", "/profesional/mi-legajo");
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  let legajo;
  try {
    legajo = await apiServidor().getMiLegajo();
  } catch (error) {
    if (esErrorApi(error) && error.codigo === "PROFESIONAL_NO_VINCULADO") {
      return (
        <EstadoVacio
          titulo="Cuenta no vinculada"
          descripcion="Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría."
        />
      );
    }
    return (
      <EstadoPorError
        error={error}
        textoError="No pudimos cargar su legajo. Revise su conexión e intente de nuevo."
        volver="/profesional/mi-legajo"
      />
    );
  }
  return (
    <>
      <VistaLegajoPropio legajo={legajo} />
      <section aria-labelledby="subir-documentacion" className="flex flex-col gap-3">
        <h2 id="subir-documentacion" className="text-2xl font-bold">
          Subir documentación
        </h2>
        <p className="text-lg text-muted-foreground">
          Puede adjuntar una imagen o documento de su legajo. Queda registrado con su ficha.
        </p>
        <SubidorArchivos
          contextoInicial="documentos/legajo"
          entidadTipo="profesional"
          entidadId={legajo.id}
          contextoFijo
        />
      </section>
    </>
  );
}
