import { redirect } from "next/navigation";
import { hrefEdicionSitioPublico } from "@/lib/contenidos/sitio-publico";

/**
 * La edición de contenido vive en `/panel/sitio-publico/<id>`. Redirección por id.
 */
export default async function Page(props: PageProps<"/panel/cursos/[contenidoId]">) {
  const { contenidoId } = await props.params;
  redirect(hrefEdicionSitioPublico(contenidoId));
}
