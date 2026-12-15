"use client";

import dynamic from "next/dynamic";
import { HuellaPie } from "@/components/marca/huella-pie";

/**
 * El pie 3D girando, cargado solo en el navegador (three.js no entra al bundle
 * inicial ni al render del servidor). Mientras carga —o si WebGL no está
 * disponible— queda la huella del emblema como pieza decorativa equivalente.
 */
const EscenaPie = dynamic(() => import("./escena-pie").then((m) => m.EscenaPie), {
  ssr: false,
  loading: () => <PieEstatico />,
});

export function PieEstatico() {
  return (
    <div className="absolute inset-0 flex items-center justify-center" aria-hidden="true">
      <HuellaPie className="size-40 rotate-12 text-acento-1/25 md:size-56" />
    </div>
  );
}

export function PieGirando() {
  return <EscenaPie />;
}
