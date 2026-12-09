"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert } from "lucide-react";
import { apiPublicaNavegador } from "@/lib/api/publico";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";
import type { Verificacion } from "@/lib/api/tipos";
import { tokenConFormatoValido } from "@/lib/verificacion/token";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BotonReintentar } from "@/components/estados/boton-reintentar";
import { EsqueletoVerificacion } from "@/components/verificacion/esqueleto-verificacion";
import { PiezaVerificacion } from "@/components/verificacion/pieza-verificacion";

const MENSAJE_NO_VALIDA =
  "Esta credencial no es válida. Puede haber sido reemplazada o revocada, o el código no corresponde a una credencial del Colegio.";
const MENSAJE_ERROR_RED =
  "No pudimos verificar la credencial. Espere un momento e intente de nuevo; no vuelva a escanear varias veces seguidas.";

type Estado =
  | { tipo: "cargando" }
  | { tipo: "resultado"; datos: Verificacion; consultadoEn: Date }
  | { tipo: "no-valida" }
  | { tipo: "limite"; mensaje: string }
  | { tipo: "error" };

/**
 * Resultado de la verificación pública del QR. Consulta la API directo desde el
 * navegador (P-42), sin token ni cookies. Un código mal formado se informa como
 * «no válida» sin llamar a la API. El 404 es uniforme: no distingue desconocido,
 * revocado ni reemplazado.
 */
export function ResultadoVerificacion({ token }: { token: string }) {
  const formatoValido = tokenConFormatoValido(token);
  const [estado, setEstado] = useState<Estado>(
    formatoValido ? { tipo: "cargando" } : { tipo: "no-valida" },
  );
  // La consulta vuela una sola vez por montaje; la bandera descarta respuestas
  // tardías del doble efecto de StrictMode o de un reintento posterior.
  const consultaVigente = useRef(0);

  // Dispara la consulta sin tocar estado de forma sincrónica: las respuestas
  // llegan siempre en callbacks, así el efecto de montaje no encadena renders.
  const pedir = useCallback(() => {
    consultaVigente.current += 1;
    const numero = consultaVigente.current;
    apiPublicaNavegador()
      .verifyCredencial(token)
      .then((datos) => {
        if (consultaVigente.current !== numero) return;
        setEstado({ tipo: "resultado", datos, consultadoEn: new Date() });
      })
      .catch((error: unknown) => {
        if (consultaVigente.current !== numero) return;
        if (esErrorApi(error) && error.estado === 404) {
          setEstado({ tipo: "no-valida" });
        } else if (esErrorApi(error) && error.estado === 429) {
          setEstado({ tipo: "limite", mensaje: mensajeDeError(error, MENSAJE_ERROR_RED) });
        } else {
          setEstado({ tipo: "error" });
        }
      });
  }, [token]);

  // «Reintentar» vuelve al estado de carga y repite la consulta.
  const consultar = useCallback(() => {
    setEstado({ tipo: "cargando" });
    pedir();
  }, [pedir]);

  useEffect(() => {
    if (!formatoValido) return;
    pedir();
  }, [formatoValido, pedir]);

  return (
    <div aria-live="polite" className="w-full">
      {estado.tipo === "cargando" ? <EsqueletoVerificacion /> : null}
      {estado.tipo === "resultado" ? (
        <PiezaVerificacion datos={estado.datos} consultadoEn={estado.consultadoEn} />
      ) : null}
      {estado.tipo === "no-valida" ? (
        <Alert variant="destructive" className="mx-auto max-w-md border-error bg-error-fondo">
          <CircleAlert aria-hidden="true" />
          <AlertTitle className="text-xl font-bold text-error">Credencial no válida</AlertTitle>
          <AlertDescription className="text-foreground">{MENSAJE_NO_VALIDA}</AlertDescription>
        </Alert>
      ) : null}
      {estado.tipo === "limite" ? (
        <Alert variant="destructive" className="mx-auto max-w-md border-error bg-error-fondo">
          <CircleAlert aria-hidden="true" />
          <AlertTitle className="text-xl font-bold text-error">Demasiadas consultas</AlertTitle>
          <AlertDescription className="text-foreground">{estado.mensaje}</AlertDescription>
        </Alert>
      ) : null}
      {estado.tipo === "error" ? (
        <Alert
          variant="destructive"
          className="mx-auto flex max-w-md flex-col items-start border-error bg-error-fondo"
        >
          <CircleAlert aria-hidden="true" />
          <AlertTitle className="text-xl font-bold text-error">
            No pudimos verificar la credencial
          </AlertTitle>
          <AlertDescription className="flex flex-col items-start gap-4 text-foreground">
            <p>{MENSAJE_ERROR_RED}</p>
            <BotonReintentar alReintentar={consultar} />
          </AlertDescription>
        </Alert>
      ) : null}
    </div>
  );
}
