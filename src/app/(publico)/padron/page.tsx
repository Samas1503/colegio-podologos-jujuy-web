import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Profesionales habilitados",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="3"
      titulo="Profesionales habilitados"
      resumen="Listado público de quienes están matriculados y habilitados para ejercer en la Provincia de Jujuy. Todavía no consulta el padrón."
      tareas={[
        "Mostrar solo profesionales con estado habilitado.",
        "Hacer coincidir este listado con el estado guardado en el legajo.",
        "No publicar documentación, domicilio ni datos de contacto del legajo.",
      ]}
    />
  );
}
