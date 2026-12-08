# Etapa 4 — Historia clínica digital

Estado: especificada, sin implementar. Se construye de a poco.

## Objetivo

Registrar de forma digital la historia clínica de los pacientes, con una ficha gráfica.

## Alcance

- Historia clínica por paciente.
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

## Pantallas

| Ruta                         | Quién       | Qué muestra cuando exista                                                                           |
| ---------------------------- | ----------- | --------------------------------------------------------------------------------------------------- |
| `/profesional/mis-pacientes` | Matriculado | Sus pacientes y la historia de cada uno.                                                            |
| `/panel/historia-clinica`    | Panel       | No abre historias ajenas. Solo existe por si el Colegio administra el acceso. Eso está sin definir. |

## Wireframe

Ver [ficha gráfica](../wireframes.md#ficha-gráfica).
