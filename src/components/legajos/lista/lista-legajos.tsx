"use client";

import { useState, useTransition } from "react";
import type { EstadoHabilitacion, Pagina, Profesional } from "@/lib/api/tipos";
import { cargarMasLegajos } from "@/app/(panel)/panel/legajos/acciones";
import { FilaLegajoTabla, TarjetaLegajo } from "@/components/legajos/lista/fila-legajo";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCaption,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

/**
 * Resultados de la lista de legajos: tarjetas en mobile, tabla desde md y «Cargar más».
 * Las filas iniciales vienen renderizadas del servidor dentro de este mismo componente
 * (los componentes cliente también se renderizan en el servidor en la primera carga) y las
 * agregadas usan las mismas piezas, así se ven idénticas.
 * `fotos` mapea `profesionalId → URL del proxy` y llega completo del servidor: las filas
 * que agrega «Cargar más» toman su foto del mismo mapa.
 */
export function ListaLegajos({
  paginaInicial,
  q,
  estadoHabilitacion,
  fotos = {},
}: {
  paginaInicial: Pagina<Profesional>;
  q?: string;
  estadoHabilitacion?: EstadoHabilitacion;
  fotos?: Record<string, string>;
}) {
  const [legajos, setLegajos] = useState<Profesional[]>(paginaInicial.datos);
  const [cursor, setCursor] = useState<string | null>(paginaInicial.siguienteCursor);
  const [error, setError] = useState<string | null>(null);
  const [anuncio, setAnuncio] = useState("");
  const [pendiente, iniciar] = useTransition();

  const contador =
    (legajos.length === 1 ? "Se muestra 1 legajo" : `Se muestran ${legajos.length} legajos`) +
    (q ? ` para "${q}"` : "");

  function cargarMas() {
    if (!cursor || pendiente) return;
    iniciar(async () => {
      const resultado = await cargarMasLegajos({ q, estadoHabilitacion, cursor });
      if (resultado.ok) {
        setError(null);
        setLegajos((anteriores) => [...anteriores, ...resultado.pagina.datos]);
        setCursor(resultado.pagina.siguienteCursor);
        setAnuncio(
          resultado.pagina.datos.length === 1
            ? "Se agregó 1 legajo"
            : `Se agregaron ${resultado.pagina.datos.length} legajos`,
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

      <ul aria-label="Lista de legajos" className="flex flex-col gap-3 md:hidden">
        {legajos.map((profesional) => (
          <TarjetaLegajo
            key={profesional.id}
            profesional={profesional}
            fotoUrl={fotos[profesional.id]}
          />
        ))}
      </ul>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card shadow-sm md:block">
        <Table>
          <TableCaption className="sr-only">
            Legajos con foto, nombre, matrícula y estado de habilitación.
          </TableCaption>
          <TableHeader className="bg-muted">
            <TableRow className="hover:bg-muted">
              <TableHead scope="col">Profesional</TableHead>
              <TableHead scope="col">Estado</TableHead>
              <TableHead scope="col">
                <span className="sr-only">Acciones</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {legajos.map((profesional) => (
              <FilaLegajoTabla
                key={profesional.id}
                profesional={profesional}
                fotoUrl={fotos[profesional.id]}
              />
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
              className="rounded-2xl border border-error bg-error-fondo px-4 py-3 text-base text-error"
            >
              {error}
            </p>
          ) : null}
          <Button type="button" variant="outline" onClick={cargarMas} disabled={pendiente}>
            {pendiente ? "Cargando más…" : error ? "Reintentar" : "Cargar más"}
          </Button>
        </div>
      ) : null}
    </div>
  );
}
