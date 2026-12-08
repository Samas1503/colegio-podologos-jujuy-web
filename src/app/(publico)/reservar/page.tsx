import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Reservar turno",
};

const pasos = [
  "Elegir el profesional.",
  "Elegir la prestación y ver cuánto dura.",
  "Elegir el día.",
  "Elegir un horario libre, de mañana o de tarde.",
  "Ingresar el DNI.",
  "Revisar el resumen y reservar.",
];

export default function Page() {
  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-8">
      <PaginaPendiente
        etapa="2"
        titulo="Reservar un turno"
        resumen="Reserva simple, pensada para el teléfono. La persona elige profesional, prestación, día y hora, y se identifica con el DNI. Todavía no hay turnos ni horarios."
        tareas={[
          "Mostrar solo horarios libres y sacar el horario en cuanto otra persona lo reserva.",
          "No permitir dos turnos en el mismo horario.",
          "Confirmar en pantalla y avisar por WhatsApp.",
          "Dejar confirmar, reprogramar o cancelar desde el recordatorio.",
        ]}
      />
      <section aria-labelledby="pasos-reserva" className="flex flex-col gap-3">
        <h2 id="pasos-reserva" className="text-2xl font-bold">
          Recorrido previsto
        </h2>
        <ol className="flex list-decimal flex-col gap-3 pl-6">
          {pasos.map((paso) => (
            <li key={paso}>{paso}</li>
          ))}
        </ol>
      </section>
    </div>
  );
}
