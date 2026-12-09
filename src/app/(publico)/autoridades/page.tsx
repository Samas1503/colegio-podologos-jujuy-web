import type { Metadata } from "next";
import { Suspense } from "react";
import {
  EsqueletoContenidosInstitucionales,
  ListadoContenidosInstitucionales,
} from "@/components/portal/contenidos-institucionales";
import { SITIO } from "@/config/sitio";

export const metadata: Metadata = {
  title: "Autoridades",
  description: `Autoridades del ${SITIO.nombre}, según lo publicado por la institución.`,
  openGraph: {
    title: "Autoridades",
    description: `Autoridades del ${SITIO.nombreCorto}.`,
  },
};

export default function Page() {
  return (
    <div className="flex flex-col gap-6 py-8">
      <header className="flex max-w-prose flex-col gap-3">
        <h1 className="text-3xl font-bold">Autoridades</h1>
        <p className="text-lg leading-relaxed text-muted-foreground">
          Integración de las autoridades del Colegio según el material que publica la institución.
        </p>
      </header>
      <Suspense fallback={<EsqueletoContenidosInstitucionales />}>
        <ListadoContenidosInstitucionales
          tipo="autoridad"
          textoError="No pudimos cargar las autoridades. Intente de nuevo en unos minutos."
          textoVacio="El Colegio todavía no publicó la integración de sus autoridades."
        />
      </Suspense>
    </div>
  );
}
