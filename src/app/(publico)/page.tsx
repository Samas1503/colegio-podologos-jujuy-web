import type { Metadata } from "next";
import { Hero } from "@/components/portada/hero";
import { AccesosRapidos, Funciones, PasosVerificacion } from "@/components/portada/secciones";
import { SITIO } from "@/config/sitio";

export const metadata: Metadata = {
  title: { absolute: SITIO.nombre },
  description:
    "Sitio oficial del Colegio de Podólogos de la Provincia de Jujuy. Verifique credenciales, consulte el padrón de profesionales habilitados y acceda al portal.",
};

export default function Page() {
  return (
    <>
      <Hero />
      <Funciones />
      <PasosVerificacion />
      <AccesosRapidos />
    </>
  );
}
