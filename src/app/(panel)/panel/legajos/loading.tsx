import { EsqueletoListaLegajos } from "@/components/legajos/lista/esqueleto-lista";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-3xl font-bold">Legajos</h1>
      <EsqueletoListaLegajos />
    </div>
  );
}
