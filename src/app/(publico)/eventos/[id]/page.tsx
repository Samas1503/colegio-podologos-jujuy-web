import type { Metadata } from "next";
import { Suspense } from "react";
import {
  DetalleCapacitacion,
  EsqueletoDetalle,
} from "@/components/capacitaciones/detalle-capacitacion";
import { metadatosCapacitacion } from "@/components/capacitaciones/metadatos";

export async function generateMetadata({ params }: PageProps<"/eventos/[id]">): Promise<Metadata> {
  const { id } = await params;
  return metadatosCapacitacion(id, "Evento del Colegio de Podólogos de Jujuy.");
}

async function Detalle({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return (
    <DetalleCapacitacion
      id={id}
      tipo="evento"
      seccion="eventos"
      textoError="No pudimos cargar el evento. Intente de nuevo en unos minutos."
    />
  );
}

export default function Page(props: PageProps<"/eventos/[id]">) {
  return (
    <Suspense fallback={<EsqueletoDetalle />}>
      <Detalle params={props.params} />
    </Suspense>
  );
}
