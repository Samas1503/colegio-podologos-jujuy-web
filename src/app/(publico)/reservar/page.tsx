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
    <div className="tarjeta-flotante relative overflow-hidden p-5 md:p-8">
      <div
        aria-hidden="true"
        className="halo-acento absolute -top-32 -right-24 size-96 bg-acento-4-borde/45"
      />
      <div
        aria-hidden="true"
        className="halo-acento absolute -bottom-36 -left-24 size-96 bg-acento-1-borde/40"
      />
      <div className="relative mx-auto flex w-full max-w-3xl flex-col gap-8">
        <p className="text-sm font-bold tracking-[0.22em] text-acento-4-texto uppercase">Turnos</p>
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
          <h2 id="pasos-reserva" className="text-2xl font-bold tracking-tight">
            Recorrido previsto
          </h2>
          <ol className="flex list-decimal flex-col gap-3 pl-6">
            {pasos.map((paso) => (
              <li key={paso}>{paso}</li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
