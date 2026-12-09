"use client";

import { Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Abre el diálogo de impresión del navegador. La hoja sale solo con la pieza de credencial. */
export function BotonImprimirCredencial() {
  return (
    <Button type="button" variant="outline" onClick={() => window.print()}>
      <Printer aria-hidden="true" />
      Imprimir credencial
    </Button>
  );
}
