import { ProgressBar } from "@heroui/react";
import { CircleCheck, FileText, FileX2 } from "lucide-react";
import { URL_REQUISITOS_PDF } from "@/config/requisitos-matriculacion";

/**
 * Tarjeta destacada del estado de la documentación (el «slot premium» del
 * aside): degradado verde institucional, «Documentación presentada X de Y» con
 * barra de progreso, hasta 4 piezas faltantes y enlaces al detalle y al PDF de
 * requisitos. Cuando no hay `total` (solo se conoce lo faltante), se muestra la
 * lista sin el contador.
 */

export type FaltanteDocumentacion = {
  /** Clave única para React (id o código del tipo documental). */
  clave: string;
  nombre: string;
};

const MAX_FALTANTES_VISIBLES = 4;

export function TarjetaDocumentacion({
  presentados = null,
  total = null,
  faltantes,
  cantidadFaltantes,
  hrefSeccion,
  textoSeccion = "Ver la documentación",
  idTitulo = "tarjeta-documentacion",
}: {
  /** Piezas presentadas; null = la ficha no informa el total. */
  presentados?: number | null;
  /** Total de piezas esperadas; si falta, se usa presentados + faltantes. */
  total?: number | null;
  /** Todas las piezas faltantes conocidas; se listan hasta MAX_FALTANTES_VISIBLES. */
  faltantes: FaltanteDocumentacion[];
  /** Cantidad real de faltantes cuando no hay nombres (p. ej. resumen sin detalle). */
  cantidadFaltantes?: number;
  /** Ancla a la sección de documentación de la página (p. ej. «#documentacion»). */
  hrefSeccion?: string;
  textoSeccion?: string;
  /** id del encabezado para `aria-labelledby`; debe ser único en la página. */
  idTitulo?: string;
}) {
  const cantidad = cantidadFaltantes ?? faltantes.length;
  const totalResuelto = total ?? (presentados != null ? presentados + cantidad : null);
  const conProgreso = presentados != null && totalResuelto != null && totalResuelto > 0;
  const visibles = faltantes.slice(0, MAX_FALTANTES_VISIBLES);
  const restantes = cantidad - visibles.length;

  return (
    <section
      aria-labelledby={idTitulo}
      className="degradado-acento-1 flex flex-col gap-4 rounded-2xl p-5 shadow-md [&_:focus-visible]:outline-current"
    >
      <h2 id={idTitulo} className="text-2xl font-bold">
        Documentación
      </h2>

      {conProgreso ? (
        <div className="flex flex-col gap-2">
          <p className="text-lg font-bold">
            Documentación presentada{" "}
            <span className="cifra">
              {presentados} de {totalResuelto}
            </span>
          </p>
          <ProgressBar
            value={presentados}
            maxValue={totalResuelto}
            aria-label={`Documentación presentada: ${presentados} de ${totalResuelto}`}
            className="w-full"
          >
            <ProgressBar.Track className="h-3 bg-current/25">
              <ProgressBar.Fill className="bg-current" />
            </ProgressBar.Track>
          </ProgressBar>
        </div>
      ) : null}

      {cantidad === 0 ? (
        <p className="flex items-center gap-2 text-lg font-bold">
          <CircleCheck aria-hidden="true" className="size-5 shrink-0" />
          No tiene documentación pendiente.
        </p>
      ) : (
        <div className="flex flex-col gap-2">
          <p className="text-base text-current/85">
            {cantidad === 1
              ? `Falta presentar 1 pieza${visibles.length > 0 ? ":" : "."}`
              : `Faltan ${cantidad} piezas${visibles.length > 0 ? ":" : "."}`}
          </p>
          {visibles.length > 0 ? (
            <ul className="flex flex-col gap-2">
              {visibles.map((faltante) => (
                <li key={faltante.clave} className="flex items-start gap-2">
                  <FileX2 aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
                  <span className="font-medium">{faltante.nombre}</span>
                </li>
              ))}
            </ul>
          ) : null}
          {restantes > 0 ? (
            <p className="text-base text-current/85">
              {restantes === 1 ? "y 1 pieza más." : `y ${restantes} piezas más.`}
            </p>
          ) : null}
        </div>
      )}

      <div className="flex flex-col items-start gap-3">
        {hrefSeccion ? (
          <a
            href={hrefSeccion}
            className="-my-1 inline-flex min-h-11 items-center font-bold text-current underline underline-offset-4"
          >
            {textoSeccion}
          </a>
        ) : null}
        <a
          href={URL_REQUISITOS_PDF}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center gap-2 rounded-xl border border-current/40 px-4 font-bold text-current transition-colors hover:bg-current/10"
        >
          <FileText aria-hidden="true" className="size-5 shrink-0" />
          Requisitos 2026 (PDF)
          <span className="sr-only"> (abre en una pestaña nueva)</span>
        </a>
      </div>
    </section>
  );
}
