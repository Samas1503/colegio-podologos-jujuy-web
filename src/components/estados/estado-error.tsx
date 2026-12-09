import { CircleAlert } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { BotonReintentar } from "@/components/estados/boton-reintentar";

/**
 * Error de carga con «Reintentar». `requestId` ayuda a soporte y no es un dato personal.
 * `reintentar={false}` cuando volver a pedir no tiene sentido.
 */
export function EstadoError({
  titulo = "No pudimos cargar la información",
  mensaje,
  requestId,
  reintentar = true,
}: {
  titulo?: string;
  mensaje: string;
  requestId?: string | null;
  reintentar?: boolean;
}) {
  return (
    <Alert variant="destructive" className="border-error bg-error-fondo text-error">
      <CircleAlert aria-hidden="true" />
      <AlertTitle className="text-xl font-bold">{titulo}</AlertTitle>
      <AlertDescription className="flex flex-col items-start gap-4 text-foreground">
        <p>{mensaje}</p>
        {requestId ? (
          <p className="text-base text-muted-foreground">
            Código de consulta para soporte: <span className="cifra">{requestId}</span>
          </p>
        ) : null}
        {reintentar ? <BotonReintentar /> : null}
      </AlertDescription>
    </Alert>
  );
}
