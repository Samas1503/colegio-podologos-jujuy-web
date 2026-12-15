import { PiePublico } from "@/components/marca/marco-publico";

/**
 * Marco de la portada: a diferencia del resto del sitio público, la navegación
 * no va en un encabezado global sino dentro de la propia composición del hero
 * (referencia visual aprobada por el responsable). El pie se conserva.
 */
export default function LayoutInicio({ children }: { children: React.ReactNode }) {
  return (
    <>
      <main id="contenido" className="flex flex-1 flex-col">
        {children}
      </main>
      <PiePublico />
    </>
  );
}
