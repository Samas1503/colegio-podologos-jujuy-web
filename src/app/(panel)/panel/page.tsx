import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Panel del Colegio",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Panel del Colegio"
      resumen="Entrada para presidencia, secretaría, tesorería y comisión. Elija una tarea en la lista. Ninguna está conectada."
      tareas={[
        "Conectar el ingreso con cuenta y contraseña.",
        "Definir qué ve cada rol antes de mostrar legajos o finanzas.",
      ]}
    />
  );
}
