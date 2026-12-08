import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Espacio del profesional",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Espacio del profesional"
      resumen="Entrada del matriculado: su legajo, su credencial, su agenda y sus pacientes. Todavía no hay sesión."
      tareas={[
        "Limitar la vista a la propia matrícula.",
        "Acordar qué datos del legajo puede corregir el profesional y cuáles solo los ve.",
      ]}
    />
  );
}
