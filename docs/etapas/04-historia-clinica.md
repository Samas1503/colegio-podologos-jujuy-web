# Etapa 4 — Historia clínica digital

Estado: especificada, sin implementar. Se construye de a poco.

## Objetivo

Registrar de forma digital la historia clínica de los pacientes, con una ficha gráfica.

## Alcance

- Historia clínica por paciente, con diseño genérico y configurable: núcleo fijo común a todas las instituciones más plantillas versionadas por institución (secciones, campos, tipos, opciones y obligatoriedad). El Colegio de Jujuy es la primera instancia configurada y la ficha de podología es la referencia, no un formulario fijo.
- Clasificación de diabetes estructurada del paciente (reunión 2026-12-13).
- Diagnóstico CIE-10 obligatorio para cerrar el encuentro; el código interno de afecciones lo complementa y nunca se muestra al paciente.
- La historia se crea o reutiliza al iniciar la atención de un turno de la agenda, sin duplicar fichas (reunión 2026-12-13).
- Simulador 3D del pie con las marcas de diagnósticos por zona y lateralidad.
- Administración de plantillas por el administrador de la institución y renderizado dinámico del formulario.
- Ficha gráfica con la zona afectada, en la línea de la que usan los odontólogos.
- Incorporación progresiva de funciones.
- Identificación del paciente con su foto y su teléfono, pedida en la reunión del 5 de diciembre de 2026. No está escrita como criterio de aceptación de la propuesta; se construye junto con la historia y se confirma en la próxima reunión.
- Pruebas y una capacitación breve.

Las videoconsultas se mencionaron como posibilidad futura y no entran en esta etapa. Tampoco se define todavía el modelo de zonas del pie.

## Historias

- Como profesional, quiero crear y consultar la historia clínica de mis pacientes.
- Como profesional, quiero marcar la zona afectada en la ficha y que quede guardada en la historia.
- Como profesional, quiero que solo yo, estando autorizado, abra esas historias.
- Como profesional, quiero reconocer al paciente por su foto y su teléfono.

## Criterios de aceptación

- El profesional puede crear y consultar la historia clínica de sus pacientes.
- La ficha gráfica permite indicar la zona afectada y queda guardada en la historia clínica.
- Solo el profesional autorizado accede a la historia clínica de sus pacientes.
- No se puede cerrar un encuentro sin al menos un diagnóstico CIE-10; la interfaz muestra el error claro y deja el borrador abierto.
- El formulario se construye desde la plantilla vigente de la institución y valida la obligatoriedad antes de enviar.
- El administrador de la institución administra las plantillas y sus versiones, sin tocar historias clínicas.

## Pantallas

| Ruta                         | Quién                           | Qué muestra cuando exista                                                                           |
| ---------------------------- | ------------------------------- | --------------------------------------------------------------------------------------------------- |
| `/profesional/mis-pacientes` | Matriculado                     | Sus pacientes y la historia de cada uno.                                                            |
| `/panel/historia-clinica`    | Panel                           | No abre historias ajenas. Solo existe por si el Colegio administra el acceso. Eso está sin definir. |
| `/panel/plantillas`          | Administrador de la institución | Administra las plantillas y sus versiones.                                                          |

## Wireframe

Ver [ficha gráfica](../wireframes.md#ficha-gráfica).
