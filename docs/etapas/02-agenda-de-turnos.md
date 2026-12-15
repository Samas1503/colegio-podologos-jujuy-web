# Etapa 2 — Agenda de turnos

Estado: especificada, sin implementar. El recorrido de pantallas está en [la spec de UX](../ux-reserva-de-turnos.md).

## Objetivo

Reunir en el sistema la agenda que hoy se reparte entre Geblix y Google Calendar, de manera simple para pacientes y profesionales.

## Alcance

- Agenda centralizada, con días y horarios libres.
- Reserva simple con DNI.
- Recordatorio por WhatsApp el día anterior, y chatbot de WhatsApp para solicitar turnos.
- Conexión con Google Calendar para recibir avisos en el celular.
- Uso cómodo desde el teléfono.
- Tipos de turno y duraciones configurables por cada profesional (reunión 2026-12-13). La primera visita es más larga y la agenda la marca.
- Validación del paciente con un código único de acceso y un código de un solo uso (OTP), sin crear cuenta con contraseña. El paciente validado puede ver y gestionar sus turnos.
- Google Calendar aprobado por el Colegio en la reunión del 2026-12-13: la agenda se sincroniza con el calendario de cada profesional.
- Pruebas y una capacitación breve.

La reunión también describió el recordatorio del día anterior y, siguiendo el video, avisos a las 24 h y a las 2 h, con confirmar o reprogramar. El criterio firmado en la propuesta es el del día anterior. Los otros dos avisos quedan en la spec de UX, a confirmar. Ver [preguntas abiertas](../preguntas-abiertas.md).

## Historias

- Como paciente, quiero ingresar mi DNI, ver días y horarios libres y pedir un turno, sin crear una cuenta.
- Como paciente, quiero recibir un WhatsApp el día anterior.
- Como paciente, quiero pedir el turno también por el chatbot de WhatsApp.
- Como profesional, quiero ver enseguida la fecha del turno y quién lo pidió, desde el teléfono.
- Como profesional, quiero que el turno aparezca en el Google Calendar que configuré.
- Como Colegio, quiero una sola agenda, para que no se superpongan dos turnos.

## Criterios de aceptación

- Una persona puede solicitar un turno ingresando su DNI y eligiendo entre los días y horarios libres.
- No se asignan dos turnos en el mismo horario.
- El profesional ve rápidamente la fecha del turno y quién lo solicitó.
- Se envía el recordatorio por WhatsApp el día anterior al turno.
- Los turnos se reflejan en el calendario de Google configurado.
- La agenda se usa sin dificultad desde un teléfono celular.

## Pantallas

| Ruta                           | Quién             | Qué muestra cuando exista                         |
| ------------------------------ | ----------------- | ------------------------------------------------- |
| `/reservar`                    | Paciente          | Recorrido de reserva, de a un paso.               |
| `/panel/agenda`                | Roles del panel   | Día completo, horarios y bloqueos, recordatorios. |
| `/profesional/mi-agenda`       | Matriculado       | Sus turnos: quién y cuándo.                       |
| `/profesional/mi-agenda/tipos` | Matriculado       | Configura sus tipos de turno y duraciones.        |
| `/mis-turnos`                  | Paciente validado | Sus turnos, sin cuenta con contraseña.            |

Estados del video, para la agenda de escritorio: Libre, Nuevo, Reservado, Confirmado y Cancelado. La propuesta no los nombra. Se usan en la spec de UX y se confirman antes de fijarlos en la API.

## Wireframe

Ver [reserva y agenda](../wireframes.md#reserva-de-turno).
