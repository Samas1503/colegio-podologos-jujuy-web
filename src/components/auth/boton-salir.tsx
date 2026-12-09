import { LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cerrarSesion } from "@/lib/auth/cerrar-sesion";

export function BotonSalir() {
  return (
    <form action={cerrarSesion}>
      <Button type="submit" variant="outline" className="w-full sm:w-auto">
        <LogOut aria-hidden="true" data-icon="inline-start" />
        Cerrar sesión
      </Button>
    </form>
  );
}
