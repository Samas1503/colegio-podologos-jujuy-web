import { expect, test as setup } from "@playwright/test";
import { URL_API_SIMULADA } from "./ayudantes";

// La API simulada es compartida por todos los proyectos que corren en paralelo.
// Se reinicia una sola vez antes de toda la suite (este proyecto es dependencia
// de los demás): ningún test la reinicia después, así el estado solo cambia por
// las mutaciones de los propios tests y un proyecto no puede borrarle los datos
// a otro en el medio de una corrida. Los tests que mutan crean entidades propias
// (con el nombre del proyecto en el título) o actúan sobre objetivos distintos.
setup("reiniciar la API simulada", async ({ request }) => {
  const respuesta = await request.post(`${URL_API_SIMULADA}/__simulado/reiniciar`);
  expect(respuesta.status()).toBe(204);
});
