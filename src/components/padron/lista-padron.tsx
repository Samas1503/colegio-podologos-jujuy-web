"use client";

import { useState, useTransition } from "react";
import type { Pagina, PadronItem } from "@/lib/api/tipos";
import { verMasPadron } from "@/app/(publico)/padron/acciones";
import { EstadoHabilitacionInsignia } from "@/components/legajos/estado-habilitacion";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

function TarjetaPadron({ profesional }: { profesional: PadronItem }) {
  return (
    <li className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-lg font-bold">{profesional.nombreCompleto}</p>
        <EstadoHabilitacionInsignia estado="habilitado" />
      </div>
      <p className="text-base text-muted-foreground">
        Matrícula <span className="cifra font-bold text-foreground">{profesional.matricula}</span>
      </p>
    </li>
  );
}

function FilaPadronTabla({ profesional }: { profesional: PadronItem }) {
  return (
    <TableRow>
      <TableCell className="font-bold">{profesional.nombreCompleto}</TableCell>
      <TableCell className="cifra">{profesional.matricula}</TableCell>
      <TableCell>
        <EstadoHabilitacionInsignia estado="habilitado" />
      </TableCell>
    </TableRow>
  );
}

/**
 * Resultados del padrón público: tarjetas en mobile, tabla desde md y «Ver más».
 * `PadronItem` no trae `id` a propósito: no hay enlaces al perfil ni acciones sobre personas.
 * Las filas iniciales vienen renderizadas del servidor dentro de este mismo componente y las
 * agregadas usan las mismas piezas, así se ven idénticas.
 */
export function ListaPadron({
  paginaInicial,
  q,
  matricula,
}: {
  paginaInicial: Pagina<PadronItem>;
  q?: string;
  matricula?: string;
}) {
  const [profesionales, setProfesionales] = useState<PadronItem[]>(paginaInicial.datos);
  const [cursor, setCursor] = useState<string | null>(paginaInicial.siguienteCursor);
  const [error, setError] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState("");
  const [pendiente, iniciar] = useTransition();

  const contador =
    profesionales.length === 1
      ? "Se muestra 1 profesional habilitado"
      : `Se muestran ${profesionales.length} profesionales habilitados`;

  function verMas() {
    if (!cursor || pendiente) return;
    iniciar(async () => {
      const resultado = await verMasPadron({ q, matricula, cursor });
      if (resultado.ok) {
        setError(null);
        setProfesionales((anteriores) => [...anteriores, ...resultado.pagina.datos]);
        setCursor(resultado.pagina.siguienteCursor);
        setAnuncio(
          resultado.pagina.datos.length === 1
            ? "Se agregó 1 profesional"
            : `Se agregaron ${resultado.pagina.datos.length} profesionales`,
        );
      } else {
        setError(resultado.mensaje);
        setAnuncio("");
      }
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="text-base text-muted-foreground">
        {contador}
      </p>

      <ul aria-label="Lista de profesionales habilitados" className="flex flex-col gap-3 md:hidden">
        {profesionales.map((profesional) => (
          <TarjetaPadron key={profesional.matricula} profesional={profesional} />
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
        <Table>
          <TableCaption className="sr-only">
            Profesionales habilitados con nombre y matrícula.
          </TableCaption>
          <TableHeader>
            <TableRow>
              <TableHead scope="col">Nombre</TableHead>
              <TableHead scope="col">Matrícula</TableHead>
              <TableHead scope="col">Estado de habilitación</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {profesionales.map((profesional) => (
              <FilaPadronTabla key={profesional.matricula} profesional={profesional} />
            ))}
          </TableBody>
        </Table>
      </div>

      <span aria-live="polite" className="sr-only">
        {anuncio}
      </span>

      {cursor !== null ? (
        <div className="flex flex-col items-start gap-3">
          {error ? (
            <p
              role="alert"
              className="rounded-lg border border-error bg-error-fondo px-4 py-3 text-base text-error"
            >
              {error}
            </p>
          ) : null}
          <Button type="button" variant="outline" onClick={verMas} disabled={pendiente}>
            {pendiente ? "Cargando más…" : error ? "Reintentar" : "Ver más"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
