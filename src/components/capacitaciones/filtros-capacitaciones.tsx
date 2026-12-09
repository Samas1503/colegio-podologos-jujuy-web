import { Button } from "@/components/ui/button";

export type FiltrosCapacitacion = {
  abiertoOtrasProvincias: boolean;
  incluirTerminados: boolean;
};

/**
 * Filtros del listado como formulario GET: quedan en la URL y la búsqueda la hace el servidor.
 * «Solo abiertos a otras provincias» manda `abiertoOtrasProvincias=true`;
 * «Incluir terminados» manda `vigentes=false` (por defecto la API devuelve solo vigentes).
 */
export function FiltrosCapacitaciones({
  accion,
  filtros,
}: {
  accion: string;
  filtros: FiltrosCapacitacion;
}) {
  return (
    <form
      method="GET"
      action={accion}
      className="flex flex-col gap-4 rounded-xl border border-border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end sm:gap-6"
    >
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-base font-semibold">Filtros</legend>
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
          <label className="flex min-h-12 cursor-pointer items-center gap-3 text-lg">
            <input
              type="checkbox"
              name="abiertoOtrasProvincias"
              value="true"
              defaultChecked={filtros.abiertoOtrasProvincias}
              className="size-5 shrink-0 accent-primary"
            />
            Solo abiertos a otras provincias
          </label>
          <label className="flex min-h-12 cursor-pointer items-center gap-3 text-lg">
            <input
              type="checkbox"
              name="vigentes"
              value="false"
              defaultChecked={filtros.incluirTerminados}
              className="size-5 shrink-0 accent-primary"
            />
            Incluir terminados
          </label>
        </div>
      </fieldset>
      <Button type="submit" variant="outline">
        Aplicar filtros
      </Button>
    </form>
  );
}
