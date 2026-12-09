import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { IdCard } from "lucide-react";
import { requerirRoles } from "@/lib/auth/sesion";
import { ROLES_GESTION_LEGAJOS } from "@/lib/auth/roles";
import { EstadoSinPermiso } from "@/components/estados/estado-sin-permiso";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export const metadata: Metadata = {
  title: "Credenciales",
};

export default function Page() {
  return (
    <Suspense fallback={<Skeleton className="h-40 w-full max-w-prose" />}>
      <ContenidoCredenciales />
    </Suspense>
  );
}

/**
 * Orientación: la credencial se gestiona desde la ficha de cada legajo, no hay un listado
 * central de credenciales en esta etapa. No consulta otra API que la sesión.
 */
async function ContenidoCredenciales() {
  const acceso = await requerirRoles(ROLES_GESTION_LEGAJOS, "/panel/credenciales");
  if (acceso.estado === "sin-permiso") return <EstadoSinPermiso />;

  return (
    <div className="flex flex-col gap-6">
      <h1 className="font-heading text-3xl font-bold text-balance">Credenciales</h1>
      <Card className="max-w-prose">
        <CardContent className="flex flex-col items-start gap-4 pt-6">
          <IdCard aria-hidden="true" className="size-10 text-primary" />
          <p className="text-lg">
            La credencial se emite, se imprime y se revoca desde la ficha de cada legajo. Busque a
            la persona en el listado de legajos y abra su ficha para gestionarla.
          </p>
          <Button asChild>
            <Link href="/panel/legajos">Ir a legajos</Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
