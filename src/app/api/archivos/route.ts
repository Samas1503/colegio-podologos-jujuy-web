import { apiServidor } from "@/lib/api/servidor";
import { esErrorApi, mensajeDeError } from "@/lib/api/errores";

/** Proxy BFF de subida: la cookie httpOnly nunca llega al navegador. */
export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const archivo = await apiServidor().uploadArchivo(formData);
    return Response.json(archivo, { status: 201 });
  } catch (error) {
    const estado = esErrorApi(error) && error.estado > 0 ? error.estado : 500;
    return Response.json(
      { mensaje: mensajeDeError(error, "No pudimos subir el archivo. Intente de nuevo.") },
      { status: estado },
    );
  }
}
