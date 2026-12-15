import type { Metadata } from "next";
import { Suspense } from "react";
import { ResultadoVerificacion } from "@/components/verificacion/resultado-verificacion";
import { EsqueletoVerificacion } from "@/components/verificacion/esqueleto-verificacion";

export const metadata: Metadata = {
  title: "Verificación de matrícula",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/**
 * Verificación pública del QR (P-42): el servidor entrega solo el marco `noindex`;
 * el resultado se consulta desde el navegador directo a la API, sin cookies.
 */
export default function Page(props: PageProps<"/verificar/[token]">) {
  return (
    <div className="tarjeta-flotante relative overflow-hidden p-5 md:p-8">
      <div
        aria-hidden="true"
        className="halo-acento absolute -top-32 -right-24 size-96 bg-acento-1-borde/45"
      />
      <div
        aria-hidden="true"
        className="halo-acento absolute -bottom-36 -left-24 size-96 bg-acento-3-borde/40"
      />
      <div className="relative flex flex-col items-center gap-6">
        <header className="flex max-w-prose flex-col items-center gap-3 text-center">
          <p className="text-sm font-bold tracking-[0.22em] text-acento-1-texto uppercase">
            Credencial digital
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-balance md:text-4xl">
            Verificación de matrícula
          </h1>
        </header>
        <Suspense fallback={<EsqueletoVerificacion />}>
          <Contenido params={props.params} />
        </Suspense>
      </div>
    </div>
  );
}

async function Contenido({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ResultadoVerificacion token={token} />;
}
