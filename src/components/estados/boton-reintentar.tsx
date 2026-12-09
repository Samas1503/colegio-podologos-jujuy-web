"use client";

import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCw } from "lucide-react";
import { Button } from "@/components/ui/button";

/** Vuelve a pedir los datos de la pantalla sin recargar la página. */
export function BotonReintentar({ alReintentar }: { alReintentar?: () => void }) {
  const router = useRouter();
  const [pendiente, iniciar] = useTransition();
  return (
    <Button
      type="button"
      variant="outline"
      disabled={pendiente}
      onClick={() => iniciar(() => (alReintentar ? alReintentar() : router.refresh()))}
    >
      <RotateCw aria-hidden="true" data-icon="inline-start" />
      {pendiente ? "Reintentando…" : "Reintentar"}
    </Button>
  );
}
