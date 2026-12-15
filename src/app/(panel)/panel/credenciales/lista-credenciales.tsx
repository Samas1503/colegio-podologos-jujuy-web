import Link from "next/link";
import { BadgeCheck, IdCard, Users } from "lucide-react";
import { Card, Chip } from "@heroui/react";
import { cn } from "@/lib/utils";
import { formatearFechaCorta } from "@/lib/formato";
import { AvatarProfesional } from "@/components/legajos/avatar-profesional";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/** Fila ya resuelta por la página: resumen del legajo + emisión de la credencial. */
export type FilaCredencial = {
  id: string;
  nombreCompleto: string;
  matricula: string;
  emitidaEn: string | null;
};

const CLASE_ENLACE =
  "rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50";

function rutaCredencial(profesionalId: string) {
  return `/panel/legajos/${profesionalId}/credencial`;
}

function InsigniaCredencial({ emitidaEn }: { emitidaEn: string | null }) {
  if (emitidaEn) {
    return (
      <Chip color="success" variant="soft" className="min-h-8 text-base">
        Emitida el {formatearFechaCorta(emitidaEn)}
      </Chip>
    );
  }
  return (
    <Chip color="warning" variant="soft" className="min-h-8 text-base">
      Sin emitir
    </Chip>
  );
}

function TarjetaKpi({
  titulo,
  cantidad,
  icono: Icono,
  estiloIcono,
}: {
  titulo: string;
  cantidad: number;
  icono: typeof Users;
  estiloIcono: string;
}) {
  return (
    <Card className="h-full gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm">
      <span className={cn("flex size-11 items-center justify-center rounded-2xl", estiloIcono)}>
        <Icono aria-hidden="true" className="size-5" />
      </span>
      <p className="cifra text-4xl font-bold">{cantidad}</p>
      <p className="text-base text-muted-foreground">{titulo}</p>
    </Card>
  );
}

/** KPIs del lote: cuántos habilitados hay y cuántos ya tienen credencial vigente. */
export function ResumenCredenciales({ filas }: { filas: FilaCredencial[] }) {
  const conCredencial = filas.filter((f) => f.emitidaEn !== null).length;
  const tarjetas = [
    {
      titulo: "Habilitados",
      cantidad: filas.length,
      icono: Users,
      estiloIcono: "bg-acento-1-suave text-acento-1-texto",
    },
    {
      titulo: "Con credencial",
      cantidad: conCredencial,
      icono: BadgeCheck,
      estiloIcono: "bg-exito-fondo text-exito",
    },
    {
      titulo: "Sin credencial",
      cantidad: filas.length - conCredencial,
      icono: IdCard,
      estiloIcono: "bg-advertencia-fondo text-advertencia",
    },
  ];
  return (
    <section aria-label="Resumen de credenciales">
      <ul className="grid grid-cols-2 gap-4 md:grid-cols-3">
        {tarjetas.map((tarjeta) => (
          <li key={tarjeta.titulo}>
            <TarjetaKpi {...tarjeta} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Listado de habilitados y su credencial: tabla desde md, tarjetas en mobile. */
export function ListaCredenciales({
  filas,
  fotos,
}: {
  filas: FilaCredencial[];
  fotos: Record<string, string>;
}) {
  return (
    <div className="flex flex-col gap-4">
      <ul aria-label="Credenciales por profesional" className="flex flex-col gap-3 md:hidden">
        {filas.map((fila) => (
          <li
            key={fila.id}
            className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
          >
            <div className="flex items-center gap-3">
              <AvatarProfesional
                nombre={fila.nombreCompleto}
                fotoUrl={fotos[fila.id]}
                tamano="lg"
              />
              <div className="flex min-w-0 flex-col gap-1">
                <Link href={rutaCredencial(fila.id)} className={`${CLASE_ENLACE} text-xl`}>
                  {fila.nombreCompleto}
                </Link>
                <p className="cifra text-lg text-muted-foreground">{fila.matricula}</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <InsigniaCredencial emitidaEn={fila.emitidaEn} />
              <Link href={rutaCredencial(fila.id)} className={CLASE_ENLACE}>
                Ver credencial
                <span className="sr-only"> de {fila.nombreCompleto}</span>
              </Link>
            </div>
          </li>
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
        <Table>
          <TableCaption className="sr-only">
            Profesionales habilitados con foto, nombre, matrícula y estado de su credencial.
          </TableCaption>
          <TableHeader className="bg-muted">
            <TableRow className="hover:bg-muted">
              <TableHead scope="col">Profesional</TableHead>
              <TableHead scope="col">Credencial</TableHead>
              <TableHead scope="col">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filas.map((fila) => (
              <TableRow key={fila.id}>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <AvatarProfesional nombre={fila.nombreCompleto} fotoUrl={fotos[fila.id]} />
                    <div className="flex min-w-0 flex-col">
                      <Link href={rutaCredencial(fila.id)} className={CLASE_ENLACE}>
                        {fila.nombreCompleto}
                      </Link>
                      <span className="cifra text-base text-muted-foreground">
                        {fila.matricula}
                      </span>
                    </div>
                  </div>
                </TableCell>
                <TableCell>
                  <InsigniaCredencial emitidaEn={fila.emitidaEn} />
                </TableCell>
                <TableCell>
                  <Link href={rutaCredencial(fila.id)} className={CLASE_ENLACE}>
                    Ver credencial
                    <span className="sr-only"> de {fila.nombreCompleto}</span>
                  </Link>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
