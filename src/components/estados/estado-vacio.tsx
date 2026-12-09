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

/** Estado vacío explicado: qué pasa y qué hacer. `accion` suele ser un enlace o un botón. */
export function EstadoVacio({
  titulo,
  descripcion,
  accion,
  icono = <Inbox aria-hidden="true" />,
}: {
  titulo: string;
  descripcion?: ReactNode;
  accion?: ReactNode;
  icono?: ReactNode;
}) {
  return (
    <Empty className="rounded-xl border border-dashed border-input bg-card">
      <EmptyHeader>
        <EmptyMedia variant="icon">{icono}</EmptyMedia>
        <EmptyTitle>{titulo}</EmptyTitle>
        {descripcion ? <EmptyDescription>{descripcion}</EmptyDescription> : null}
      </EmptyHeader>
      {accion ? <EmptyContent>{accion}</EmptyContent> : null}
    </Empty>
  );
}
