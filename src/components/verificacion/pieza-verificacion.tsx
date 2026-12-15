import { CircleCheck, CircleX } from "lucide-react";
import type { Verificacion } from "@/lib/api/tipos";
import { formatearFechaHora } from "@/lib/formato";
import { SITIO } from "@/config/sitio";
import { RECORDATORIO_RESULTADO } from "@/lib/verificacion/aviso-publico";
import { ImagenLogo } from "@/components/marca/imagen-logo";
import { cn } from "@/lib/utils";

/**
 * Pieza de credencial reconocible: encabezado verde oscuro con filete oro y el sello
 * del resultado. Muestra solo los cuatro campos públicos de la verificación (P-42):
 * nombre, matrícula, habilitación y Colegio. Sin token, sin ids, sin otro dato.
 */
export function PiezaVerificacion({
  datos,
  consultadoEn,
}: {
  datos: Verificacion;
  consultadoEn: Date;
}) {
  return (
    <article className="mx-auto w-full max-w-md overflow-hidden rounded-3xl border border-border bg-card shadow-lg shadow-verde-950/8">
      <header className="superficie-oscura flex items-center gap-4 bg-marca-oscura px-5 pt-4 pb-3 text-primary-foreground">
        <ImagenLogo archivo="insignia" className="size-12 shrink-0" />
        <div>
          <p className="text-base font-medium tracking-wide text-oro">{SITIO.ley}</p>
          <p className="text-xl font-bold text-balance">Verificación de credencial</p>
        </div>
      </header>
      <div className="h-1 bg-oro" aria-hidden="true" />
      <div className="flex flex-col gap-4 px-5 py-5">
        <SelloResultado habilitado={datos.habilitado} />
        <dl className="flex flex-col gap-3">
          <div>
            <dt className="text-base text-muted-foreground">Nombre</dt>
            <dd className="text-xl font-bold">{datos.nombreCompleto}</dd>
          </div>
          <div>
            <dt className="text-base text-muted-foreground">Matrícula</dt>
            <dd className="cifra text-3xl font-bold tracking-wide">{datos.matricula}</dd>
          </div>
          <div>
            <dt className="text-base text-muted-foreground">Institución</dt>
            <dd className="text-lg">{datos.tenantNombre}</dd>
          </div>
        </dl>
        <p className="border-t border-border pt-3 text-base text-muted-foreground">
          Consultado el {formatearFechaHora(consultadoEn)}
        </p>
        <p className="text-base">{RECORDATORIO_RESULTADO}</p>
      </div>
    </article>
  );
}

/** Sello del resultado con texto e ícono, nunca solo color. */
function SelloResultado({ habilitado }: { habilitado: boolean }) {
  const Icono = habilitado ? CircleCheck : CircleX;
  return (
    <p
      className={cn(
        "flex items-center gap-2 text-2xl font-bold",
        habilitado ? "text-exito" : "text-error",
      )}
    >
      <Icono aria-hidden="true" className="size-8" />
      {habilitado ? "Habilitado" : "No habilitado"}
    </p>
  );
}
