import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Verificar matrícula",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Verificar matrícula"
      resumen="Al escanear el QR de la credencial se abre esta verificación. Hoy no consulta el padrón y no dice si alguien está habilitado."
      tareas={[
        "Leer la matrícula desde la dirección /verificar y el número.",
        "Mostrar únicamente si esa matrícula está habilitada en el Colegio.",
        "No mostrar el legajo, la documentación ni datos de contacto.",
      ]}
    />
  );
}
