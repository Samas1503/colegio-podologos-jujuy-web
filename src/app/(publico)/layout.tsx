import { EncabezadoPublico, PiePublico } from "@/components/marca/marco-publico";

export default function LayoutPublico({ children }: { children: React.ReactNode }) {
  return (
    <>
      <EncabezadoPublico />
      <main
        id="contenido"
        className="mx-auto flex w-full max-w-6xl flex-1 flex-col px-4 py-8 md:py-10"
      >
        {children}
      </main>
      <PiePublico />
    </>
  );
}
