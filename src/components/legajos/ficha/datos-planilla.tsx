import type { EntradaDato, ValorEntrada } from "@/lib/legajos/datos";

function ValorPlanilla({ valor }: { valor: ValorEntrada }) {
  if (valor.tipo === "lista") {
    if (valor.items.length === 0) return <span>Sin dato</span>;
    return (
      <ul className="list-disc pl-6">
        {valor.items.map((item, i) => (
          <li key={i}>{item}</li>
        ))}
      </ul>
    );
  }
  if (valor.tipo === "subentradas") {
    if (valor.entradas.length === 0) return <span>Sin dato</span>;
    return (
      <dl className="flex flex-col gap-1 border-l-2 border-border pl-4">
        {valor.entradas.map((sub) => (
          <div key={sub.clave} className="flex flex-col gap-0.5">
            <dt className="text-base text-muted-foreground">{sub.etiqueta}</dt>
            <dd>
              <ValorPlanilla valor={sub.valor} />
            </dd>
          </div>
        ))}
      </dl>
    );
  }
  return <>{valor.texto}</>;
}

/** Lista de definiciones con los campos de planilla ya humanizados. */
export function DatosPlanilla({ entradas }: { entradas: EntradaDato[] }) {
  return (
    <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
      {entradas.map((entrada) => (
        <div key={entrada.clave} className="flex flex-col gap-1">
          <dt className="text-base font-bold text-muted-foreground">{entrada.etiqueta}</dt>
          <dd className="text-lg">
            <ValorPlanilla valor={entrada.valor} />
          </dd>
        </div>
      ))}
    </dl>
  );
}
