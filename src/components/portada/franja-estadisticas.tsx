import Link from "next/link";
import { CalendarDays, Scale, ShieldCheck, UserCheck } from "lucide-react";
import { ZonaCargando } from "@/components/estados/zona-cargando";
import { Skeleton } from "@/components/ui/skeleton";
import { contenidosPublicos, padronPublico } from "@/lib/api/publico-servidor";
import type { Pagina } from "@/lib/api/tipos";
import { SITIO } from "@/config/sitio";
import { cn } from "@/lib/utils";

const LIMITE_PAGINA = 100;
/** Tope de páginas pedidas para el conteo: el número mostrado nunca es inventado. */
const MAX_PAGINAS = 20;

/**
 * El padrón y los contenidos públicos se paginan por cursor y el contrato no trae
 * `total`: para la cifra se recorren las páginas con un tope defensivo. Si se llega
 * al tope se muestra «N+», siempre menor o igual al total real.
 */
async function contarPaginas<F>(
  pedir: (filtros: F) => Promise<Pagina<unknown>>,
  filtros: F,
): Promise<{ total: number; topeAlcanzado: boolean }> {
  let total = 0;
  let cursor: string | null = null;
  for (let i = 0; i < MAX_PAGINAS; i += 1) {
    const pagina = await pedir({
      ...filtros,
      limite: LIMITE_PAGINA,
      ...(cursor ? { cursor } : {}),
    });
    total += pagina.datos.length;
    cursor = pagina.siguienteCursor;
    if (!cursor) return { total, topeAlcanzado: false };
  }
  return { total, topeAlcanzado: true };
}

const formatoNumero = new Intl.NumberFormat("es-AR");

/** Cifra grande estilo referencia, o nada cuando la API no respondió. */
function Cifra({ valor, mas }: { valor: number | null; mas: boolean }) {
  if (valor === null) return null;
  return (
    <span className="cifra text-4xl font-bold tracking-tight text-primary md:text-5xl">
      {formatoNumero.format(valor)}
      {mas ? "+" : ""}
    </span>
  );
}

/** Dato simbólico (no es una cifra medida): «Gratuita», «Ley 5784/18». */
function DatoSimbolico({ texto }: { texto: string }) {
  return (
    <span className="cifra text-3xl font-bold tracking-tight text-primary md:text-4xl">
      {texto}
    </span>
  );
}

function Tile({
  href,
  icono: Icono,
  superior,
  etiqueta,
}: {
  href: string;
  icono: typeof UserCheck;
  superior: React.ReactNode;
  etiqueta: string;
}) {
  return (
    <li className="min-w-0">
      <Link
        href={href}
        className="group flex h-full min-h-32 flex-col items-center justify-center gap-1.5 bg-card px-3 py-5 text-center transition-colors hover:bg-muted/70 md:py-6"
      >
        <Icono aria-hidden="true" className="size-5 text-muted-foreground md:size-6" />
        <span className="transition-transform group-hover:-translate-y-0.5">{superior}</span>
        <span className="text-sm leading-snug font-semibold text-muted-foreground md:text-base">
          {etiqueta}
        </span>
      </Link>
    </li>
  );
}

/** Skeleton con la forma final de la franja, dentro del mismo marco que el contenido. */
export function EsqueletoEstadisticas() {
  return (
    <div className="rounded-3xl border border-border/60 bg-card p-3 shadow-2xl shadow-verde-950/10 md:p-4">
      <ZonaCargando etiqueta="Cargando las cifras del Colegio…">
        <div className="grid grid-cols-2 gap-2 lg:grid-cols-4">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="flex flex-col items-center gap-2 rounded-2xl px-3 py-6">
              <Skeleton className="size-6 rounded-full" />
              <Skeleton className="h-10 w-20 rounded-lg" />
              <Skeleton className="h-4 w-28 rounded" />
            </div>
          ))}
        </div>
      </ZonaCargando>
    </div>
  );
}

/**
 * Franja de cifras que se superpone al borde inferior del hero. Datos reales del
 * padrón y de las actividades publicadas; las dos fichas simbólicas (verificación
 * gratuita y ley de creación) no inventan números. Si la API falla se ocultan las
 * cifras y quedan las fichas con su enlace: la portada nunca se rompe.
 */
export async function FranjaEstadisticas() {
  let habilitados: { total: number; topeAlcanzado: boolean } | null = null;
  let actividades: { total: number; topeAlcanzado: boolean } | null = null;
  try {
    habilitados = await contarPaginas((f) => padronPublico(f), {});
  } catch {
    habilitados = null;
  }
  try {
    const [cursos, eventos] = await Promise.all([
      contarPaginas((f) => contenidosPublicos({ tipo: "curso", ...f }), {}),
      contarPaginas((f) => contenidosPublicos({ tipo: "evento", ...f }), {}),
    ]);
    actividades = {
      total: cursos.total + eventos.total,
      topeAlcanzado: cursos.topeAlcanzado || eventos.topeAlcanzado,
    };
  } catch {
    actividades = null;
  }

  return (
    <div
      className={cn(
        "animacion-entrada rounded-3xl border border-border/60 bg-card/95 p-2 shadow-2xl shadow-verde-950/15 backdrop-blur md:p-3",
        "[animation-delay:.15s]",
      )}
    >
      <ul className="grid grid-cols-2 gap-px overflow-hidden rounded-2xl bg-border/60 lg:grid-cols-4">
        <Tile
          href="/padron"
          icono={UserCheck}
          superior={
            <Cifra valor={habilitados?.total ?? null} mas={habilitados?.topeAlcanzado ?? false} />
          }
          etiqueta="Profesionales habilitados"
        />
        <Tile
          href="/cursos"
          icono={CalendarDays}
          superior={
            <Cifra valor={actividades?.total ?? null} mas={actividades?.topeAlcanzado ?? false} />
          }
          etiqueta="Actividades publicadas"
        />
        <Tile
          href="/verificar"
          icono={ShieldCheck}
          superior={<DatoSimbolico texto="Gratuita" />}
          etiqueta="Verificación de matrícula"
        />
        <Tile
          href="/legislacion"
          icono={Scale}
          superior={<DatoSimbolico texto={SITIO.ley} />}
          etiqueta="Marco normativo"
        />
      </ul>
    </div>
  );
}
