import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { apiServidor } from "@/lib/api/servidor";
import type { Archivo } from "@/lib/api/tipos";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { SubidorArchivos } from "@/components/archivos/subidor-archivos";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { requerirPermiso } from "@/lib/auth/sesion";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Archivos",
};

const formatoTamano = new Intl.NumberFormat("es-AR", { maximumFractionDigits: 1 });

function tamanoLegible(bytes: number) {
  if (bytes >= 1024 * 1024) return `${formatoTamano.format(bytes / 1024 / 1024)} MB`;
  return `${formatoTamano.format(bytes / 1024)} KB`;
}

function fechaLegible(valor: string) {
  return new Intl.DateTimeFormat("es-AR", { dateStyle: "medium", timeStyle: "short" }).format(
    new Date(valor),
  );
}

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-64 w-full rounded-xl" />}>
      <ContenidoArchivos />
    </Suspense>
  );
}

/** La sesión y el listado se leen dentro de Suspense (Next 16, `cacheComponents`). */
async function ContenidoArchivos() {
  const acceso = await requerirPermiso("archivos.leer");
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  let archivos: Archivo[] = [];
  let error: unknown = null;
  try {
    archivos = (await apiServidor().listArchivos({ limite: 50 })).datos;
  } catch (e) {
    error = e;
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">Archivos</h1>
        <p className="max-w-3xl text-lg text-muted-foreground">
          Suba imágenes y documentos institucionales. El servidor guarda el archivo en disco y la
          base conserva su metadata, hash y contexto.
        </p>
      </div>

      <SubidorArchivos />

      {error ? (
        <EstadoPorError
          error={error}
          textoError="No pudimos cargar la lista de archivos. Revise su conexión e intente de nuevo."
          volver="/panel/archivos"
        />
      ) : archivos.length === 0 ? (
        <EstadoVacio
          titulo="Todavía no hay archivos"
          descripcion="Cuando suba una imagen o documento, aparecerá en esta lista."
        />
      ) : (
        <section aria-labelledby="ultimos-archivos" className="flex flex-col gap-4">
          <h2 id="ultimos-archivos" className="text-2xl font-bold">
            Últimos archivos
          </h2>
          <div className="grid gap-4 lg:grid-cols-2">
            {archivos.map((archivo) => (
              <Card key={archivo.id}>
                <CardHeader>
                  <CardTitle className="break-words text-lg">{archivo.nombreOriginal}</CardTitle>
                  <CardDescription>
                    {archivo.contexto} · {tamanoLegible(archivo.tamanoBytes)} ·{" "}
                    {fechaLegible(archivo.creadoEn)}
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex flex-col gap-3">
                  <dl className="grid gap-1 text-sm text-muted-foreground">
                    <div className="flex gap-2">
                      <dt className="font-bold text-foreground">Tipo:</dt>
                      <dd>{archivo.mimeType}</dd>
                    </div>
                    <div className="flex gap-2">
                      <dt className="font-bold text-foreground">SHA-256:</dt>
                      <dd className="break-all font-mono text-xs">{archivo.sha256}</dd>
                    </div>
                  </dl>
                  <Link
                    href={`/api/archivos/${archivo.id}/contenido`}
                    target="_blank"
                    className="w-fit rounded-sm font-bold text-primary underline underline-offset-4 outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                  >
                    Ver archivo
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
