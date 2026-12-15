import type { Metadata } from "next";
import { Suspense } from "react";
import {
  EsqueletoContenidosInstitucionales,
  ListadoContenidosInstitucionales,
} from "@/components/portal/contenidos-institucionales";
import { SITIO } from "@/config/sitio";

export const metadata: Metadata = {
  title: "Legislación",
  description: `Normas del ejercicio de la podología en la Provincia de Jujuy, publicadas por el ${SITIO.nombreCorto} con su fuente.`,
  openGraph: {
    title: "Legislación",
    description: "Normas del ejercicio profesional de la podología en Jujuy, con su fuente.",
  },
};

export default function Page() {
  return (
    <div className="tarjeta-flotante flex flex-col gap-6 p-5 md:p-8">
      <header className="flex max-w-prose flex-col gap-3">
        <p className="text-sm font-bold tracking-[0.22em] text-acento-3-texto uppercase">Normas</p>
        <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">Legislación</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          Normas del ejercicio profesional publicadas por el Colegio. Cuando la norma tiene una
          fuente oficial, el enlace aparece dentro del texto.
        </p>
      </header>
      <Suspense fallback={<EsqueletoContenidosInstitucionales />}>
        <ListadoContenidosInstitucionales
          tipo="legislacion"
          textoError="No pudimos cargar la legislación. Intente de nuevo en unos minutos."
          textoVacio="El Colegio todavía no publicó las normas de esta sección."
        />
      </Suspense>
    </div>
  );
}
