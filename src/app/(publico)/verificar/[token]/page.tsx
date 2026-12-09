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
    <div className="flex flex-col items-center gap-6 py-8">
      <h1 className="text-center text-3xl font-bold text-balance">Verificación de matrícula</h1>
      <Suspense fallback={<EsqueletoVerificacion />}>
        <Contenido params={props.params} />
      </Suspense>
    </div>
  );
}

async function Contenido({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  return <ResultadoVerificacion token={token} />;
}
