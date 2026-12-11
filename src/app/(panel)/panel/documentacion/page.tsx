import { redirect } from "next/navigation";
import { hrefConFiltrosDocumentacion, leerFiltrosDocumentacion } from "@/lib/documentacion/filtros";

/**
 * La sección «Documentación pendiente» pasó a ser una vista de Legajos:
 * `/panel/legajos?vista=documentacion`. Esta página queda como redirección que
 * conserva los filtros (`anio`, `tipoDocumentoId`, `estadoHabilitacion`).
 */
export default async function Page(props: PageProps<"/panel/documentacion">) {
  const filtros = leerFiltrosDocumentacion(await props.searchParams);
  redirect(hrefConFiltrosDocumentacion(filtros));
}
