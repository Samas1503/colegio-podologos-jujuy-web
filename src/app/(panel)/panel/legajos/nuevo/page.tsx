import type { Metadata } from "next";
import { Suspense } from "react";
import { requerirPermiso } from "@/lib/auth/sesion";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { FormularioLegajo } from "@/components/legajos/formulario/formulario-legajo";
import { EsqueletoFormularioLegajo } from "@/components/legajos/formulario/esqueleto-formulario-legajo";

export const metadata: Metadata = {
  title: "Nuevo legajo",
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Nuevo legajo</h1>
      <Suspense fallback={<EsqueletoFormularioLegajo />}>
        <SeccionNuevoLegajo />
      </Suspense>
    </div>
  );
}

async function SeccionNuevoLegajo() {
  const acceso = await requerirPermiso("profesionales.crear", "/panel/legajos/nuevo");
  if (acceso.estado !== "permitido") return <EstadoSinPermiso />;
  return <FormularioLegajo modo="nuevo" />;
}
