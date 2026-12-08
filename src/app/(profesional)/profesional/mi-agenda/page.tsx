import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Mi agenda",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="2"
      titulo="Mi agenda"
      resumen="El profesional ve enseguida quién pidió el turno y para qué día y hora. Tiene que poder usarse desde el teléfono durante la atención."
      tareas={[
        "Listar los turnos del día con la persona que reservó.",
        "Reflejar el turno en el Google Calendar configurado.",
        "Enterarse al momento si la persona confirma, reprograma o cancela.",
      ]}
    />
  );
}
