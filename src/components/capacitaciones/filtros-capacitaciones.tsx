import { Button, Checkbox } from "@heroui/react";

export type FiltrosCapacitacion = {
  abiertoOtrasProvincias: boolean;
  incluirTerminados: boolean;
};

const CONTROL_CHECKBOX =
  "size-6 border-2 border-input group-data-[selected=true]:border-transparent " +
  "group-data-[selected=true]:bg-primary";

/**
 * Filtros del listado como formulario GET: quedan en la URL y la búsqueda la hace el servidor.
 * «Solo abiertos a otras provincias» manda `abiertoOtrasProvincias=true`;
 * «Incluir terminados» manda `vigentes=false` (por defecto la API devuelve solo vigentes).
 * Los Checkbox de HeroUI llevan `name`/`value`: al enviar el form el navegador incluye
 * los marcados, igual que un checkbox nativo. Cada fila es un objetivo táctil de 48px.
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
      className="flex flex-col gap-4 rounded-2xl border border-border bg-card p-4 sm:flex-row sm:flex-wrap sm:items-end sm:gap-6"
    >
      <fieldset className="flex flex-col gap-3">
        <legend className="mb-2 text-base font-semibold">Filtros</legend>
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-6">
          <Checkbox
            className="group min-h-12 items-center"
            name="abiertoOtrasProvincias"
            value="true"
            defaultSelected={filtros.abiertoOtrasProvincias}
          >
            <Checkbox.Content>
              <Checkbox.Control className={CONTROL_CHECKBOX}>
                <Checkbox.Indicator className="size-4 text-primary-foreground" />
              </Checkbox.Control>
              <span className="text-lg">Solo abiertos a otras provincias</span>
            </Checkbox.Content>
          </Checkbox>
          <Checkbox
            className="group min-h-12 items-center"
            name="vigentes"
            value="false"
            defaultSelected={filtros.incluirTerminados}
          >
            <Checkbox.Content>
              <Checkbox.Control className={CONTROL_CHECKBOX}>
                <Checkbox.Indicator className="size-4 text-primary-foreground" />
              </Checkbox.Control>
              <span className="text-lg">Incluir terminados</span>
            </Checkbox.Content>
          </Checkbox>
        </div>
      </fieldset>
      <Button
        type="submit"
        className="h-12 bg-primary px-5 text-lg text-primary-foreground hover:bg-primary/90"
      >
        Aplicar filtros
      </Button>
    </form>
  );
}
