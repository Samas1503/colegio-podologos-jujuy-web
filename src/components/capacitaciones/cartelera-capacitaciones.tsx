"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Chip } from "@heroui/react";
import { ArrowRight, CalendarDays, Check, PlayCircle, Search, X } from "lucide-react";
import type { ContenidoPublico } from "@/lib/api/tipos";
import { CLASES_ACENTO, type NumeroAcento } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
  estadoActividad,
  formatearRangoFechas,
  partesDiaMes,
  rangoHorario,
  recortar,
  textoPlano,
  type EstadoActividad,
} from "./formato-fechas";
import { PortadaCapacitacion } from "./portada-capacitacion";
import { InsigniasCapacitacion } from "./tarjeta-capacitacion";
import { BotonAgregarCalendario, BotonCompartir } from "./acciones-capacitacion";

type FiltroEstado = "todas" | EstadoActividad;

const ORDEN_ESTADO: Record<EstadoActividad, number> = {
  "en-curso": 0,
  proxima: 1,
  terminada: 2,
};

const OPCIONES_ESTADO: { id: FiltroEstado; etiqueta: string }[] = [
  { id: "todas", etiqueta: "Todas" },
  { id: "proxima", etiqueta: "Próximas" },
  { id: "en-curso", etiqueta: "En curso" },
  { id: "terminada", etiqueta: "Terminadas" },
];

/** Clases por acento que necesita Tailwind escritas completas (sección → acento del tema). */
const BORDE_HOVER: Record<NumeroAcento, string> = {
  1: "hover:border-acento-1-borde",
  2: "hover:border-acento-2-borde",
  3: "hover:border-acento-3-borde",
  4: "hover:border-acento-4-borde",
};
const SELECCION: Record<NumeroAcento, string> = {
  1: "border-acento-1-borde ring-2 ring-acento-1-borde",
  2: "border-acento-2-borde ring-2 ring-acento-2-borde",
  3: "border-acento-3-borde ring-2 ring-acento-3-borde",
  4: "border-acento-4-borde ring-2 ring-acento-4-borde",
};

