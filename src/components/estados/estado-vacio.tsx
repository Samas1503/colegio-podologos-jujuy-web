import type { ReactNode } from "react";
import { Inbox } from "lucide-react";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { CLASES_ACENTO, type NumeroAcento } from "@/lib/tema/acentos";
import { cn } from "@/lib/utils";

/**
 * Estado vacío explicado: qué pasa y qué hacer. `accion` suele ser un enlace o un botón.
 * La ilustración (chip del ícono y el borde punteado) toma un acento del tema:
 * `acento` vale 1 (información) salvo que el estado sea un aviso (`4`).
 */
export function EstadoVacio({
  titulo,
  descripcion,
  accion,
  icono = <Inbox aria-hidden="true" />,
  acento = 1,
}: {
  titulo: string;
  descripcion?: ReactNode;
  accion?: ReactNode;
  icono?: ReactNode;
  acento?: NumeroAcento;
}) {
  const clases = CLASES_ACENTO[acento];
  return (
    <Empty className={cn("rounded-xl border border-dashed bg-card", clases.borde)}>
      <EmptyHeader>
        <EmptyMedia variant="icon" className={cn(clases.suave, clases.texto)}>
          {icono}
        </EmptyMedia>
        <EmptyTitle>{titulo}</EmptyTitle>
        {descripcion ? <EmptyDescription>{descripcion}</EmptyDescription> : null}
      </EmptyHeader>
      {accion ? <EmptyContent>{accion}</EmptyContent> : null}
    </Empty>
  );
}
