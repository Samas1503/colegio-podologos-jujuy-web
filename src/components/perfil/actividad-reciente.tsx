import { FileCheck2, FileUp, IdCard, ImageIcon } from "lucide-react";
import { fechaRelativa, type IconoActividad, type ItemActividad } from "@/lib/legajos/actividad";
import { CLASES_ACENTO, type NumeroAcento } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";

/**
 * «Actividad reciente» del perfil: hasta 5 movimientos (documentos presentados,
 * credencial emitida, foto o archivos subidos), de lo más nuevo a lo más viejo,
 * con fecha relativa («hoy», «ayer», «hace N días» o la fecha).
 */

const ICONOS: Record<IconoActividad, typeof FileCheck2> = {
  documento: FileCheck2,
  credencial: IdCard,
  foto: ImageIcon,
  archivo: FileUp,
};

/** Cada tipo de movimiento con un acento del tema (el tipo también va en el texto). */
const ACENTO_POR_ICONO: Record<IconoActividad, NumeroAcento> = {
  documento: 1,
  credencial: 2,
  foto: 3,
  archivo: 4,
};

export function ActividadReciente({
  items,
  ahora,
  idTitulo = "actividad-reciente",
}: {
  items: ItemActividad[];
  /** Instante de referencia para las fechas relativas (viene de `connection()`). */
  ahora: Date;
  idTitulo?: string;
}) {
  return (
    <section
      aria-labelledby={idTitulo}
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-5 shadow-sm"
    >
      <h2 id={idTitulo} className="text-2xl font-bold">
        Actividad reciente
      </h2>
      {items.length === 0 ? (
        <p className="text-base text-muted-foreground">Sin movimientos recientes.</p>
      ) : (
        <ul className="flex flex-col gap-4">
          {items.map((item) => {
            const Icono = ICONOS[item.icono];
            const relativa = fechaRelativa(item.fecha, ahora);
            return (
              <li key={item.clave} className="flex items-start gap-3">
                <span
                  aria-hidden="true"
                  className={cn(
                    "flex size-10 shrink-0 items-center justify-center rounded-full",
                    CLASES_ACENTO[ACENTO_POR_ICONO[item.icono]].suave,
                    CLASES_ACENTO[ACENTO_POR_ICONO[item.icono]].texto,
                  )}
                >
                  <Icono className="size-5" />
                </span>
                <div className="min-w-0">
                  <p className="font-bold text-pretty">{item.titulo}</p>
                  {item.detalle ? (
                    <p className="text-base text-muted-foreground">{item.detalle}</p>
                  ) : null}
                  {relativa ? (
                    <p className="text-sm text-muted-foreground">
                      <time dateTime={item.fecha}>{relativa}</time>
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
