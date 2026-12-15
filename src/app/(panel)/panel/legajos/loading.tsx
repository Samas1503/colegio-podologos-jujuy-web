import { EsqueletoListaLegajos } from "@/components/legajos/lista/esqueleto-lista";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <header className="flex flex-col gap-2">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Legajos</h1>
        <p className="max-w-2xl text-lg text-muted-foreground">
          Matriculados del Colegio: datos, habilitación y documentación.
        </p>
      </header>
      <EsqueletoListaLegajos />
    </div>
  );
}
