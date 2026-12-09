import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DetalleCapacitacion,
  EsqueletoDetalle,
} from "@/components/capacitaciones/detalle-capacitacion";
import { metadatosCapacitacion } from "@/components/capacitaciones/metadatos";

export async function generateMetadata({ params }: PageProps<"/cursos/[id]">): Promise<Metadata> {
  const { id } = await params;
  return metadatosCapacitacion(id, "Curso o capacitación del Colegio de Podólogos de Jujuy.");
}

async function Detalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <DetalleCapacitacion
      id={id}
      tipo="curso"
      seccion="cursos"
      textoError="No pudimos cargar el curso. Intente de nuevo en unos minutos."
    />
  );
}

export default function Page(props: PageProps<"/cursos/[id]">) {
  return (
    <Suspense fallback={<EsqueletoDetalle />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}
