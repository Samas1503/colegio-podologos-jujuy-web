import type { Metadata } from "next";
import { requerirPermiso } from "@/lib/auth/sesion";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { FormularioSugerencia } from "@/components/sugerencias/formulario-sugerencia";

export const metadata: Metadata = {
  title: "Quejas y sugerencias",
};

/**
 * `/profesional/sugerencias` (anexo RN-3Q): envío a la comisión directiva.
 * Solo envío: el profesional no lee el buzón ni las respuestas en el sistema.
 */
export default async function Page() {
  const acceso = await requerirPermiso("sugerencias.registrar", "/profesional/sugerencias");
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Quejas y sugerencias</h1>
        <p className="text-lg text-muted-foreground">
          Envíe una queja o una sugerencia a la comisión directiva del Colegio.
        </p>
      </div>
      <FormularioSugerencia />
    </div>
  );
}
