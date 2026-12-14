# Reserva de turnos

Recorrido para la etapa 2. Junta la propuesta (reserva con DNI, sin turnos superpuestos, recordatorio el día anterior, chatbot, Google Calendar, teléfono) con el video de referencia, pasado a podología.

Donde el video agrega algo que el criterio de aceptación no nombra, está marcado como **referencia**. No se implementa como si ya estuviera firmado.

## Quién lo usa

La persona que pide el turno, muchas veces un adulto mayor o un familiar que lo ayuda. Después, el profesional, que mira el teléfono en la atención y necesita ver quién reservó y para cuándo.

## Recorrido en el teléfono

Una decisión por pantalla. Siempre se puede volver al paso anterior. El botón principal ocupa el ancho y mide al menos 48px.

1. **Profesional.** Título con el nombre del Colegio y un saludo corto. Pregunta: «¿Con quién se atiende?». Cada profesional es una pastilla grande. Cada uno tiene su propia agenda. _Referencia del video._ La propuesta habla de días y horarios libres y no obliga a elegir profesional primero; en un colegio con varias agendas, el video lo pone como primer paso.
2. **Prestación (tipo de turno).** Una tarjeta con el nombre y la duración, por ejemplo «Consulta — 30 min». Actualización 2026-12-14 (reunión del 2026-12-13): los tipos de turno y sus duraciones los configura **cada profesional** en `/profesional/mi-agenda/tipos`; no hay un catálogo único del Colegio. La primera visita es un tipo más largo y la agenda la marca. La lista completa la define el Colegio con los profesionales (PA-2.11).
3. **Día.** El mes arriba. Una tira horizontal de días. El día elegido muestra el nombre del día y un borde visible, no solo un cambio de color.
4. **Hora.** Pastillas agrupadas en MAÑANA y TARDE. Solo horarios libres. Si otra persona reserva ese horario, desaparece en el próximo sondeo y el 409 final decide. El detalle vigente está en la [spec de la etapa 2](specs/etapa-2-agenda-de-turnos.md).
5. **DNI.** Un solo campo, con etiqueta «DNI» y el teclado numérico. Sin cuenta ni contraseña.
6. **Resumen fijo.** Abajo, siempre visible: día, hora y profesional. Botón «Reservar». No reserva si el horario dejó de estar libre: se vuelve al paso de la hora y se explica con una frase.
7. **Confirmación.** Una marca clara, el texto «Turno reservado» y la fecha y la hora en grande. No hace falta interpretar un color.

```text
┌──────────────────────────┐
│ Colegio de Podólogos     │
│ ¿Con quién se atiende?   │
│ [ Ana Ejemplo ] [ Leo ]  │
├──────────────────────────┤
│ Consulta · 30 min        │
│ diciembre                │
│ [ lun 8 ] [ mar 9 ] [··] │
│ MAÑANA                   │
│ [ 09:00 ] [ 09:30 ]      │
│ TARDE                    │
│ [ 16:00 ] [ 16:30 ]      │
├──────────────────────────┤
│ mar 9 · 09:00 · Ana      │
│ [       Reservar       ] │
└──────────────────────────┘
```

Los nombres del dibujo son ficticios.

## Identificación

El DNI es el dato con el que la propuesta identifica a quien reserva. No se pide crear una clave. No se muestra el próximo turno de un DNI ni un historial: el backend lo rechaza por enumeración (RN-2.7).

Nombre y teléfono del paciente no están en el criterio de la reserva. El teléfono aparece en la etapa 4 como identificador clínico. No sumarlo al formulario de turno hasta que se decida.

## Confirmación, cambios y avisos

- La pantalla de confirmación es inmediata.
- El criterio de aceptación pide un WhatsApp el día anterior.
- _Referencia del video:_ también un aviso a las 24 h y otro a las 2 h, con dos acciones: «Confirmo» y «Reprogramar».
- _Referencia del video:_ la persona puede cancelar o reprogramar sola, y el profesional se entera en el momento.
- El chatbot de WhatsApp sirve para solicitar turnos. Qué conversación tiene que sostener no está detallado.
- Si un aviso no sale, se reintenta. _Referencia del video._ El proveedor (Twilio u otro, o el que ya use el Colegio) no está elegido. El envío depende de las condiciones de ese proveedor.
- El turno se refleja en el Google Calendar configurado. En la reunión se habló de una conexión para avisos en el celular. Falta decir si cada profesional conecta el suyo.

## Agenda de quien atiende

En el teléfono, «Mi agenda» abre el día de hoy: hora, nombre de quien reservó, estado. Esa es la vista rápida que pide la propuesta.

En el escritorio, la referencia del video es una barra lateral:

- Agenda
- Profesionales (en el video: prestadores)
- Horarios y bloqueos
- Recordatorios

La tabla del día dice la fecha y muestra la hora de la última actualización. Columnas: hora, quién reservó, profesional, estado.

Estados de la referencia: Libre, Nuevo, Reservado, Confirmado, Cancelado.

Horarios y bloqueos salen del video. Hacen falta para que existan «horarios libres», pero la propuesta no describe la pantalla. Se construyen como soporte de la agenda y se validan con quien opera el sistema.

## Qué no puede pasar

- Dos turnos en el mismo horario, aunque las dos personas reserven juntas.
- Un horario ocupado que siga apareciendo como libre.
- Un formulario largo antes de elegir el horario.
- Un recordatorio que obligue a instalar otra aplicación para lo único que pide el criterio: el aviso del día anterior por WhatsApp.

## Validación del paciente y sus turnos (actualización 2026-12-14)

La reunión del 2026-12-13 agregó la validación del paciente por el sistema, con un **código de acceso único**:

1. Al reservar por primera vez, el sistema envía un código de un solo uso (OTP) al contacto declarado. La reserva no muestra datos de otros turnos ni el próximo turno por DNI.
2. El paciente validado entra a `/mis-turnos` con su DNI y su código de acceso, sin crear una cuenta con contraseña. Ahí ve sus turnos y puede cancelar o reprogramar según las reglas de la agenda.
3. Si pierde el código, pide uno nuevo con OTP; el anterior se invalida.
4. Quién valida manualmente a un paciente que no puede completar el OTP queda abierto en PA-2.12. Hasta cerrarse, solo existe la validación automática.
5. El paciente nunca ve el código interno de afecciones ni datos clínicos.

El detalle de contrato está en la [spec de la etapa 2](specs/etapa-2-agenda-de-turnos.md).
