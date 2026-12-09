"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CircleCheck, FileEdit, Globe, RotateCcw, Trash2 } from "lucide-react";
import type { Contenido } from "@/lib/api/tipos";
import { formatearFechaHora } from "@/lib/formato";
import {
  cambiarPublicacion,
  eliminarContenido,
  restaurarContenido,
} from "@/lib/contenidos/acciones";
import { ETIQUETA_TIPO_CONTENIDO } from "@/lib/contenidos/validacion";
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

function InsigniaEstado({ contenido }: { contenido: Contenido }) {
  if (contenido.eliminadoEn) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-error-fondo px-3 py-1 text-base font-bold text-error">
        <Trash2 aria-hidden="true" className="size-4" />
        Eliminado
      </span>
    );
  }
  if (contenido.publicado) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full bg-exito-fondo px-3 py-1 text-base font-bold text-exito">
        <Globe aria-hidden="true" className="size-4" />
        Publicado
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-info-fondo px-3 py-1 text-base font-bold text-info">
      <FileEdit aria-hidden="true" className="size-4" />
      Borrador
    </span>
  );
}

type Confirmacion =
  | { tipo: "despublicar"; contenido: Contenido }
  | { tipo: "eliminar"; contenido: Contenido }
  | null;

const TEXTOS_CONFIRMACION = {
  despublicar: {
    titulo: "Despublicar contenido",
    descripcion: "Deja de verse en el sitio público. Puede volver a publicarlo cuando quiera.",
    confirmar: "Despublicar",
  },
  eliminar: {
    titulo: "Eliminar contenido",
    descripcion:
      'El contenido deja de verse en el sitio y en este listado. Presidencia o secretaría pueden restaurarlo desde "Ver eliminados".',
    confirmar: "Eliminar",
  },
} as const;

/**
 * Lista de contenidos del panel con acciones de publicación, borrado lógico y restauración.
 * Las Server Actions vuelven a validar el permiso; el backend decide igual.
 */
export function ListaContenidos({
  contenidos,
  rutaBase,
  puedeRestaurar,
  vacio,
}: {
  contenidos: Contenido[];
  /** `/panel/cursos` o `/panel/portal`: la edición cuelga de `/<id>`. */
  rutaBase: string;
  puedeRestaurar: boolean;
  /** Estado vacío ya renderizado por el servidor: se muestra cuando no hay contenidos. */
  vacio?: React.ReactNode;
}) {
  const [aviso, setAviso] = useState<string | null>(null);
  const [confirmacion, setConfirmacion] = useState<Confirmacion>(null);
  const [pendiente, iniciar] = useTransition();

  function ejecutar(accion: () => Promise<{ ok: boolean; mensaje: string }>) {
    iniciar(async () => {
      const resultado = await accion();
      setAviso(resultado.mensaje);
    });
  }

  function confirmar() {
    if (!confirmacion) return;
    const { contenido } = confirmacion;
    const accion =
      confirmacion.tipo === "despublicar"
        ? () => cambiarPublicacion(contenido.id, contenido.tipo, false)
        : () => eliminarContenido(contenido.id, contenido.tipo);
    iniciar(async () => {
      const resultado = await accion();
      setConfirmacion(null);
      setAviso(resultado.mensaje);
    });
  }

  return (
    <div className="flex flex-col gap-4">
      <p aria-live="polite" className="min-h-7 text-lg font-bold">
        {aviso ? (
          <span className="inline-flex items-center gap-2">
            <CircleCheck aria-hidden="true" className="size-5 text-exito" />
            {aviso}
          </span>
        ) : null}
      </p>

      {contenidos.length === 0 && vacio ? vacio : null}
      <ul className="flex flex-col gap-4">
        {contenidos.map((contenido) => (
          <li
            key={contenido.id}
            className="flex flex-col gap-3 rounded-xl border border-border bg-card p-4"
          >
            <div className="flex flex-wrap items-center gap-3">
              <h2 className="text-xl font-bold">{contenido.titulo}</h2>
              <InsigniaEstado contenido={contenido} />
            </div>
            <p className="text-base text-muted-foreground">
              {ETIQUETA_TIPO_CONTENIDO[contenido.tipo]}
              {contenido.inicio ? (
                <>
                  {" "}
                  · Inicia: {formatearFechaHora(contenido.inicio)}
                  {contenido.fin ? <> · Termina: {formatearFechaHora(contenido.fin)}</> : null}
                </>
              ) : null}
              {contenido.abiertoOtrasProvincias ? " · Abierto a otras provincias" : null}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              {!contenido.eliminadoEn ? (
                <>
                  <Button asChild variant="outline">
                    <Link href={`${rutaBase}/${contenido.id}`}>Editar</Link>
                  </Button>
                  {contenido.publicado ? (
                    <Button
                      type="button"
                      variant="outline"
                      disabled={pendiente}
                      onClick={() => setConfirmacion({ tipo: "despublicar", contenido })}
                    >
                      Despublicar
                    </Button>
                  ) : (
                    <Button
                      type="button"
                      disabled={pendiente}
                      onClick={() =>
                        ejecutar(() => cambiarPublicacion(contenido.id, contenido.tipo, true))
                      }
                    >
                      Publicar
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="destructive"
                    disabled={pendiente}
                    onClick={() => setConfirmacion({ tipo: "eliminar", contenido })}
                  >
                    Eliminar
                  </Button>
                </>
              ) : puedeRestaurar ? (
                <Button
                  type="button"
                  variant="outline"
                  disabled={pendiente}
                  onClick={() => ejecutar(() => restaurarContenido(contenido.id, contenido.tipo))}
                >
                  <RotateCcw aria-hidden="true" className="size-4" />
                  Restaurar
                </Button>
              ) : null}
            </div>
          </li>
        ))}
      </ul>

      <AlertDialog
        open={confirmacion !== null}
        onOpenChange={(abierto) => {
          if (!abierto) setConfirmacion(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>
              {confirmacion ? TEXTOS_CONFIRMACION[confirmacion.tipo].titulo : ""}
            </AlertDialogTitle>
            <AlertDialogDescription className="text-lg">
              {confirmacion ? TEXTOS_CONFIRMACION[confirmacion.tipo].descripcion : ""}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <Button
              type="button"
              variant={confirmacion?.tipo === "eliminar" ? "destructive" : "default"}
              onClick={confirmar}
              disabled={pendiente}
            >
              {pendiente
                ? "Un momento…"
                : confirmacion
                  ? TEXTOS_CONFIRMACION[confirmacion.tipo].confirmar
                  : "Confirmar"}
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
