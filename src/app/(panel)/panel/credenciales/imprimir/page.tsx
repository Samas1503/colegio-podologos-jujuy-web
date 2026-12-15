import type { Metadata } from "next";
import { Suspense } from "react";
import { connection } from "next/server";
import { requerirPermiso } from "@/lib/auth/sesion";
import { apiServidor } from "@/lib/api/servidor";
import type { CredencialDetalle } from "@/lib/api/tipos";
import { habilitadosConCredencial } from "@/lib/credencial/habilitados";
import { generarQrSvg } from "@/lib/credencial/qr";
import {
  conReintento429,
  espejarFilas,
  mapearEnParalelo,
  paginar,
  PIEZAS_POR_HOJA,
} from "@/lib/credencial/lote";
import { tituloPrincipal } from "@/lib/legajos/perfil";
import { DorsoCredencial, FrenteCredencial } from "@/components/credencial/pieza-credencial";
import { BotonImprimirCredencial } from "@/components/credencial/boton-imprimir";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { EstadoVacio } from "@/components/estados/estado-vacio";
import { EstadoPorError } from "@/components/estados/estado-por-error";
import { Skeleton } from "@/components/ui/skeleton";
import { MarcaImpresionLote } from "@/app/(panel)/panel/credenciales/imprimir/marca-impresion";

export const metadata: Metadata = {
  title: "Imprimir credenciales en lote",
};

// Tope razonable para una tanda de imprenta; si hay más, se avisa.
const MAXIMAS_CREDENCIALES = 100;

type PiezaLote = {
  credencial: CredencialDetalle;
  qrSvg: string;
  fotoUrl: string | null;
  titulo: string | null;
};

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-40 w-full" />}>
      <ContenidoLote />
    </Suspense>
  );
}

async function ContenidoLote() {
  await connection();
  const acceso = await requerirPermiso("credenciales.emitir", "/panel/credenciales/imprimir");
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  let piezas: PiezaLote[];
  let totalConCredencial: number;
  try {
    const api = apiServidor();
    const habilitados = await habilitadosConCredencial();
    const conCredencial = habilitados.filter((h) => h.emitidaEn !== null);
    totalConCredencial = conCredencial.length;
    const recortadas = conCredencial.slice(0, MAXIMAS_CREDENCIALES);

    piezas = await mapearEnParalelo(recortadas, 4, async (habilitado) => {
      const credencial = await conReintento429(() => api.getCredencial(habilitado.id));
      const qrSvg = await generarQrSvg(credencial.urlVerificacion);
      return {
        credencial,
        qrSvg,
        fotoUrl: habilitado.fotoUrl,
        titulo: tituloPrincipal(habilitado.formacion),
      };
    });
  } catch (error) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Imprimir credenciales en lote
        </h1>
        <EstadoPorError
          error={error}
          textoError="No pudimos preparar el lote de credenciales. Revise su conexión e intente de nuevo."
          volver="/panel/credenciales"
        />
      </div>
    );
  }

  if (piezas.length === 0) {
    return (
      <div className="flex flex-col gap-6">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Imprimir credenciales en lote
        </h1>
        <EstadoVacio
          titulo="No hay credenciales vigentes para imprimir."
          descripcion="Emita primero las credenciales faltantes desde el listado de credenciales."
        />
      </div>
    );
  }

  const hayMas = totalConCredencial > piezas.length;
  // Primero todas las hojas de frentes; después las de dorsos con las columnas
  // espejadas por fila, para la impresión a doble faz por el borde largo.
  const hojasFrentes = paginar(piezas, PIEZAS_POR_HOJA);
  const hojasDorsos = hojasFrentes.map((hoja) => espejarFilas(hoja));

  return (
    <div className="flex flex-col gap-6">
      <MarcaImpresionLote />
      <div className="flex flex-col gap-4 print:hidden">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">
          Imprimir credenciales en lote
        </h1>
        <p className="max-w-prose text-lg text-muted-foreground">
          {piezas.length} credenciales en {hojasFrentes.length} hojas A4
          {hayMas
            ? ` (hay ${totalConCredencial} con credencial: se imprimen las primeras ${MAXIMAS_CREDENCIALES}).`
            : "."}{" "}
          Imprima a doble faz, volteando por el borde largo, al 100 % (sin ajustar a la página).
          Haga primero una hoja de prueba.
        </p>
        <div>
          <BotonImprimirCredencial />
        </div>
      </div>
      <div className="flex flex-col items-start gap-6 overflow-x-auto print:block print:overflow-visible">
        {hojasFrentes.map((hoja, indice) => (
          <HojaLote key={`frente-${indice}`} cara="frente" indice={indice + 1}>
            {hoja.map((pieza) => (
              <TarjetaLote key={pieza.credencial.id}>
                <FrenteCredencial
                  credencial={pieza.credencial}
                  fotoUrl={pieza.fotoUrl}
                  titulo={pieza.titulo}
                />
              </TarjetaLote>
            ))}
          </HojaLote>
        ))}
        {hojasDorsos.map((hoja, indice) => (
          <HojaLote key={`dorso-${indice}`} cara="dorso" indice={indice + 1}>
            {hoja.map((pieza) => (
              <TarjetaLote key={pieza.credencial.id}>
                <DorsoCredencial credencial={pieza.credencial} qrSvg={pieza.qrSvg} />
              </TarjetaLote>
            ))}
          </HojaLote>
        ))}
      </div>
    </div>
  );
}

/** Hoja A4: 2 columnas × 5 filas de 85 × 55 mm, centrada, con marcas de corte. */
function HojaLote({
  cara,
  indice,
  children,
}: {
  cara: "frente" | "dorso";
  indice: number;
  children: React.ReactNode;
}) {
  return (
    <section
      data-cara={cara}
      data-hoja={indice}
      aria-label={`Hoja ${indice} de ${cara === "frente" ? "frentes" : "dorsos"}`}
      className="h-[297mm] w-[210mm] shrink-0 border border-border bg-card shadow-md print:h-[296.9mm] print:w-[209.9mm] print:overflow-hidden print:border-none print:break-after-page print:shadow-none"
    >
      <div className="grid h-full grid-cols-2 content-center justify-items-center gap-[2mm] px-[20mm]">
        {children}
      </div>
    </section>
  );
}

/** Celda de la grilla con las marcas de corte alrededor de cada credencial. */
function TarjetaLote({ children }: { children: React.ReactNode }) {
  return (
    <div className="relative h-[55mm] w-[85mm]">
      {[
        "-left-[2mm] top-0 border-b border-r",
        "-right-[2mm] top-0 border-b border-l",
        "-left-[2mm] bottom-0 border-t border-r",
        "-right-[2mm] bottom-0 border-t border-l",
      ].map((esquina) => (
        <span
          key={esquina}
          aria-hidden="true"
          className={`absolute h-[1.5mm] w-[1.5mm] border-foreground/40 print:block ${esquina}`}
        />
      ))}
      <div className="h-full w-full [&>article]:h-full [&>article]:rounded-none [&>article]:border-none [&>article]:shadow-none">
        {children}
      </div>
    </div>
  );
}
