import type { Metadata } from "next";
import { Suspense } from "react";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";
import { matriculaVisible } from "@/lib/matricula";

export const metadata: Metadata = {
  title: "Verificar matrícula",
};

export default function Page({ params }: { params: Promise<{ matricula: string }> }) {
  return (
    <Suspense fallback={<p>Cargando la matrícula…</p>}>
      {params.then(({ matricula }) => {
        const visible = matriculaVisible(matricula);
        return (
          <PaginaPendiente
            etapa="1"
            titulo="Verificación de matrícula"
            resumen={
              visible
                ? `Matrícula indicada: ${visible}. Esta pantalla no consultó el padrón y no informa si está habilitada.`
                : "La matrícula indicada no tiene un formato reconocible. Esta pantalla no consultó el padrón."
            }
            tareas={[
              "Conectar con la verificación pública de la API.",
              "Responder solo si la matrícula está habilitada en el Colegio.",
              "No usar esta vista como comprobante mientras diga que está pendiente.",
            ]}
          />
        );
      })}
    </Suspense>
  );
}
