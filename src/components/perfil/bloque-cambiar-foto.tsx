import { Disclosure } from "@heroui/react";
import { cn } from "@/lib/utils";
import { SubidorArchivos } from "@/components/archivos/subidor-archivos";
import { buttonVariants } from "@/components/ui/button";

/**
 * Acción «Cambiar foto» de la cabecera del perfil: un Disclosure (HeroUI) que
 * despliega el `SubidorArchivos` con contexto fijo `profesionales/foto`. La
 * subida vuelve a validar permisos en el BFF y refresca la ruta.
 */
export function BloqueCambiarFoto({
  entidadId,
  texto = "Cambiar foto",
  nivelEncabezado = 2,
}: {
  entidadId: string;
  texto?: string;
  /** Nivel del encabezado del Disclosure (va después del título de la cabecera). */
  nivelEncabezado?: 1 | 2 | 3 | 4 | 5 | 6;
}) {
  return (
    <Disclosure>
      <Disclosure.Heading level={nivelEncabezado}>
        <Disclosure.Trigger
          className={cn(buttonVariants({ variant: "outline" }), "w-full sm:w-auto")}
        >
          {texto}
          <Disclosure.Indicator />
        </Disclosure.Trigger>
      </Disclosure.Heading>
      <Disclosure.Content>
        <Disclosure.Body className="p-0 pt-3">
          <SubidorArchivos
            contextoInicial="profesionales/foto"
            contextoFijo
            entidadTipo="profesional"
            entidadId={entidadId}
            aceptar=".jpg,.jpeg,.png,.webp"
            ayuda="Solo imágenes JPG, PNG o WebP. Tamaño máximo: 10 MB."
            textoBoton="Subir foto"
          />
        </Disclosure.Body>
      </Disclosure.Content>
    </Disclosure>
  );
}
