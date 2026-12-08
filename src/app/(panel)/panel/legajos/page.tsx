import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Legajos",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Legajos"
      resumen="Un legajo digital por matriculado, con su estado de habilitación. El acceso es restringido."
      tareas={[
        "Cargar los datos que entregue el Colegio y marcar los que se contradigan.",
        "Ver, por persona, si está habilitada para ejercer.",
        "No repetir el pedido de una documentación que ya está en el legajo.",
      ]}
    />
  );
}
