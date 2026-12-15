import { CircleCheck, CircleX, FileCheck, FileX } from "lucide-react";
import type { Documento } from "@/lib/api/tipos";
import { formatearFecha } from "@/lib/formato";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function EstadoDocumentoTexto({ estado }: { estado: Documento["estado"] }) {
  const presentado = estado === "presentado";
  const Icono = presentado ? CircleCheck : CircleX;
  return (
    <span
      className={`inline-flex items-center gap-1.5 font-bold ${presentado ? "text-exito" : "text-error"}`}
    >
      <Icono aria-hidden="true" className="size-4" />
      {presentado ? "Presentado" : "Faltante"}
    </span>
  );
}

function GrupoAnio({ anio, documentos }: { anio: string; documentos: Documento[] }) {
  return (
    <section aria-label={`Documentación de ${anio}`} className="flex flex-col gap-3">
      <h3 className="text-xl font-bold">{anio}</h3>

      {/* Mobile: lista apilada */}
      <ul className="flex flex-col gap-3 md:hidden">
        {documentos.map((doc) => (
          <li key={doc.id} className="rounded-2xl border border-border bg-card p-4 shadow-sm">
            <p className="font-bold">{doc.tipoDocumento.nombre}</p>
            <p className="mt-1">
              <EstadoDocumentoTexto estado={doc.estado} />
            </p>
            {doc.presentadoEn ? (
              <p className="mt-1 text-base text-muted-foreground">
                Presentado el {formatearFecha(doc.presentadoEn)}
              </p>
            ) : null}
          </li>
        ))}
      </ul>

      {/* Desde md: tabla */}
      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Documento</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Presentación</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {documentos.map((doc) => (
              <TableRow key={doc.id}>
                <TableCell className="font-bold">{doc.tipoDocumento.nombre}</TableCell>
                <TableCell>
                  <EstadoDocumentoTexto estado={doc.estado} />
                </TableCell>
                <TableCell>
                  {doc.presentadoEn ? formatearFecha(doc.presentadoEn) : "Sin dato"}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </section>
  );
}

/** Resumen de piezas presentadas y faltantes, y la documentación agrupada por año. */
export function DocumentacionLegajo({
  resumen,
  documentos,
}: {
  resumen: { presentados: number; faltantes: number };
  documentos: Documento[];
}) {
  // Año descendente; las piezas sin año van al final como «Sin año».
  const grupos = new Map<string, Documento[]>();
  for (const doc of [...documentos].sort((a, b) => (b.anio ?? -1) - (a.anio ?? -1))) {
    const clave = doc.anio === null ? "Sin año" : String(doc.anio);
    grupos.set(clave, [...(grupos.get(clave) ?? []), doc]);
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-wrap gap-3">
        <span className="inline-flex items-center gap-2 rounded-full border border-exito/40 bg-exito-fondo px-3 py-1 text-base font-bold text-exito">
          <FileCheck aria-hidden="true" className="size-4" />
          {resumen.presentados}{" "}
          {resumen.presentados === 1 ? "pieza presentada" : "piezas presentadas"}
        </span>
        <span className="inline-flex items-center gap-2 rounded-full border border-error/40 bg-error-fondo px-3 py-1 text-base font-bold text-error">
          <FileX aria-hidden="true" className="size-4" />
          {resumen.faltantes} {resumen.faltantes === 1 ? "pieza faltante" : "piezas faltantes"}
        </span>
      </div>

      {[...grupos.entries()].map(([anio, docs]) => (
        <GrupoAnio key={anio} anio={anio} documentos={docs} />
      ))}
    </div>
  );
}
