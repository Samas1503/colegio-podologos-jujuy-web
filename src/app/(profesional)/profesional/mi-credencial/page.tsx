import type { Metadata } from "next";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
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
import { AvisoCredencialPrueba } from "@/components/credencial/aviso-credencial-prueba";

export const metadata: Metadata = {
  title: "Mi credencial",
};

const TEXTO_ERROR_CARGA = "No pudimos cargar su credencial. Revise su conexión e intente de nuevo.";

export default function Page() {
  return (
    <Suspense fallback={<EsqueletoCredencial etiqueta="Cargando su credencial…" />}>
      <ContenidoMiCredencial />
    </Suspense>
  );
}

async function ContenidoMiCredencial() {
  const acceso = await requerirPermiso("credencial_propia.leer", "/profesional/mi-credencial");
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  let credencial;
  try {
    credencial = await apiServidor().getMiCredencial();
  } catch (error) {
    if (esErrorApi(error) && error.estado === 404) {
      return (
        <MarcoMiCredencial>
          <EstadoVacio
            titulo="Todavía no tiene credencial vigente."
            descripcion="Si corresponde, pídala a presidencia o secretaría."
          />
        </MarcoMiCredencial>
      );
    }
    if (esErrorApi(error) && error.estado === 403 && error.codigo === "PROFESIONAL_NO_VINCULADO") {
      return (
        <MarcoMiCredencial>
          <EstadoVacio
            titulo="Su cuenta todavía no está vinculada a un legajo."
            descripcion="Avísele a secretaría."
          />
        </MarcoMiCredencial>
      );
    }
    if (esErrorApi(error) && error.estado === 422) {
      // CONFIGURACION_INCOMPLETA: reintentar no sirve hasta que se configure la verificación.
      return (
        <MarcoMiCredencial>
          <EstadoError
            mensaje={mensajeDeError(error, TEXTO_ERROR_CARGA)}
            requestId={error.requestId}
            reintentar={false}
          />
        </MarcoMiCredencial>
      );
    }
    return (
      <MarcoMiCredencial>
        <EstadoPorError
          error={error}
          textoError={TEXTO_ERROR_CARGA}
          volver="/profesional/mi-credencial"
        />
      </MarcoMiCredencial>
    );
  }

  // El legajo propio aporta la formación (título de la credencial) y el id para la foto.
  const legajo = await apiServidor()
    .getMiLegajo()
    .catch(() => null);
  const [qrSvg, fotoUrl] = await Promise.all([
    generarQrSvg(credencial.urlVerificacion),
    legajo ? fotoDeProfesional(legajo.id) : Promise.resolve(null),
  ]);
  const titulo = tituloPrincipal(legajo?.formacion);

  return (
    <MarcoMiCredencial>
      <CredencialProfesional
        credencial={credencial}
        qrSvg={qrSvg}
        fotoUrl={fotoUrl}
        titulo={titulo}
      />
      <div className="print:hidden">
        <BotonImprimirCredencial />
      </div>
      <p className="max-w-prose text-lg text-muted-foreground print:hidden">
        Quien escanee el QR verá su nombre, su matrícula, si está habilitado y el Colegio.
      </p>
    </MarcoMiCredencial>
  );
}

/** Marco común: el encabezado se oculta al imprimir, para que la hoja salga solo con la pieza. */
function MarcoMiCredencial({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight text-balance md:text-3xl print:hidden">
        Mi credencial
      </h1>
      <AvisoCredencialPrueba />
      {children}
    </div>
  );
}
