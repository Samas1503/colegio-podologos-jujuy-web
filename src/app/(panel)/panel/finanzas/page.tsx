import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Finanzas",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="5"
      titulo="Finanzas del Colegio"
      resumen="Fondos, ingresos, gastos y estado de las cuotas. El detalle de qué se controla no está cerrado. Pensado para tesorería."
      tareas={[
        "Registrar ingresos y gastos y consultar el estado de los fondos.",
        "Consultar el estado de cuota de cada matriculado.",
        "Acordar con tesorería qué conceptos entran, antes de construir pantallas de más.",
      ]}
    />
  );
}
