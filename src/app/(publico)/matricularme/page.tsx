import type { Metadata } from "next";
import { Suspense } from "react";
import { FormularioSolicitudMatriculacion } from "@/components/matriculacion/formulario-solicitud";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Solicitar matriculación",
  description:
    "Formulario público para iniciar la solicitud de matriculación en el Colegio de Podólogos de la Provincia de Jujuy.",
  robots: { index: false },
};

/**
 * `/matricularme` (H-3.13): formulario público sin cuenta. Los datos se usan solo
 * para gestionar la matriculación; no hay DNI, archivos ni consulta de estado.
 */
export default function Page() {
  return (
    <div className="tarjeta-flotante relative overflow-hidden p-5 md:p-8">
      <div
        aria-hidden="true"
        className="halo-acento absolute -top-32 -right-24 size-96 bg-acento-2-borde/45"
      />
      <div className="relative mx-auto flex w-full max-w-2xl flex-col gap-6">
        <header className="flex flex-col gap-3">
          <p className="text-sm font-bold tracking-[0.22em] text-acento-2-texto uppercase">
            Recién egresados
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Solicitar matriculación
          </h1>
          <p className="text-lg text-muted-foreground">
            Complete estos datos para iniciar su solicitud. Los datos que envía se usan solo para
            gestionar su matriculación en el Colegio.
          </p>
        </header>
        <Suspense
          fallback={
            <div className="flex flex-col gap-4" aria-hidden="true">
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-12 w-full rounded-lg" />
              <Skeleton className="h-40 w-full rounded-xl" />
            </div>
          }
        >
          <FormularioSolicitudMatriculacion />
        </Suspense>
      </div>
    </div>
  );
}
