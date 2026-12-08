import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Eventos",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="3"
      titulo="Eventos"
      resumen="Actividades del Colegio distintas de un curso. La carga la hacen secretaría o presidencia."
      tareas={[
        "Publicar fecha, lugar y una descripción corta en español claro.",
        "Separar el evento de la inscripción a un curso, si el Colegio los distingue.",
      ]}
    />
  );
}
