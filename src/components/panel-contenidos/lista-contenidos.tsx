"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { CircleCheck, FileEdit, Globe, RotateCcw, Trash2 } from "lucide-react";
import { Chip } from "@heroui/react";
import type { Contenido, TipoContenido } from "@/lib/api/tipos";
import { formatearFechaHora } from "@/lib/formato";
import { PortadaIlustrada } from "@/components/capacitaciones/portada-ilustrada";
import { cn } from "@/lib/utils";
import {
  cambiarPublicacion,
  eliminarContenido,
  restaurarContenido,
} from "@/lib/contenidos/acciones";
import { ETIQUETA_TIPO_CONTENIDO } from "@/lib/contenidos/validacion";

/** Acento del tema por tipo de contenido: curso 1, evento 2, resto 3 (como la portada ilustrada). */
const ACENTO_POR_TIPO: Record<TipoContenido, 1 | 2 | 3> = {
  curso: 1,
  evento: 2,
  autoridad: 3,
  legislacion: 3,
};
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

/**
 * Miniatura de la tarjeta del listado: la portada subida (por el proxy autenticado
 * `/api/archivos/[id]/contenido`) o la portada ilustrada de marca según el tipo.
 */
function MiniaturaContenido({ contenido }: { contenido: Contenido }) {
  const clase = "h-32 w-full object-cover sm:h-auto sm:w-44";
  if (contenido.portada?.archivoId) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- la sirve la API tal cual
      <img
        src={`/api/archivos/${contenido.portada.archivoId}/contenido`}
        alt=""
        loading="lazy"
        className={cn(clase, "shrink-0")}
      />
    );
  }
  return <PortadaIlustrada tipo={contenido.tipo} semilla={contenido.id} className={clase} />;
}

function InsigniaEstado({ contenido }: { contenido: Contenido }) {
  if (contenido.eliminadoEn) {
    return (
      <Chip color="danger" variant="soft" className="min-h-8 text-base">
        <Trash2 data-icon="inline-start" aria-hidden="true" className="size-4" />
        Eliminado
      </Chip>
    );
  }
  if (contenido.publicado) {
    return (
      <Chip color="success" variant="soft" className="min-h-8 text-base">
        <Globe data-icon="inline-start" aria-hidden="true" className="size-4" />
        Publicado
      </Chip>
    );
  }
  return (
    <Chip color="warning" variant="soft" className="min-h-8 text-base">
      <FileEdit data-icon="inline-start" aria-hidden="true" className="size-4" />
      Borrador
    </Chip>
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
            className="flex flex-col overflow-hidden rounded-2xl border border-border bg-card shadow-sm sm:flex-row"
          >
            <MiniaturaContenido contenido={contenido} />
            <div className="flex min-w-0 flex-1 flex-col gap-3 p-4">
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-xl font-bold">{contenido.titulo}</h2>
                <Chip
                  variant="soft"
                  className="min-h-8 text-base"
                  style={{
                    backgroundColor: `var(--acento-${ACENTO_POR_TIPO[contenido.tipo]}-suave)`,
                    color: `var(--acento-${ACENTO_POR_TIPO[contenido.tipo]}-texto)`,
                  }}
                >
                  {ETIQUETA_TIPO_CONTENIDO[contenido.tipo]}
                </Chip>
                <InsigniaEstado contenido={contenido} />
              </div>
              <p className="text-base text-muted-foreground">
                {contenido.inicio ? (
                  <>
                    Inicia: {formatearFechaHora(contenido.inicio)}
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
