import Link from "next/link";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Acceso al alta de legajo. Solo se muestra con `profesionales.crear`; la página vuelve a validar. */
export function BotonNuevoLegajo() {
  return (
    <div>
      <Button asChild>
        <Link href="/panel/legajos/nuevo">
          <Plus aria-hidden="true" data-icon="inline-start" />
          Nuevo legajo
        </Link>
      </Button>
    </div>
  );
}
