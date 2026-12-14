# Etapa 3 — Portal público, cursos y eventos

Estado: especificada, sin implementar.

Sigue abierto si la página institucional queda en Google Sites o en este sitio. Las rutas de abajo existen para el caso en que el portal forme parte del sistema. Ver [preguntas abiertas](../preguntas-abiertas.md).

## Objetivo

Dar visibilidad al Colegio y a sus capacitaciones, e informar al público qué profesionales están matriculados y habilitados.

## Alcance

- Páginas de autoridades, legislación y matriculados habilitados.
- Publicación de cursos, capacitaciones y eventos.
- Participación de matriculados de otras provincias en las capacitaciones.
- Contenido actualizable por secretaría y presidencia.
- Información para que el público distinga a los profesionales matriculados.
- Solicitud pública de matriculación para recién egresados, sin cuenta; presidencia o secretaría la aprueba o rechaza y al aprobarse se crea el legajo (reunión 2026-12-13).
- Quejas y sugerencias de los matriculados, visibles solo para los directivos, nunca públicas (reunión 2026-12-13).
- Aviso de información pública con el número de ley de creación cuando el Colegio lo confirme.
- Pruebas y una capacitación breve.

## Historias

- Como público, quiero ver quiénes están habilitados, quiénes son las autoridades y cuál es la legislación.
- Como secretaría o presidencia, quiero publicar y modificar una capacitación o un evento sin pedir ayuda técnica.
- Como matriculado de otra provincia, quiero enterarme de las capacitaciones disponibles.
- Como público, quiero que el padrón coincida con el estado de habilitación del legajo.

## Criterios de aceptación

- El público puede consultar el listado de matriculados habilitados, las autoridades y la legislación.
- La secretaría o la presidencia puede publicar y modificar capacitaciones y eventos sin ayuda técnica.
- Un matriculado de otra provincia puede conocer las capacitaciones disponibles.
- El listado público coincide con el estado de habilitación registrado en los legajos.

## Pantallas

| Ruta                       | Quién                     | Qué muestra cuando exista                    |
| -------------------------- | ------------------------- | -------------------------------------------- |
| `/`                        | Público                   | Entrada, con las tres acciones principales.  |
| `/padron`                  | Público                   | Solo habilitados.                            |
| `/autoridades`             | Público                   | Cargos que confirme el Colegio.              |
| `/legislacion`             | Público                   | Normas que aporte el Colegio, con su fuente. |
| `/cursos` y `/eventos`     | Público                   | Lo publicado.                                |
| `/panel/cursos`            | Secretaría o presidencia  | Alta y edición.                              |
| `/matricularse`            | Público (recién egresado) | Formulario de solicitud de matriculación.    |
| `/panel/solicitudes`       | Presidencia o secretaría  | Bandeja de solicitudes de matriculación.     |
| `/profesional/sugerencias` | Matriculado               | Envía quejas y sugerencias.                  |
| `/panel/sugerencias`       | Directivos                | Lee y gestiona quejas y sugerencias.         |

No se redactan nombres de autoridades ni textos de leyes hasta que el Colegio los entregue.

## Wireframe

Ver [padrón](../wireframes.md#padrón-público).
