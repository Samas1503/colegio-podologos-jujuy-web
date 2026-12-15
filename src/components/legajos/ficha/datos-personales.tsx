import { ShieldAlert } from "lucide-react";
import type { DatosPersonales } from "@/lib/api/tipos";
import { formatearFecha } from "@/lib/formato";

/**
 * Datos personales internos del legajo (adenda, provisional: P-46). Solo se renderiza
 * para roles con `profesionales.leer_datos_personales` y si la API los devolvió.
 * Sin copiar al portapapeles ni registros en consola: el acceso lo audita el backend.
 */

function Campo({ termino, valor }: { termino: string; valor: string | null | undefined }) {
  return (
    <div className="flex flex-col gap-1">
      <dt className="text-base font-bold text-muted-foreground">{termino}</dt>
      <dd className="text-lg">{valor ?? "—"}</dd>
    </div>
  );
}

/** Las fechas de solo día se interpretan al mediodía UTC para no correrlas un día. */
function fechaDeSoloDia(valor: string | null): string | null {
  if (!valor) return null;
  const iso = valor.length === 10 ? `${valor}T12:00:00Z` : valor;
  return formatearFecha(iso);
}

export function DatosPersonalesLegajo({
  nombre,
  apellido,
  datos,
}: {
  nombre?: string | null;
  apellido?: string | null;
  datos: DatosPersonales;
}) {
  return (
    <section aria-labelledby="datos-personales" className="flex flex-col gap-4">
      <h2 id="datos-personales" className="text-2xl font-bold">
        Datos personales
      </h2>
      <p className="flex items-start gap-2 rounded-2xl border border-advertencia/40 bg-advertencia-fondo p-4 text-base text-advertencia">
        <ShieldAlert aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
        <span>Datos personales: uso interno del Colegio. El acceso queda registrado.</span>
      </p>
      <dl className="grid gap-x-8 gap-y-4 sm:grid-cols-2">
        <Campo termino="Nombre" valor={nombre} />
        <Campo termino="Apellido" valor={apellido} />
        <Campo termino="DNI" valor={datos.dni} />
        <Campo termino="Fecha de nacimiento" valor={fechaDeSoloDia(datos.fechaNacimiento)} />
        <Campo termino="Teléfono" valor={datos.telefono} />
        <Campo termino="Correo" valor={datos.email} />
        <Campo termino="Domicilio" valor={datos.domicilio} />
      </dl>
    </section>
  );
}
