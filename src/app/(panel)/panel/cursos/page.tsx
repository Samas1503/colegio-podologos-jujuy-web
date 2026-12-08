import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Cursos y eventos",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="3"
      titulo="Publicar cursos y eventos"
      resumen="Secretaría o presidencia publican y corrigen capacitaciones y eventos sin ayuda técnica."
      tareas={[
        "Alta, modificación y baja del contenido público.",
        "Dejar visible que las capacitaciones alcanzan a matriculados de otras provincias.",
      ]}
    />
  );
}
