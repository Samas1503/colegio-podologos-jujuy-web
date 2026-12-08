import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Legislación",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="3"
      titulo="Legislación"
      resumen="Normas del ejercicio profesional, incluida la Ley 5784/13. El texto oficial lo aporta el Colegio."
      tareas={[
        "Publicar la legislación que indique el Colegio, con su fuente.",
        "No redactar ni resumir una norma como si fuera el texto oficial.",
      ]}
    />
  );
}
