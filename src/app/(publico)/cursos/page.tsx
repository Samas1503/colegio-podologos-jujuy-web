import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Cursos",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="3"
      titulo="Cursos y capacitaciones"
      resumen="Capacitaciones del Colegio, abiertas a matriculados de Jujuy y de otras provincias. Todavía no hay publicaciones."
      tareas={[
        "Listar las capacitaciones que carguen secretaría o presidencia.",
        "Dejar claro que pueden participar matriculados de otras provincias.",
        "Permitir publicar y modificar sin ayuda técnica.",
      ]}
    />
  );
}
