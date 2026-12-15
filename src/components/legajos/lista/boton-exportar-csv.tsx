"use client";

import { useState } from "react";
import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { ETIQUETA_ESTADO_HABILITACION } from "@/lib/legajos/estado-habilitacion";
import type { EstadoHabilitacion } from "@/lib/api/tipos";

/**
 * «Exportar CSV» con la confirmación de RN-1.23: avisa que el archivo puede incluir
 * datos personales según los permisos, que la descarga queda registrada y que hay que
 * guardarlo en un lugar seguro. La descarga es un enlace directo del servidor de Next
 * que reenvía el archivo del backend: no abre pestaña nueva ni previsualiza el contenido.
 */
export function BotonExportarCsv({
  href,
  estadoHabilitacion,
}: {
  href: string;
  estadoHabilitacion?: EstadoHabilitacion;
}) {
  const [abierto, setAbierto] = useState(false);
  const [aviso, setAviso] = useState(false);

  return (
    <div className="flex flex-col gap-2">
      <Button type="button" variant="outline" className="min-h-12" onClick={() => setAbierto(true)}>
        <Download aria-hidden="true" />
        Exportar CSV
      </Button>

      {aviso ? (
        <p role="status" className="text-base font-bold text-exito">
          Exportación registrada.
        </p>
      ) : null}

      <AlertDialog open={abierto} onOpenChange={setAbierto}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Exportar legajos a CSV</AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              El archivo puede incluir datos personales según los permisos de su cuenta. La
              descarga queda registrada: guárdelo en un lugar seguro y no lo comparta fuera del
              Colegio.
            </AlertDialogDescription>
          </AlertDialogHeader>
          {estadoHabilitacion ? (
            <p className="rounded-lg border border-border bg-muted/40 px-3 py-2 text-base">
              Se exportan los legajos con el filtro actual:{" "}
              <span className="font-bold">{ETIQUETA_ESTADO_HABILITACION[estadoHabilitacion]}</span>.
            </p>
          ) : null}
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            {/* Enlace común dentro del diálogo: la descarga la sirve /api/legajos/csv
                reenviando el archivo auditado del backend. */}
            <Button asChild>
              <a
                href={href}
                download
                onClick={() => {
                  setAbierto(false);
                  setAviso(true);
                }}
              >
                Confirmar descarga
              </a>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
