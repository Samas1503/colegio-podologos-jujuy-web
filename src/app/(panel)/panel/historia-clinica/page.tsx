import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Historia clínica",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="4"
      titulo="Historia clínica"
      resumen="El registro clínico lo usa el profesional con sus pacientes. Esta entrada del panel existe para la administración del Colegio y no abre historias ajenas."
      tareas={[
        "Definir si el Colegio administra algo más que el acceso del profesional.",
        "No mostrar una historia clínica a quien no sea el profesional autorizado.",
      ]}
    />
  );
}
