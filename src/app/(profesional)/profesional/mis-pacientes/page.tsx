import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Mis pacientes",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="4"
      titulo="Mis pacientes"
      resumen="Historia clínica digital con ficha gráfica de la zona afectada, en la línea de la ficha que usan los odontólogos. Se incorpora de a poco."
      tareas={[
        "Crear y consultar la historia de los propios pacientes.",
        "Guardar en la historia la zona marcada en la ficha gráfica.",
        "Identificar al paciente con su foto y su teléfono, como se pidió en la reunión.",
        "Impedir que otro profesional abra esas historias.",
      ]}
    />
  );
}
