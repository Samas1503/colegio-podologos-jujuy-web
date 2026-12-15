import Link from "next/link";
import type { FaltanteProfesional } from "@/lib/api/tipos";
import { Badge } from "@/components/ui/badge";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

const CLASE_ENLACE =
  "rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function ChipsFaltantes({ faltante }: { faltante: FaltanteProfesional }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {faltante.tiposFaltantes.map((tipo) => (
        <li key={tipo.id}>
          <Badge
            variant="outline"
            className="h-auto border-acento-4-borde bg-acento-4-suave px-3 py-1 text-base font-normal text-acento-4-texto"
          >
            {tipo.nombre}
          </Badge>
        </li>
      ))}
    </ul>
  );
}

/** Ficha del legajo con el ancla a su sección «Documentación». */
function hrefDocumentacionLegajo(profesionalId: string) {
  return `/panel/legajos/${profesionalId}#documentacion`;
}

/**
 * Lista de profesionales con documentación pendiente: tarjetas en mobile, tabla desde md.
 * Solo lectura: el nombre enlaza directo a la documentación del legajo.
 */
export function ListaFaltantes({ faltantes }: { faltantes: FaltanteProfesional[] }) {
  const contador =
    faltantes.length === 1
      ? "1 profesional con documentación pendiente"
      : `${faltantes.length} profesionales con documentación pendiente`;

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="text-base text-muted-foreground">
        {contador}
      </p>

      <ul
        aria-label="Profesionales con documentación pendiente"
        className="flex flex-col gap-3 md:hidden"
      >
        {faltantes.map((faltante) => (
          <li
            key={faltante.profesional.id}
            className="flex flex-col gap-2 rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <Link
              href={hrefDocumentacionLegajo(faltante.profesional.id)}
              className={`${CLASE_ENLACE} text-xl`}
            >
              {faltante.profesional.nombreCompleto}
            </Link>
            <p className="cifra text-lg text-muted-foreground">{faltante.profesional.matricula}</p>
            <ChipsFaltantes faltante={faltante} />
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
        <Table>
          <TableCaption className="sr-only">
            Profesionales con documentación pendiente, con nombre, matrícula y piezas faltantes.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Nombre</TableHead>
              <TableHead scope="col">Matrícula</TableHead>
              <TableHead scope="col">Documentación faltante</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {faltantes.map((faltante) => (
              <TableRow key={faltante.profesional.id}>
                <TableCell>
                  <Link
                    href={hrefDocumentacionLegajo(faltante.profesional.id)}
                    className={CLASE_ENLACE}
                  >
                    {faltante.profesional.nombreCompleto}
                  </Link>
                </TableCell>
                <TableCell className="cifra">{faltante.profesional.matricula}</TableCell>
                <TableCell>
                  <ChipsFaltantes faltante={faltante} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
