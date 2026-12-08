import type { Metadata } from "next";
import Link from "next/link";
import { Button } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "Página no encontrada",
};

export default function NotFound() {
  return (
    <main id="contenido" className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-6 px-4 py-16">
      <h1 className="text-3xl font-bold">No encontramos esa página</h1>
      <p>El enlace puede estar mal escrito. Vuelva al inicio para seguir.</p>
      <Button asChild className="w-fit">
        <Link href="/">Ir al inicio</Link>
      </Button>
    </main>
  );
}
