import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Printer } from "lucide-react";
import { requerirPermiso } from "@/lib/auth/sesion";
import { habilitadosConCredencial } from "@/lib/credencial/habilitados";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { AvisoCredencialPrueba } from "@/components/credencial/aviso-credencial-prueba";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ListaCredenciales,
  ResumenCredenciales,
  type FilaCredencial,
} from "@/app/(panel)/panel/credenciales/lista-credenciales";
import { EmisionLote } from "@/app/(panel)/panel/credenciales/emision-lote";

export const metadata: Metadata = {
  title: "Credenciales",
};

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-40 w-full max-w-prose" />}>
      <ContenidoCredenciales />
    </Suspense>
  );
}

async function ContenidoCredenciales() {
  const acceso = await requerirPermiso("credenciales.emitir", "/panel/credenciales");
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  let filas: FilaCredencial[];
  let fotos: Record<string, string>;
  try {
    const habilitados = await habilitadosConCredencial();
    filas = habilitados.map(({ id, nombreCompleto, matricula, emitidaEn }) => ({
      id,
      nombreCompleto,
      matricula,
      emitidaEn,
    }));
    fotos = Object.fromEntries(
      habilitados.flatMap(({ id, fotoUrl }) => (fotoUrl ? [[id, fotoUrl]] : [])),
    );
  } catch (error) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Credenciales</h1>
        <EstadoPorError
          error={error}
          textoError="No pudimos cargar las credenciales. Revise su conexión e intente de nuevo."
          volver="/panel/credenciales"
        />
      </div>
    );
  }

  const faltantes = filas.filter((fila) => fila.emitidaEn === null).length;
  const conCredencial = filas.length - faltantes;

  return (
    <div className="flex flex-col gap-6">
      <AvisoCredencialPrueba />
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Credenciales</h1>
      <ResumenCredenciales filas={filas} />
      {filas.length === 0 ? (
        <EstadoVacio
          titulo="No hay profesionales habilitados."
          descripcion="Las credenciales se emiten para profesionales habilitados; revise el listado de legajos."
        />
      ) : (
        <>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <EmisionLote cantidadFaltantes={faltantes} />
            <Button asChild variant="outline" disabled={conCredencial === 0}>
              <Link href="/panel/credenciales/imprimir" aria-disabled={conCredencial === 0}>
                <Printer aria-hidden="true" />
                Imprimir en lote
              </Link>
            </Button>
          </div>
          <ListaCredenciales filas={filas} fotos={fotos} />
        </>
      )}
    </div>
  );
}
