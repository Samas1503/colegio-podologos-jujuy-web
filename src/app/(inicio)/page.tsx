import type { Metadata } from "next";
import { HeroInmersivo } from "@/components/portada/hero-inmersivo";
import { BannerCta } from "@/components/portada/banner-cta";
import { PreguntasFrecuentes } from "@/components/portada/preguntas-frecuentes";
import { ProximasCapacitaciones } from "@/components/portada/proximas-capacitaciones";
import {
  AccesosRapidos,
  ElColegio,
  Funciones,
  LlamadoMatriculacion,
  PasosVerificacion,
} from "@/components/portada/secciones";
import { entornoPublico } from "@/config/entorno";
import { SITIO } from "@/config/sitio";

const DESCRIPCION =
  "Sitio oficial del Colegio de Podólogos de la Provincia de Jujuy. Verifique credenciales, consulte el padrón de profesionales habilitados y acceda al portal.";

export const metadata: Metadata = {
  title: { absolute: SITIO.nombre },
  description: DESCRIPCION,
  openGraph: {
    title: SITIO.nombre,
    description: DESCRIPCION,
    type: "website",
  },
};

// JSON-LD Organization: solo el nombre oficial y la URL. Sin dirección ni teléfono,
// porque el Colegio todavía no entregó esos datos para publicar.
function datosEstructurados() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITIO.nombre,
    url: entornoPublico().urlApp,
  };
}

export default function Page() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(datosEstructurados()).replace(/</g, "\\u003c"),
        }}
      />
      <HeroInmersivo />
      {/* Las secciones siguen dentro del contenedor estándar del sitio; el hero
          ocupa casi todo el ancho como en la referencia. */}
      <div className="mx-auto flex w-full max-w-6xl flex-col px-4 pb-8">
        <LlamadoMatriculacion />
        <ElColegio />
        <Funciones />
        <PasosVerificacion />
        <BannerCta />
        <ProximasCapacitaciones />
        <PreguntasFrecuentes />
        <AccesosRapidos />
      </div>
    </>
  );
}
