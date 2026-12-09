import { CalendarDays, CircleCheck, CircleDashed, CircleX, FileCheck2 } from "lucide-react";
import { cn } from "@/lib/utils";
import type { EstadoHabilitacion } from "@/lib/api/tipos";

/**
 * Insignias de confianza del perfil. El texto es preciso: describen lo que el
 * Colegio tiene registrado, nunca prometen una verificación que el sistema no hace
 * (por eso «respaldo documental registrado» y no «verificado» ni «certificado»).
 * Sin imports de servidor: también las usa la ficha interna del legajo.
 */

const ESTILO_ESTADO: Record<EstadoHabilitacion, string> = {
  habilitado: "border-exito/40 bg-exito-fondo text-exito",
  no_habilitado: "border-error/40 bg-error-fondo text-error",
  pendiente: "border-advertencia/40 bg-advertencia-fondo text-advertencia",
};

const ICONO_ESTADO = { habilitado: CircleCheck, no_habilitado: CircleX, pendiente: CircleDashed };

const ETIQUETA_ESTADO: Record<EstadoHabilitacion, string> = {
  habilitado: "Matrícula habilitada",
  no_habilitado: "Matrícula no habilitada",
  pendiente: "Habilitación en revisión",
};

function Insignia({
  icono: Icono,
  children,
  className,
}: {
  icono: typeof CircleCheck;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-base font-bold whitespace-nowrap",
        className,
      )}
    >
      <Icono aria-hidden="true" className="size-4 shrink-0" />
      {children}
    </span>
  );
}

export function InsigniasConfianza({
  estadoHabilitacion,
  fechaAltaMatricula,
  cantidadConRespaldo,
  className,
}: {
  estadoHabilitacion: EstadoHabilitacion;
  /** Fecha ISO de alta en la matrícula; si está, se muestra «Matriculado desde <año>». */
  fechaAltaMatricula?: string | null;
  /** Cantidad de antecedentes de formación con documento de respaldo registrado. */
  cantidadConRespaldo?: number;
  className?: string;
}) {
  const anioAlta = fechaAltaMatricula ? new Date(fechaAltaMatricula).getUTCFullYear() : null;
  const anioValido = anioAlta != null && !Number.isNaN(anioAlta) ? anioAlta : null;
  const conRespaldo = cantidadConRespaldo != null && cantidadConRespaldo > 0;
  return (
    <div className={cn("flex flex-col gap-2", className)}>
      <ul className="flex flex-wrap items-center gap-2" aria-label="Insignias de confianza">
        <li>
          <Insignia
            icono={ICONO_ESTADO[estadoHabilitacion]}
            className={ESTILO_ESTADO[estadoHabilitacion]}
          >
            {ETIQUETA_ESTADO[estadoHabilitacion]}
          </Insignia>
        </li>
        {anioValido ? (
          <li>
            <Insignia
              icono={CalendarDays}
              className="border-info/40 bg-info-fondo text-info whitespace-normal"
            >
              Matriculado desde{" "}
              <time dateTime={String(anioValido)} className="cifra">
                {anioValido}
              </time>
            </Insignia>
          </li>
        ) : null}
        {conRespaldo ? (
          <li>
            <Insignia
              icono={FileCheck2}
              className="border-info/40 bg-info-fondo text-info whitespace-normal"
            >
              {cantidadConRespaldo === 1
                ? "1 antecedente con respaldo documental registrado"
                : `${cantidadConRespaldo} antecedentes con respaldo documental registrado`}
            </Insignia>
          </li>
        ) : null}
      </ul>
      <p className="text-base text-muted-foreground">
        Las insignias describen lo que el Colegio tiene registrado. «Respaldo documental» significa
        que el Colegio registró un documento que respalda este antecedente.
      </p>
    </div>
  );
}
