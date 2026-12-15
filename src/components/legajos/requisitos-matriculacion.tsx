import { Download, FileCheck2, FileQuestion, FileX2 } from "lucide-react";
import type { Documento } from "@/lib/api/tipos";
import { REQUISITOS_MATRICULACION, URL_REQUISITOS_PDF } from "@/config/requisitos-matriculacion";

type EstadoRequisito = "presentado" | "faltante" | "sin_configurar";

function estadoRequisito(codigo: string | undefined, documentos: Documento[]): EstadoRequisito {
  if (!codigo) return "sin_configurar";
  const relacionados = documentos.filter((documento) => documento.tipoDocumento.codigo === codigo);
  if (relacionados.some((documento) => documento.estado === "presentado")) return "presentado";
  return "faltante";
}

const ESTILO: Record<EstadoRequisito, string> = {
  presentado: "border-exito/40 bg-exito-fondo text-exito",
  faltante: "border-advertencia/40 bg-advertencia-fondo text-advertencia",
  sin_configurar: "border-border bg-muted text-muted-foreground",
};

const ETIQUETA: Record<EstadoRequisito, string> = {
  presentado: "Presentado",
  faltante: "Falta presentar",
  sin_configurar: "Sin tipo documental configurado",
};

function Icono({ estado }: { estado: EstadoRequisito }) {
  if (estado === "presentado") return <FileCheck2 aria-hidden="true" className="size-5" />;
  if (estado === "faltante") return <FileX2 aria-hidden="true" className="size-5" />;
  return <FileQuestion aria-hidden="true" className="size-5" />;
}

export function RequisitosMatriculacion({ documentos }: { documentos: Documento[] }) {
  return (
    <section
      aria-labelledby="titulo-requisitos"
      className="flex flex-col gap-4 rounded-2xl border bg-card p-5 shadow-sm"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2 id="titulo-requisitos" className="text-2xl font-bold">
            Requisitos de matriculación 2026
          </h2>
          <p className="text-base text-muted-foreground">
            Seguimiento orientativo según los tipos documentales configurados en el sistema.
          </p>
        </div>
        <a
          href={URL_REQUISITOS_PDF}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-12 items-center gap-2 rounded-full border px-5 font-bold text-primary underline-offset-4 hover:underline"
        >
          <Download aria-hidden="true" className="size-5" /> Ver PDF original
        </a>
      </div>
      <ol className="grid gap-3 lg:grid-cols-2">
        {REQUISITOS_MATRICULACION.map((requisito) => {
          const estado = estadoRequisito(requisito.codigoTipoDocumento, documentos);
          return (
            <li
              key={requisito.numero}
              className={`flex gap-3 rounded-2xl border p-4 ${ESTILO[estado]}`}
            >
              <span className="cifra flex size-8 shrink-0 items-center justify-center rounded-full bg-white/70 font-bold">
                {requisito.numero}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-foreground">{requisito.titulo}</p>
                <p className="mt-2 flex items-center gap-2 text-sm font-bold">
                  <Icono estado={estado} />
                  {ETIQUETA[estado]}
                </p>
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}
