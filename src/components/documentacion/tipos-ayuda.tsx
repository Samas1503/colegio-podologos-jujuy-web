import type { TipoDocumento } from "@/lib/api/tipos";

/**
 * Ayuda breve de solo lectura: qué piezas pide el Colegio y cuáles son obligatorias.
 * La administración de tipos de documento queda para una etapa posterior.
 */
export function TiposDocumentoAyuda({ tipos }: { tipos: TipoDocumento[] }) {
  const obligatorios = tipos.filter((t) => t.obligatorio);
  const opcionales = tipos.filter((t) => !t.obligatorio);

  return (
    <section
      aria-labelledby="titulo-tipos-documento"
      className="flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-sm"
    >
      <h2 id="titulo-tipos-documento" className="text-xl font-bold">
        Documentación que pide el Colegio
      </h2>
      {obligatorios.length > 0 ? (
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-bold">Obligatoria</h3>
          <ul className="list-disc pl-6 text-lg">
            {obligatorios.map((tipo) => (
              <li key={tipo.id}>{tipo.nombre}</li>
            ))}
          </ul>
        </div>
      ) : null}
      {opcionales.length > 0 ? (
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-bold">Opcional</h3>
          <ul className="list-disc pl-6 text-lg">
            {opcionales.map((tipo) => (
              <li key={tipo.id}>{tipo.nombre}</li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}
