import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Agenda",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="2"
      titulo="Agenda del Colegio"
      resumen="Agenda única para reemplazar la superposición entre Geblix y Google Calendar. Vista del día, en el teléfono y en la computadora."
      tareas={[
        "Impedir dos turnos en el mismo horario.",
        "Mostrar hora, quién reservó y el estado del turno.",
        "Preparar horarios, bloqueos y recordatorios según el flujo de docs/ux-reserva-de-turnos.md.",
      ]}
    />
  );
}
