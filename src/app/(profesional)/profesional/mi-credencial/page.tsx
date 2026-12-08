import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Mi credencial",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Mi credencial"
      resumen="Credencial personal e intransferible, con el QR que abre la verificación pública."
      tareas={[
        "Mostrar la credencial con la matrícula propia.",
        "No tratar esta pantalla como comprobante mientras la API no confirme la habilitación.",
      ]}
    />
  );
}
