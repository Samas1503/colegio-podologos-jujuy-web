import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Mi legajo",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Mi legajo"
      resumen="El matriculado consulta sus datos y la documentación pedida, para no presentar dos veces lo mismo."
      tareas={[
        "Mostrar el estado de habilitación y la documentación faltante.",
        "Definir si puede actualizar datos o solo consultarlos.",
      ]}
    />
  );
}
