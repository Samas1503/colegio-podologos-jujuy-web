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
    <div className="flex flex-col gap-6 py-8">
      <header className="flex max-w-prose flex-col gap-3">
        <h1 className="text-3xl font-bold">Legislación</h1>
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
