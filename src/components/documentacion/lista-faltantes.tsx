import Link from "next/link";
import type { ProfesionalDocumentacionPendiente } from "@/lib/api/tipos";
import { InsigniaSituacionDocumento } from "@/components/documentacion/insignia-estado-documento";

const CLASE_ENLACE =
  "rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

/** Ficha del legajo con el ancla a su sección «Documentación». */
function hrefDocumentacionLegajo(profesionalId: string) {
  return `/panel/legajos/${profesionalId}#documentacion`;
}

function TiposPendientes({ fila }: { fila: ProfesionalDocumentacionPendiente }) {
  return (
    <ul className="flex flex-col gap-1.5">
      {fila.tiposPendientes.map((tipo) => (
        <li key={tipo.id} className="flex flex-wrap items-center gap-x-2 gap-y-1">
          <span className="text-lg">{tipo.nombre}</span>
          <InsigniaSituacionDocumento situacion={tipo.situacion} className="text-sm" />
        </li>
      ))}
    </ul>
  );
}

function Desglose({ fila }: { fila: ProfesionalDocumentacionPendiente }) {
  const partes: string[] = [];
  if (fila.sinPresentar > 0) partes.push(`${fila.sinPresentar} sin presentar`);
  if (fila.enRevision > 0) partes.push(`${fila.enRevision} en revisión`);
  if (fila.observados > 0)
    partes.push(`${fila.observados} observado${fila.observados === 1 ? "" : "s"}`);
  if (fila.rechazados > 0)
    partes.push(`${fila.rechazados} rechazado${fila.rechazados === 1 ? "" : "s"}`);
  return <p className="text-base text-muted-foreground">{partes.join(" · ")}</p>;
}

/**
 * Bandeja «Documentación faltante» (H-1.27): legajos con obligatorios sin aprobar,
 * ordenados por el servidor de más incompleto a menos, con el desglose por situación
 * de cada tipo y enlace directo a la documentación del legajo.
 */
export function ListaFaltantes({ faltantes }: { faltantes: ProfesionalDocumentacionPendiente[] }) {
  const contador =
    faltantes.length === 1
      ? "1 legajo con documentación incompleta"
      : `${faltantes.length} legajos con documentación incompleta`;

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="text-base text-muted-foreground">
        {contador}
      </p>

      <ul aria-label="Legajos con documentación incompleta" className="flex flex-col gap-3">
        {faltantes.map((fila) => (
          <li
            key={fila.profesional.id}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
              <Link href={hrefDocumentacionLegajo(fila.profesional.id)} className={CLASE_ENLACE}>
                <span className="text-lg">{fila.profesional.nombreCompleto}</span>
              </Link>
              <span className="text-base text-muted-foreground cifra">
                {fila.profesional.matricula}
              </span>
            </div>
            <Desglose fila={fila} />
            <TiposPendientes fila={fila} />
          </li>
        ))}
      </ul>
    </div>
  );
}
