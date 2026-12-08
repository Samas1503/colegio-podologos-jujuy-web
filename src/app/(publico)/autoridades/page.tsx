import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Autoridades",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="3"
      titulo="Autoridades"
      resumen="Página institucional de la comisión y las autoridades. El contenido lo actualiza secretaría o presidencia."
      tareas={[
        "Publicar los cargos que el Colegio confirme.",
        "No inventar nombres ni mandatos: salen de la documentación que entregue el Colegio.",
      ]}
    />
  );
}
