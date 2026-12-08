import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Documentación pendiente",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Documentación pendiente"
      resumen="Quién presentó el prontuario y qué falta. El prontuario se pide una vez por año."
      tareas={[
        "Listar a quienes no presentaron la documentación pedida.",
        "Mostrar, en cada legajo, qué se presentó y qué falta.",
      ]}
    />
  );
}