/** Búsqueda sin tildes ni mayúsculas: «podologia» encuentra «Podología». */
function normalizar(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

const esEscritorio = () =>
  typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches;

const estadoDe = (contenido: ContenidoPublico, ahora: number) =>
  estadoActividad(contenido.inicio, contenido.fin, ahora);

/** Chip de estado de la tarjeta: «En curso» y «Terminada» llevan color + texto. */
function InsigniaEstado({ estado }: { estado: EstadoActividad }) {
  if (estado === "en-curso") {
    return (
      <Chip color="success" variant="soft" className="min-h-8 text-base">
        <PlayCircle data-icon="inline-start" aria-hidden="true" className="size-4" />
        En curso
      </Chip>
    );
  }
  if (estado === "terminada") {
    return (
      <Chip variant="soft" className="min-h-8 text-base">
        Terminada
      </Chip>
    );
  }
  return null;
}

/** Bloque de fecha flotante sobre la portada: día grande y mes corto con el acento de la sección. */
function ChipFecha({ inicio, acento }: { inicio: string | null; acento: NumeroAcento }) {
  const partes = inicio ? partesDiaMes(inicio) : null;
  return (
    <span
      className={cn(
        "flex flex-col items-center rounded-lg px-3 py-2 text-center shadow-md",
        CLASES_ACENTO[acento].base,
      )}
    >
      {partes ? (
        <>
          <span className="text-2xl font-bold leading-none cifra">{partes.dia}</span>
          <span className="text-xs font-bold tracking-wide">{partes.mes}</span>
        </>
      ) : (
        <CalendarDays aria-hidden="true" className="size-6" />
      )}
    </span>
  );
}

function FechaYHora({ contenido }: { contenido: ContenidoPublico }) {
  const rango = formatearRangoFechas(contenido.inicio, contenido.fin);
  const horario = rangoHorario(contenido.inicio, contenido.fin);
  if (!rango && !horario) {
    return <p className="text-base text-muted-foreground">Fecha a confirmar</p>;
  }
  return (
    <p className="text-base text-muted-foreground">
      {rango ? (
        <time dateTime={contenido.inicio ?? contenido.fin ?? undefined}>{rango}</time>
      ) : null}
      {rango && horario ? " · " : null}
      {horario ? <span className="font-semibold text-foreground">{horario}</span> : null}
    </p>
  );
}

/**
 * Tarjeta de la cartelera. Es un botón de envío dentro de un formulario GET al
 * detalle: sin JavaScript (o en pantallas chicas) navega al detalle; en escritorio
 * con JS el clic se intercepta y la actividad se elige para el panel lateral
 * (`aria-pressed` marca la elegida). Teclado: es un botón real, Enter/Espacio sirven.
 */
function TarjetaCartelera({
  contenido,
  seccion,
  acento,
  ahora,
  seleccionada,
  destacada = false,
  onElegir,
}: {
  contenido: ContenidoPublico;
  seccion: "cursos" | "eventos";
  acento: NumeroAcento;
  /** Instantánea del servidor: clasifica el estado igual en SSR y en el cliente. */
  ahora: number;
  seleccionada: boolean;
  /** Variante grande de la actividad destacada (portada a un costado en escritorio). */
  destacada?: boolean;
  onElegir: (evento: React.MouseEvent<HTMLButtonElement>) => void;
}) {
  const estado = estadoDe(contenido, ahora);
  const bajada = recortar(textoPlano(contenido.cuerpo), destacada ? 220 : 160);
  return (
    <form method="GET" action={`/${seccion}/${contenido.id}`} className="h-full">
      <button
        type="submit"
        aria-pressed={seleccionada}
        onClick={onElegir}
        className={cn(
          "group flex h-full w-full overflow-hidden rounded-2xl border border-border bg-card text-left shadow-sm outline-none transition-shadow",
          "focus-visible:ring-3 focus-visible:ring-ring/50",
          destacada ? "flex-col lg:flex-row" : "flex-col",
          BORDE_HOVER[acento],
          "hover:shadow-md",
          seleccionada ? SELECCION[acento] : null,
        )}
      >
        <div className={cn("relative shrink-0", destacada ? "lg:w-2/5" : null)}>
          <PortadaCapacitacion
            contenido={contenido}
            className={cn("w-full", destacada ? "h-52 lg:h-full" : "h-44")}
          />
          <span className="absolute bottom-3 left-3">
            <ChipFecha inicio={contenido.inicio} acento={acento} />
          </span>
          {seleccionada ? (
            <span
              className={cn(
                "absolute right-3 top-3 hidden items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold shadow-md lg:inline-flex",
                CLASES_ACENTO[acento].base,
              )}
            >
              <Check aria-hidden="true" className="size-4" />
              Viendo
            </span>
          ) : null}
        </div>
        <div className={cn("flex min-w-0 flex-1 flex-col gap-2", destacada ? "p-5 lg:p-6" : "p-4")}>
          <div className="flex flex-wrap items-center gap-2">
            <InsigniaEstado estado={estado} />
            <InsigniasCapacitacion contenido={contenido} />
          </div>
          <h3
            className={cn(
              "font-bold leading-snug underline-offset-4 group-hover:underline",
              destacada ? "text-2xl" : "text-xl",
            )}
          >
            {contenido.titulo}
          </h3>
          <FechaYHora contenido={contenido} />
          {bajada ? <p className="text-base leading-relaxed">{bajada}</p> : null}
        </div>
      </button>
    </form>
  );
}

/**
 * Panel lateral sticky (solo escritorio): resumen de la actividad elegida con las
 * acciones. `aria-live` anuncia el cambio de selección; el foco queda en la tarjeta.
 */
function PanelDetalle({
  contenido,
  seccion,
  ahora,
}: {
  contenido: ContenidoPublico | null;
  seccion: "cursos" | "eventos";
  ahora: number;
}) {
  return (
    <aside
      aria-label="Resumen de la actividad elegida"
      className="hidden w-80 shrink-0 lg:block xl:w-96"
    >
      <div className="sticky top-6 rounded-2xl border border-border bg-card p-5 shadow-sm">
        {contenido ? (
          <div aria-live="polite" className="flex flex-col gap-3">
            <PortadaCapacitacion
              contenido={contenido}
              className="h-44 w-full rounded-xl border border-border"
            />
            <div className="flex flex-wrap items-center gap-2">
              <InsigniaEstado estado={estadoDe(contenido, ahora)} />
              <InsigniasCapacitacion contenido={contenido} />
            </div>
            <h3 className="text-2xl font-bold leading-snug">{contenido.titulo}</h3>
            <FechaYHora contenido={contenido} />
            {textoPlano(contenido.cuerpo) ? (
              <p className="text-base leading-relaxed">
                {recortar(textoPlano(contenido.cuerpo), 220)}
              </p>
            ) : null}
            <div className="mt-2 flex flex-col gap-3">
              <BotonAgregarCalendario contenido={contenido} seccion={seccion} />
              <BotonCompartir titulo={contenido.titulo} seccion={seccion} id={contenido.id} />
              <Button asChild>
                <Link href={`/${seccion}/${contenido.id}`}>
                  Ver detalle completo
                  <ArrowRight aria-hidden="true" data-icon="inline-end" />
                </Link>
              </Button>
            </div>
          </div>
        ) : (
          <p className="text-base text-muted-foreground">
            Elegí una actividad de la cartelera para ver el resumen acá.
          </p>
        )}
      </div>
    </aside>
  );
}

/**
 * Cartelera pública de cursos o eventos (referencia «Find Events»): buscador sobre
 * lo ya publicado, chips por estado, actividad destacada con portada, grilla de
 * tarjetas con portada y panel lateral con el detalle resumido en escritorio.
 * Todo el refinamiento es del lado del cliente: el HTML inicial ya trae el listado
 * completo del servidor, así que sin JavaScript se ve todo y cada tarjeta navega al
 * detalle por el formulario GET. `ahora` viene fijado del servidor (misma cifra en
 * ambos lados: no hay desajuste de hidratación).
 */
export function CarteleraCapacitaciones({
  contenidos,
  ahora,
  seccion,
}: {
  contenidos: ContenidoPublico[];
  /** Instantánea del servidor (`ahoraMs` tras `connection()`): clasifica los estados. */
  ahora: number;
  seccion: "cursos" | "eventos";
}) {
  const acento: NumeroAcento = seccion === "cursos" ? 1 : 2;
  const clases = CLASES_ACENTO[acento];
  const [consulta, setConsulta] = useState("");
  const [filtroEstado, setFiltroEstado] = useState<FiltroEstado>("todas");
  const [elegidaId, setElegidaId] = useState<string | null>(null);

  // La búsqueda mira título y bajada de lo ya cargado: la API pública no tiene `q`.
  const porTexto = useMemo(() => {
    const q = normalizar(consulta.trim());
    if (!q) return contenidos;
    return contenidos.filter(
      (c) => normalizar(c.titulo).includes(q) || normalizar(textoPlano(c.cuerpo)).includes(q),
    );
  }, [contenidos, consulta]);

  const conteos = useMemo(() => {
    const totales: Record<EstadoActividad, number> = {
      "en-curso": 0,
      proxima: 0,
      terminada: 0,
    };
    for (const c of porTexto) totales[estadoDe(c, ahora)] += 1;
    return totales;
  }, [porTexto, ahora]);

  const filtradas = useMemo(() => {
    const lista = porTexto.filter(
      (c) => filtroEstado === "todas" || estadoDe(c, ahora) === filtroEstado,
    );
    return lista.sort((a, b) => {
      const ea = estadoDe(a, ahora);
      const eb = estadoDe(b, ahora);
      if (ORDEN_ESTADO[ea] !== ORDEN_ESTADO[eb]) return ORDEN_ESTADO[ea] - ORDEN_ESTADO[eb];
      const ia = a.inicio ? Date.parse(a.inicio) : 0;
      const ib = b.inicio ? Date.parse(b.inicio) : 0;
      // En curso y próximas: la más cercana primero. Terminadas: la más reciente primero.
      return ea === "terminada" ? ib - ia : ia - ib;
    });
  }, [porTexto, filtroEstado, ahora]);

  // Destacada: la primera en curso, o la próxima más cercana (la lista ya viene ordenada).
  const destacada =
    filtradas.find((c) => estadoDe(c, ahora) === "en-curso") ??
    filtradas.find((c) => estadoDe(c, ahora) === "proxima") ??
    null;
  const resto = destacada ? filtradas.filter((c) => c.id !== destacada.id) : filtradas;
  const elegida = filtradas.find((c) => c.id === elegidaId) ?? destacada ?? filtradas[0] ?? null;

  const elegir = (contenido: ContenidoPublico) => (evento: React.MouseEvent<HTMLButtonElement>) => {
    // En pantallas chicas el botón envía el formulario GET y navega al detalle;
    // en escritorio se intercepta y la actividad queda elegida en el panel.
    if (esEscritorio()) {
      evento.preventDefault();
      setElegidaId(contenido.id);
    }
  };

  const sinResultados = filtradas.length === 0;

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <label htmlFor="buscar-actividad" className="text-lg font-bold">
          Buscar
        </label>
        <div className="relative">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-muted-foreground"
          />
          <input
            id="buscar-actividad"
            type="search"
            value={consulta}
            onChange={(evento) => setConsulta(evento.target.value)}
            aria-describedby="ayuda-buscar"
            placeholder={seccion === "cursos" ? "Nombre del curso" : "Nombre del evento"}
            className="h-14 w-full rounded-2xl border border-input bg-card pl-12 pr-14 text-lg outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
          />
          {consulta ? (
            <button
              type="button"
              onClick={() => setConsulta("")}
              aria-label="Limpiar búsqueda"
              className="absolute right-2 top-1/2 flex size-11 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground outline-none hover:bg-muted focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <X aria-hidden="true" className="size-5" />
            </button>
          ) : null}
        </div>
        <p id="ayuda-buscar" className="text-base text-muted-foreground">
          Busca por título o descripción dentro de lo publicado en esta página.
        </p>
      </div>

      <div
        role="group"
        aria-label="Filtrar por estado de la actividad"
        className="flex flex-wrap items-center gap-2"
      >
        {OPCIONES_ESTADO.map((opcion) => {
          const activa = filtroEstado === opcion.id;
          const cantidad = opcion.id === "todas" ? porTexto.length : conteos[opcion.id];
          return (
            <button
              key={opcion.id}
              type="button"
              aria-pressed={activa}
              onClick={() => setFiltroEstado(opcion.id)}
              className={cn(
                "min-h-12 rounded-full border px-5 text-lg font-bold outline-none transition-colors focus-visible:ring-3 focus-visible:ring-ring/50",
                activa
                  ? cn("border-transparent", clases.base)
                  : "border-border bg-card text-muted-foreground hover:bg-muted",
              )}
            >
              {opcion.etiqueta} ({cantidad})
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-6 lg:flex-row lg:items-start">
        <div className="flex min-w-0 flex-1 flex-col gap-6">
          {destacada ? (
            <section aria-labelledby="titulo-destacada" className="flex flex-col gap-3">
              <h2 id="titulo-destacada" className="text-2xl font-bold">
                Destacada
              </h2>
              <TarjetaCartelera
                contenido={destacada}
                seccion={seccion}
                acento={acento}
                ahora={ahora}
                seleccionada={elegida?.id === destacada.id}
                destacada
                onElegir={elegir(destacada)}
              />
            </section>
          ) : null}

          {resto.length > 0 ? (
            <ul className="grid gap-5 sm:grid-cols-2">
              {resto.map((contenido) => (
                <li key={contenido.id} className="h-full">
                  <TarjetaCartelera
                    contenido={contenido}
                    seccion={seccion}
                    acento={acento}
                    ahora={ahora}
                    seleccionada={elegida?.id === contenido.id}
                    onElegir={elegir(contenido)}
                  />
                </li>
              ))}
            </ul>
          ) : null}

          {sinResultados ? (
            <div className="flex flex-col items-start gap-3 rounded-2xl border border-dashed border-input bg-card p-6">
              <p className="text-lg font-bold">No hay actividades que coincidan.</p>
              <p className="text-base text-muted-foreground">
                {filtroEstado === "terminada" && conteos.terminada === 0
                  ? "Para ver las actividades que ya pasaron, marque «Incluir terminados» en los filtros de arriba y aplique."
                  : "Pruebe con otro texto o cambie el filtro de estado."}
              </p>
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  setConsulta("");
                  setFiltroEstado("todas");
                }}
              >
                Ver todas las actividades
              </Button>
            </div>
          ) : null}
        </div>

        <PanelDetalle contenido={elegida} seccion={seccion} ahora={ahora} />
      </div>
    </div>
  );
}
