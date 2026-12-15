import { Badge } from "@/components/ui/badge";

export function PaginaPendiente({
  etapa,
  titulo,
  resumen,
  tareas,
}: {
  etapa: string;
  titulo: string;
  resumen: string;
  tareas: readonly string[];
}) {
  return (
    <article className="mx-auto flex w-full max-w-3xl flex-col gap-6">
      <div className="flex flex-wrap items-center gap-3">
        {/* Etiqueta informativa (número de etapa): acento 1 del tema. */}
        <Badge
          variant="outline"
          className="h-auto min-h-8 border-acento-1-borde bg-acento-1-suave px-3 py-1 text-base text-acento-1-texto"
        >
          Etapa {etapa}
        </Badge>
        {/* «Pendiente» es un aviso: acento 4 del tema. */}
        <Badge
          variant="outline"
          className="h-auto min-h-8 border-acento-4-borde bg-acento-4-suave px-3 py-1 text-base text-acento-4-texto"
        >
          Pendiente
        </Badge>
      </div>
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">{titulo}</h1>
      <p>{resumen}</p>
      <section aria-labelledby="tareas-pendientes" className="flex flex-col gap-3">
        <h2 id="tareas-pendientes" className="text-xl font-bold md:text-2xl">
          Qué falta hacer
        </h2>
        <ul className="flex flex-col gap-3">
          {tareas.map((tarea) => (
            <li key={tarea} className="rounded-xl bg-card px-4 py-3 ring-1 ring-foreground/10">
              {tarea}
            </li>
          ))}
        </ul>
      </section>
    </article>
  );
}
