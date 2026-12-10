"use client";

import { Button, Tooltip } from "@heroui/react";
import { LogOut } from "lucide-react";
import { cerrarSesion } from "@/lib/auth/cerrar-sesion";
import { cn } from "@/lib/utils";

/**
 * Salida de la zona privada. Texto siempre legible sobre el verde oscuro; en modo
 * `compacto` (riel contraído) queda solo el ícono con tooltip y la etiqueta accesible.
 */
export function BotonSalir({ compacto = false }: { compacto?: boolean }) {
  return (
    <form action={cerrarSesion}>
      <Tooltip delay={150} closeDelay={0} isDisabled={!compacto}>
        <Button
          type="submit"
          variant="ghost"
          isIconOnly={compacto}
          className={cn(
            "rounded-xl border border-white/15 text-white/85 hover:bg-white/10 hover:text-white",
            compacto
              ? "mx-auto size-12 min-w-12"
              : "h-12 min-h-12 w-full justify-start gap-3 px-3 text-base font-semibold",
          )}
        >
          <LogOut aria-hidden="true" className="size-5" />
          <span className={compacto ? "sr-only" : undefined}>Cerrar sesión</span>
        </Button>
        <Tooltip.Content
          placement="right"
          offset={14}
          showArrow
          className="text-base font-semibold"
        >
          <Tooltip.Arrow />
          Cerrar sesión
        </Tooltip.Content>
      </Tooltip>
    </form>
  );
}
