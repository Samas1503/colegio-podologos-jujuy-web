import { redirect } from "next/navigation";
import { claseDeError, esErrorApi, mensajeDeError } from "@/lib/api/errores";
import { EstadoError } from "@/components/estados/estado-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";

/**
 * Elige el estado de pantalla para un error de la API: 401 vuelve al ingreso,
 * 403 muestra sin permiso, 404 un vacío con `textoNoEncontrado` y el resto un error con Reintentar.
 */
export function EstadoPorError({
  error,
  textoError,
  textoNoEncontrado = "No encontramos lo que buscaba.",
  volver,
}: {
  error: unknown;
  textoError: string;
  textoNoEncontrado?: string;
  volver?: string;
}) {
  switch (claseDeError(error)) {
    case "sin-sesion":
      redirect(volver ? `/ingresar?volver=${encodeURIComponent(volver)}` : "/ingresar");
    case "sin-permiso":
      return <EstadoSinPermiso />;
    case "no-encontrado":
      return <EstadoVacio titulo="No encontrado" descripcion={textoNoEncontrado} />;
    default:
      return (
        <EstadoError
          mensaje={
            esErrorApi(error) && error.codigo ? mensajeDeError(error, textoError) : textoError
          }
          requestId={esErrorApi(error) ? error.requestId : null}
        />
      );
  }
}
