import { EsqueletoUsuarios } from "@/components/usuarios/esqueleto-usuarios";

export default function Loading() {
  return (
    <div className="flex flex-col gap-6">
      <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Usuarios de la institución</h1>
      <EsqueletoUsuarios />
    </div>
  );
}
