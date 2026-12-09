import Link from "next/link";
import type { Profesional } from "@/lib/api/tipos";
import { EstadoHabilitacionInsignia } from "@/components/legajos/estado-habilitacion";
import { TableCell, TableRow } from "@/components/ui/table";

// Sin imports server-only: las mismas piezas las usa la página (servidor)
// y «Cargar más» (cliente), así las filas agregadas se ven igual que las iniciales.

const CLASE_ENLACE =
  "rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

export function rutaLegajo(profesionalId: string) {
  return `/panel/legajos/${profesionalId}`;
}

/** Tarjeta compacta de un legajo para mobile. */
export function TarjetaLegajo({ profesional }: { profesional: Profesional }) {
  return (
    <li className="flex flex-col gap-2 rounded-xl border border-border bg-card p-4">
      <Link href={rutaLegajo(profesional.id)} className={`${CLASE_ENLACE} text-xl`}>
        {profesional.nombreCompleto}
      </Link>
      <p className="cifra text-lg text-muted-foreground">{profesional.matricula}</p>
      <div>
        <EstadoHabilitacionInsignia estado={profesional.estadoHabilitacion} />
      </div>
    </li>
  );
}

/** Fila de la tabla de legajos desde md. */
export function FilaLegajoTabla({ profesional }: { profesional: Profesional }) {
  return (
    <TableRow>
      <TableCell>
        <Link href={rutaLegajo(profesional.id)} className={CLASE_ENLACE}>
          {profesional.nombreCompleto}
        </Link>
      </TableCell>
      <TableCell>
        <span className="cifra">{profesional.matricula}</span>
      </TableCell>
      <TableCell>
        <EstadoHabilitacionInsignia estado={profesional.estadoHabilitacion} />
      </TableCell>
      <TableCell>
        <Link href={rutaLegajo(profesional.id)} className={CLASE_ENLACE}>
          Ver legajo
          <span className="sr-only"> de {profesional.nombreCompleto}</span>
        </Link>
      </TableCell>
    </TableRow>
  );
}
