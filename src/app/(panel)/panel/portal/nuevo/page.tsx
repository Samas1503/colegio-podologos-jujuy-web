import { redirect } from "next/navigation";
import { hrefNuevoSitioPublico, leerTipoContenido } from "@/lib/contenidos/sitio-publico";

/**
 * El alta de contenido vive en `/panel/sitio-publico/nuevo`. Redirección que
 * conserva el `tipo` pedido en la query cuando es válido.
 */
export default async function Page(props: PageProps<"/panel/portal/nuevo">) {
  const tipo = leerTipoContenido(await props.searchParams);
  redirect(hrefNuevoSitioPublico(tipo));
}
