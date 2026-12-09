import Link from "next/link";
import type { ContenidoPublico } from "@/lib/api/tipos";
import { formatearRangoFechas, recortar, textoPlano } from "./formato-fechas";
import { InsigniaAbiertoOtrasProvincias } from "./insignia-abierto";

/** Rango de fechas con <time> semántico, o null si no hay fechas. */
export function FechasCapacitacion({ inicio, fin }: { inicio: string | null; fin: string | null }) {
  const rango = formatearRangoFechas(inicio, fin);
  if (!rango) return null;
  return (
    <p className="text-base text-muted-foreground">
      <time dateTime={inicio ?? fin ?? undefined}>{rango}</time>
    </p>
  );
}

/**
 * Tarjeta del listado público: título enlazado al detalle, fechas, insignia si corresponde
 * y una bajada en texto plano (sin Markdown crudo). Borde y espacio separan, sin sombras (etapa 0).
 */
export function TarjetaCapacitacion({
  contenido,
  seccion,
}: {
  contenido: ContenidoPublico;
  seccion: "cursos" | "eventos";
}) {
  const bajada = recortar(textoPlano(contenido.cuerpo));
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-border bg-card p-5">
      <h2 className="text-xl font-bold leading-snug">
        <Link href={`/${seccion}/${contenido.id}`} className="underline-offset-4 hover:underline">
          {contenido.titulo}
        </Link>
      </h2>
      <FechasCapacitacion inicio={contenido.inicio} fin={contenido.fin} />
      {contenido.abiertoOtrasProvincias ? <InsigniaAbiertoOtrasProvincias /> : null}
      {bajada ? <p className="text-lg leading-relaxed">{bajada}</p> : null}
    </li>
  );
}
