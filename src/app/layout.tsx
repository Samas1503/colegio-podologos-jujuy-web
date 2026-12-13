import type { Metadata } from "next";
import { Atkinson_Hyperlegible } from "next/font/google";
import { SITIO } from "@/config/sitio";
import { TEMA_POR_DEFECTO, cssDeTemas, scriptTema } from "@/config/temas";
import { MarcaHidratacion } from "@/components/marca-hidratacion";
import "./globals.css";

const atkinson = Atkinson_Hyperlegible({
  weight: ["400", "700"],
  subsets: ["latin"],
  variable: "--font-atkinson",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: SITIO.nombreCorto,
    template: `%s · ${SITIO.nombreCorto}`,
  },
  description: `${SITIO.nombre}. Legajos, verificación de matrícula, turnos y portal público. ${SITIO.ley}.`,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // El script del <head> aplica el tema guardado antes de pintar y cambia `data-tema`:
    // `suppressHydrationWarning` evita que React lo marque como desajuste (guía «Preventing flash»).
    <html
      lang="es-AR"
      data-tema={TEMA_POR_DEFECTO}
      suppressHydrationWarning
      className={`${atkinson.variable} h-full antialiased`}
    >
      <head>
        <style dangerouslySetInnerHTML={{ __html: cssDeTemas() }} />
        <script dangerouslySetInnerHTML={{ __html: scriptTema() }} />
      </head>
      <body className="flex min-h-full flex-col">
        <a
          href="#contenido"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground"
        >
          Saltar al contenido
        </a>
        <div className="flex flex-1 flex-col">{children}</div>
        <MarcaHidratacion />
      </body>
    </html>
  );
}
