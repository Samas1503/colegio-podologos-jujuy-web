import type { Metadata } from "next";
import { connection } from "next/server";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi } from "@/lib/api/errores";
import type { Archivo } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { tienePermiso } from "@/lib/auth/permisos";
import { actividadDeLegajo } from "@/lib/legajos/actividad";
import { fotoEnArchivos } from "@/lib/legajos/fotos";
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
      <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">Mi legajo</h1>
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

  // Los archivos propios alimentan la foto (si la adenda no trajo una) y la
  // actividad reciente; un error de esa sección se trata como «sin actividad».
  let archivos: Archivo[] = [];
  try {
    const { datos } = await apiServidor().listArchivos({ entidadId: legajo.id, limite: 20 });
    archivos = datos;
  } catch {
    archivos = [];
  }
  const actividad = actividadDeLegajo({ archivos });

  // Fechas relativas de la actividad: `connection()` fija el instante al request.
  await connection();
  const ahora = new Date();

  return (
    <VistaLegajoPropio
      legajo={legajo}
      fotoUrl={legajo.fotoUrl ?? fotoEnArchivos(archivos)}
      actividad={actividad}
      ahora={ahora}
      puedeSubirFoto={tienePermiso(acceso.sesion, "archivos.subir")}
      subidorDocumentacion={
        <SubidorArchivos
          contextoInicial="documentos/legajo"
          entidadTipo="profesional"
          entidadId={legajo.id}
          contextoFijo
        />
      }
    />
  );
}
