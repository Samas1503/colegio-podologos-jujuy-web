"use client";

import { useEffect, useRef, useState } from "react";
import { CalendarPlus, Check, Share2 } from "lucide-react";
import type { ContenidoPublico } from "@/lib/api/tipos";
import { generarIcs, nombreArchivoIcs } from "@/lib/calendario/ics";
import { Button } from "@/components/ui/button";
import { recortar, textoPlano } from "./formato-fechas";

type ContenidoAcciones = Pick<
  ContenidoPublico,
  "id" | "titulo" | "inicio" | "fin" | "cuerpo"
>;

/** URL absoluta del detalle público, con el origen real donde está el visitante. */
function urlDetalle(seccion: "cursos" | "eventos", id: string) {
  return `${window.location.origin}/${seccion}/${id}`;
}

/**
 * «Agregar a mi calendario»: descarga un `.ics` generado en el navegador
 * (`src/lib/calendario/ics.ts`). Sin `inicio` no hay evento posible: el botón no se
 * muestra (la página ya controla eso, el render acá también es a prueba).
 */
export function BotonAgregarCalendario({
  contenido,
  seccion,
  className,
}: {
  contenido: ContenidoAcciones;
  seccion: "cursos" | "eventos";
  className?: string;
}) {
  if (!contenido.inicio) return null;

  function descargar() {
    const ics = generarIcs({
      id: contenido.id,
      titulo: contenido.titulo,
      inicio: contenido.inicio,
      fin: contenido.fin,
      descripcion: recortar(textoPlano(contenido.cuerpo), 400),
      url: urlDetalle(seccion, contenido.id),
      dominio: window.location.host,
    });
    if (!ics) return;
    const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const enlace = document.createElement("a");
    enlace.href = url;
    enlace.download = nombreArchivoIcs(contenido.titulo);
    document.body.append(enlace);
    enlace.click();
    enlace.remove();
    // La revocación se demora un tick: algunos navegadores cancelan la descarga si es inmediata.
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  return (
    <Button type="button" variant="outline" className={className} onClick={descargar}>
      <CalendarPlus aria-hidden="true" data-icon="inline-start" />
      Agregar a mi calendario
    </Button>
  );
}

/**
 * «Compartir»: `navigator.share` cuando el navegador lo tiene (celulares); si no,
 * copia la URL absoluta del detalle al portapapeles y lo confirma en un `role=status`.
 */
export function BotonCompartir({
  titulo,
  seccion,
  id,
  className,
}: {
  titulo: string;
  seccion: "cursos" | "eventos";
  id: string;
  className?: string;
}) {
  const [estado, setEstado] = useState<"inicial" | "copiado" | "error">("inicial");
  const temporizador = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (temporizador.current) clearTimeout(temporizador.current);
    },
    [],
  );

  function anunciar(nuevo: typeof estado) {
    setEstado(nuevo);
    if (temporizador.current) clearTimeout(temporizador.current);
    temporizador.current = setTimeout(() => setEstado("inicial"), 5000);
  }

  async function compartir() {
    const url = urlDetalle(seccion, id);
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({ title: titulo, url });
      } catch {
        // Cancelar la hoja de compartir no es un error que comunicar.
      }
      return;
    }
    try {
      await navigator.clipboard.writeText(url);
      anunciar("copiado");
    } catch {
      anunciar("error");
    }
  }

  return (
    <span className="inline-flex flex-wrap items-center gap-3">
      <Button type="button" variant="outline" className={className} onClick={compartir}>
        {estado === "copiado" ? (
          <Check aria-hidden="true" data-icon="inline-start" />
        ) : (
          <Share2 aria-hidden="true" data-icon="inline-start" />
        )}
        Compartir
      </Button>
      <span role="status" aria-live="polite" className="min-h-7 text-base font-bold text-exito">
        {estado === "copiado" ? "Enlace copiado." : null}
        {estado === "error" ? (
          <span className="text-error">No pudimos copiar el enlace.</span>
        ) : null}
      </span>
    </span>
  );
}
