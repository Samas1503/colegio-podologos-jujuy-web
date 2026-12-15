import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
import type { CredencialDetalle } from "@/lib/api/tipos";
import { requerirPermiso } from "@/lib/auth/sesion";
import { generarQrSvg } from "@/lib/credencial/qr";
import { fotoDeProfesional } from "@/lib/legajos/fotos";
import { tituloPrincipal } from "@/lib/legajos/perfil";
import { CredencialProfesional } from "@/components/credencial/pieza-credencial";
import { BotonImprimirCredencial } from "@/components/credencial/boton-imprimir";
import { EsqueletoCredencial } from "@/components/credencial/esqueleto-credencial";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { EstadoError } from "@/components/estados/estado-error";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import {
  Breadcrumb,
  BreadcrumbItem,
  BreadcrumbLink,
  BreadcrumbList,
  BreadcrumbPage,
  BreadcrumbSeparator,
} from "@/components/ui/breadcrumb";
import { AccionesCredencial } from "@/app/(panel)/panel/legajos/[profesionalId]/credencial/acciones-credencial";

export const metadata: Metadata = {
  title: "Credencial",
};

const TEXTO_ERROR_CARGA = "No pudimos cargar la credencial. Revise su conexión e intente de nuevo.";

export default function Page(props: PageProps<"/panel/legajos/[profesionalId]/credencial">) {
  return (
    <Suspense fallback={<EsqueletoCredencial />}>
      <ContenidoCredencial params={props.params} />
    </Suspense>
  );
}

async function ContenidoCredencial({ params }: { params: Promise<{ profesionalId: string }> }) {
  const { profesionalId } = await params;
  const acceso = await requerirPermiso(
    "credenciales.emitir",
    `/panel/legajos/${profesionalId}/credencial`,
  );
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  const api = apiServidor();
  // La ficha se pide en paralelo para tener el nombre aunque no haya credencial vigente.
  const [credencialResultado, profesionalResultado] = await Promise.all([
    api.getCredencial(profesionalId).then(
      (datos) => ({ datos, error: null as unknown }),
      (error: unknown) => ({ datos: null, error }),
    ),
    api.getProfesional(profesionalId).then(
      (datos) => ({ datos, error: null as unknown }),
      (error: unknown) => ({ datos: null, error }),
    ),
  ]);

  const nombre =
    credencialResultado.datos?.nombreCompleto ?? profesionalResultado.datos?.nombreCompleto ?? null;

  const rutaVuelta = `/panel/legajos/${profesionalId}/credencial`;

  if (credencialResultado.error) {
    const error = credencialResultado.error;
    if (esErrorApi(error) && error.estado === 404) {
      return (
        <MarcoCredencial profesionalId={profesionalId} titulo="Credencial">
          <EstadoVacio
            titulo="Todavía no hay credencial vigente para este legajo."
            descripcion="Puede emitirla desde acá. Al imprimirla, el QR permite verificar la matrícula."
          />
          {/* Misma key y mismo padre en todos los estados: el feedback aria-live sobrevive
              a la revalidación que sigue a emitir o revocar. */}
          <AccionesCredencial key="acciones" profesionalId={profesionalId} hayCredencial={false} />
        </MarcoCredencial>
      );
    }
    if (esErrorApi(error) && error.estado === 422) {
      // CONFIGURACION_INCOMPLETA: reintentar no sirve hasta que se configure la verificación.
      return (
        <MarcoCredencial profesionalId={profesionalId} titulo="Credencial">
          <EstadoError
            mensaje={mensajeDeError(error, TEXTO_ERROR_CARGA)}
            requestId={error.requestId}
            reintentar={false}
          />
        </MarcoCredencial>
      );
    }
    return (
      <MarcoCredencial profesionalId={profesionalId} titulo="Credencial">
        <EstadoPorError error={error} textoError={TEXTO_ERROR_CARGA} volver={rutaVuelta} />
      </MarcoCredencial>
    );
  }

  const credencial = credencialResultado.datos as CredencialDetalle;
  const [qrSvg, fotoUrl] = await Promise.all([
    generarQrSvg(credencial.urlVerificacion),
    fotoDeProfesional(profesionalId),
  ]);
  const titulo = tituloPrincipal(profesionalResultado.datos?.formacion);

  return (
    <MarcoCredencial
      profesionalId={profesionalId}
      titulo={nombre ? `Credencial de ${nombre}` : "Credencial"}
    >
      <CredencialProfesional
        credencial={credencial}
        qrSvg={qrSvg}
        fotoUrl={fotoUrl}
        titulo={titulo}
      />
      <div className="print:hidden">
        <BotonImprimirCredencial />
      </div>
      {/* Misma key y mismo padre que en el estado vacío: el estado del cliente se conserva. */}
      <AccionesCredencial key="acciones" profesionalId={profesionalId} hayCredencial />
    </MarcoCredencial>
  );
}

/** Marco común: encabezado ocultable al imprimir, para que la hoja salga solo con la pieza. */
function MarcoCredencial({
  profesionalId,
  titulo,
  children,
}: {
  profesionalId: string;
  titulo: string;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 print:hidden">
        <Breadcrumb>
          <BreadcrumbList>
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href="/panel/legajos">Legajos</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbLink asChild>
                <Link href={`/panel/legajos/${profesionalId}`}>Ficha del legajo</Link>
              </BreadcrumbLink>
            </BreadcrumbItem>
            <BreadcrumbSeparator />
            <BreadcrumbItem>
              <BreadcrumbPage>Credencial</BreadcrumbPage>
            </BreadcrumbItem>
          </BreadcrumbList>
        </Breadcrumb>
        <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl">{titulo}</h1>
      </div>
      {children}
    </div>
  );
}
