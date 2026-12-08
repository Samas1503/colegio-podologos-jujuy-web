import type { Metadata } from "next";
import { PaginaPendiente } from "@/components/paginas/pagina-pendiente";

export const metadata: Metadata = {
  title: "Credenciales",
};

export default function Page() {
  return (
    <PaginaPendiente
      etapa="1"
      titulo="Credenciales"
      resumen="Credencial profesional con código QR. Al escanearlo se abre la verificación pública de la matrícula."
      tareas={[
        "Generar el QR hacia /verificar y la matrícula de esa persona.",
        "Mantener el frente, el dorso y la versión vertical con la paleta ya definida.",
        "La verificación pública muestra solo si está matriculada y habilitada.",
      ]}
    />
  );
}
