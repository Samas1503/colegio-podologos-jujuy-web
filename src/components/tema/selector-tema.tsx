"use client";

import { useId, useSyncExternalStore } from "react";
import { Check, Palette } from "lucide-react";
import { Button, Popover } from "@heroui/react";
import {
  CLAVE_TEMA,
  TEMA_POR_DEFECTO,
  TEMAS,
  esIdTema,
  temaPorId,
  type IdTema,
  type Tema,
} from "@/config/temas";
import { cn } from "@/lib/utils";

const EVENTO_TEMA = "cp:tema";

function leerTema(): IdTema {
  const actual = document.documentElement.dataset.tema;
  return esIdTema(actual) ? actual : TEMA_POR_DEFECTO;
}

function suscribir(avisar: () => void) {
  // Si se elige otro tema en otra pestaña, esta también lo toma.
  const alCambiarEnOtraPestana = (evento: StorageEvent) => {
    if (evento.key === CLAVE_TEMA && esIdTema(evento.newValue)) {
      document.documentElement.dataset.tema = evento.newValue;
      avisar();
    }
  };
  window.addEventListener(EVENTO_TEMA, avisar);
  window.addEventListener("storage", alCambiarEnOtraPestana);
  return () => {
    window.removeEventListener(EVENTO_TEMA, avisar);
    window.removeEventListener("storage", alCambiarEnOtraPestana);
  };
}

/** Aplica el tema en el documento y lo guarda en este navegador. */
export function aplicarTema(id: IdTema) {
  document.documentElement.dataset.tema = id;
  try {
    localStorage.setItem(CLAVE_TEMA, id);
  } catch {
    // Sin almacenamiento (modo privado estricto): el tema vale solo para esta visita.
  }
  window.dispatchEvent(new Event(EVENTO_TEMA));
}

/** Tema activo. En el servidor y al hidratar vale el de por defecto; después, el del documento. */
export function useTema(): IdTema {
  return useSyncExternalStore(suscribir, leerTema, () => TEMA_POR_DEFECTO);
}

/** Miniatura del tema con sus colores reales, sin depender del tema activo. */
function MuestraTema({ tema }: { tema: Tema }) {
  return (
    <span
      aria-hidden="true"
      className="grid h-14 grid-cols-4 gap-1.5 rounded-xl border border-black/10 p-2"
      style={{ backgroundColor: tema.fondo }}
    >
      {tema.acentos.map((acento) => (
        <span
          key={acento.base}
          className="rounded-md"
          style={{
            backgroundImage: `linear-gradient(135deg, ${acento.base}, ${acento.degradado})`,
          }}
        />
      ))}
    </span>
  );
}

function OpcionesTema({ actual }: { actual: IdTema }) {
  const grupo = useId();
  return (
    <fieldset className="flex flex-col gap-3">
      <legend className="sr-only">Elegir un tema de colores</legend>
      <div className="grid gap-3 sm:grid-cols-2">
        {TEMAS.map((tema) => {
          const elegido = tema.id === actual;
          return (
            <label key={tema.id} className="group relative block cursor-pointer">
              <input
                type="radio"
                name={grupo}
                value={tema.id}
                checked={elegido}
                onChange={() => aplicarTema(tema.id)}
                className="peer sr-only"
              />
              <span
                className={cn(
                  "flex h-full flex-col gap-2 rounded-2xl border-2 bg-white p-3 text-foreground transition-[border-color,box-shadow,transform] duration-200 group-hover:-translate-y-0.5 group-hover:shadow-md",
                  "peer-focus-visible:outline-3 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                  elegido ? "border-primary shadow-md" : "border-border",
                )}
              >
                <MuestraTema tema={tema} />
                <span className="flex items-center justify-between gap-2">
                  <span className="text-lg font-bold">{tema.nombre}</span>
                  {elegido ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-primary px-2 py-0.5 text-sm font-bold text-primary-foreground">
                      <Check aria-hidden="true" className="size-4" />
                      En uso
                    </span>
                  ) : null}
                </span>
                <span className="text-base leading-snug text-muted-foreground">
                  {tema.inspiracion}
                </span>
              </span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}

type Variante = "barra" | "barra-compacta" | "pie";

// HeroUI pinta el botón con variables: el disparador queda «presionado» mientras el popover
// está abierto, así que se ajustan las tres para que el texto blanco siga legible.
const SOBRE_OSCURO =
  "text-white [--button-fg:#fff] [--button-bg-hover:rgb(255_255_255/0.1)] [--button-bg-pressed:rgb(255_255_255/0.16)]";

const CLASES_DISPARADOR: Record<Variante, string> = {
  barra: `h-12 w-full min-w-0 justify-start gap-3 rounded-xl px-3 text-base font-semibold ${SOBRE_OSCURO}`,
  "barra-compacta": `size-12 min-w-12 rounded-xl ${SOBRE_OSCURO}`,
  pie: `h-12 gap-2 rounded-lg px-3 text-lg font-semibold ${SOBRE_OSCURO}`,
};

/**
 * Selector del tema de colores: botón con un popover de HeroUI y un grupo de radios nativos
 * (cada opción muestra los colores reales del tema). El cambio se ve al instante y queda
 * guardado en este navegador.
 */
export function SelectorTema({
  variante,
  ubicacion = "top",
}: {
  variante: Variante;
  ubicacion?: "top" | "right bottom";
}) {
  const actual = useTema();
  const nombre = temaPorId(actual).nombre;
  const compacta = variante === "barra-compacta";

  return (
    <Popover>
      <Button
        variant="ghost"
        isIconOnly={compacta}
        aria-label={compacta ? `Tema de colores: ${nombre}` : undefined}
        className={CLASES_DISPARADOR[variante]}
      >
        <Palette aria-hidden="true" className="size-5 shrink-0" />
        {compacta ? null : (
          <span className="min-w-0 truncate">
            Tema: <span className="font-bold">{nombre}</span>
          </span>
        )}
      </Button>
      <Popover.Content placement={ubicacion} className="w-[min(92vw,34rem)]">
        <Popover.Dialog className="flex max-h-[min(80dvh,40rem)] flex-col gap-3 overflow-y-auto p-4">
          <Popover.Heading className="text-xl font-bold text-foreground">
            Tema de colores
          </Popover.Heading>
          <p className="text-base text-muted-foreground">
            Verde y oro siguen siendo la identidad del Colegio. El tema cambia el fondo y los
            colores de tarjetas, gráficos y etiquetas, y queda guardado en este navegador.
          </p>
          <OpcionesTema actual={actual} />
        </Popover.Dialog>
      </Popover.Content>
    </Popover>
  );
}
