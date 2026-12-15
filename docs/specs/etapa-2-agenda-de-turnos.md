# Etapa 2 — Agenda de turnos

Estado: spec, sin implementar. Fecha: 2026-12-08.

Etapa resumida: [etapa resumida](../etapas/02-agenda-de-turnos.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-2-agenda-de-turnos.md). Roadmap del backend: [roadmap del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/roadmap/etapa-2-agenda-de-turnos.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Objetivo y alcance

Reunir la agenda en el sistema para que una persona pueda pedir turno con DNI sobre horarios libres, sin superposiciones, y para que el profesional vea rápido quién reservó y cuándo.

Base obligatoria: [UX de reserva de turnos](../ux-reserva-de-turnos.md) y el módulo de turnos del backend. No se copian acá: esta spec baja esa experiencia a pantallas, datos y pruebas.

**Contrato objetivo de la etapa.** Es `openapi/v1.yaml` más los cambios propuestos en la spec del backend, etapa 2. La reserva pública usa `GET /v1/publico/{tenantSlug}/turnos/profesionales` (`listProfesionalesAgenda`, `Pagina<ProfesionalAgenda>`), `GET /v1/publico/{tenantSlug}/turnos/disponibilidad` (`getDisponibilidadPublica`, `Disponibilidad`) y `POST /v1/publico/{tenantSlug}/turnos` (`createReservaPublica`, `Reserva` → `ReservaConfirmada`, `Idempotency-Key` requerida). Son propuestas de la spec del backend, etapa 2; hoy v1.yaml tiene rutas públicas más simples que el frontend no debe tomar como objetivo.

La operación de agenda vive en `/profesional/mi-agenda`. `/panel/agenda` queda diseñada pero detrás de P-4 y PA-2.8 del backend: mientras esa pregunta esté abierta, el backend no acepta `profesionalId` enviado por el cliente.

## 2. Dentro y fuera de alcance

**Dentro.** `/reservar` con una decisión por paso: profesional → día y hora → DNI → confirmación; no hay paso de prestación hasta P-13/PA-2.1; `/profesional/mi-agenda`; `/panel/agenda` diseñada detrás de P-4 y PA-2.8; diseño de autogestión del paciente detrás de PA-2.5 y [P-11](../preguntas-abiertas.md).

**Fuera.** Envío real de WhatsApp, chatbot y escritura en Google Calendar, que son backend; el frontend solo muestra el estado disponible. Historia clínica (etapa 4). Recordatorios de 24 h y 2 h hasta cerrar [P-10](../preguntas-abiertas.md). Autogestión pública de cancelación o reprogramación hasta PA-2.5 y P-11. El portal no es dependencia.

## 3. Roles

| Rol                  | Reserva        | Agenda propia | Agenda del panel               | Horarios y bloqueos |
| -------------------- | -------------- | ------------- | ------------------------------ | ------------------- |
| Público / `paciente` | Sí, sin sesión | No            | No                             | No                  |
| `profesional`        | A definir      | Sí            | Propio si el panel lo habilita | Sí según matriz     |
| `presidencia`        | A definir      | No            | A definir                      | A definir           |
| `secretaria`         | A definir      | No            | A definir                      | A definir           |
| `tesoreria`          | A definir      | No            | A definir                      | A definir           |

La reserva por DNI no crea cuenta ni convierte al paciente en usuario autenticado.
2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.
Las celdas abiertas no se resuelven en la interfaz.

## 4. Historias de usuario

### H-2.1 — elegir profesional

Trazabilidad: CA-2.1. Pantalla o pieza: /reservar — profesional.

- **Dado** una persona abre `/reservar` sin cuenta
- **Cuando** elige a la profesional ficticia usando el locator accesible `getByRole('radio', { name: 'Ana Ejemplo' })`.
- **Y** la API simulada responde 200 en `GET /v1/publico/{tenantSlug}/turnos/profesionales` (`listProfesionalesAgenda`) con `{ datos: [{ id: '<uuid>', nombreCompleto: 'Ana Ejemplo' }], siguienteCursor: null }`; propuesto en la spec del backend, etapa 2.
- **Entonces** la elección queda marcada con texto y borde, y el resumen fijo muestra «Ana Ejemplo».
- Test e2e: `e2e/etapa-2/reservar.spec.ts › «elige un profesional al reservar»`.

### H-2.2 — ver días con horarios libres y elegir uno

Trazabilidad: CA-2.1. Pantalla o pieza: /reservar — día.

- **Dado** ya eligió profesional
- **Cuando** avanza al paso de día y elige uno usando el locator accesible `getByRole('radio', { name: 'martes 9' })`.
- **Y** la API simulada responde 200 en `GET /v1/publico/{tenantSlug}/turnos/disponibilidad?profesionalId=<uuid>&desde=<fecha>&hasta=<fecha>` (`getDisponibilidadPublica`) con `{ zonaHoraria: '<zona>', huecos: [{ inicio: '<fecha-hora>', fin: '<fecha-hora>' }] }`.
- **Entonces** el día elegido queda visible en texto, la URL conserva `?profesional=&dia=` y solo aparecen días con huecos dentro de la ventana permitida.
- Test e2e: `e2e/etapa-2/reservar.spec.ts › «elige un día con horarios libres»`.

### H-2.3 — elegir una hora agrupada en mañana y tarde

Trazabilidad: CA-2.1. Pantalla o pieza: /reservar — hora.

- **Dado** ya eligió día
- **Cuando** abre las horas disponibles y elige una usando el locator accesible `getByRole('radio', { name: '09:00' })`.
- **Y** la API simulada responde 200 con `Disponibilidad` ficticia cuyos `huecos` incluyen uno de mañana y uno de tarde.
- **Entonces** las horas se agrupan bajo leyendas «Mañana» y «Tarde», la hora elegida tiene borde y check, y el resumen fijo muestra día y hora.
- Test e2e: `e2e/etapa-2/reservar.spec.ts › «elige una hora agrupada en mañana y tarde»`.

### H-2.4 — ingresar el DNI y reservar

Trazabilidad: CA-2.1. Pantalla o pieza: /reservar — DNI.

- **Dado** ya eligió profesional, día y hora
- **Cuando** ingresa `00.000.000` y confirma usando el locator accesible `getByRole('button', { name: 'Reservar' })`.
- **Y** la API simulada responde 201 en `POST /v1/publico/{tenantSlug}/turnos` (`createReservaPublica`, DTO `Reserva`, `Idempotency-Key` requerida) con `{ turnoId: '<uuid>', inicio: '<fecha-hora>', fin: '<fecha-hora>', estado: 'nuevo', profesional: { id: '<uuid>', nombreCompleto: 'Ana Ejemplo' } }`.
- **Entonces** se ve la pantalla «Turno reservado» con la fecha y la hora en grande; la respuesta no revela si el documento ya existía.
- Test e2e: `e2e/etapa-2/reservar.spec.ts › «reserva con DNI válido»`.

### H-2.5 — volver a elegir si el horario se ocupó

Trazabilidad: CA-2.2. Pantalla o pieza: /reservar — hora.

- **Dado** dos personas intentan reservar el mismo hueco en contextos distintos
- **Cuando** la segunda confirma después de que la primera ocupó el hueco usando el locator accesible `getByRole('button', { name: 'Reservar' })`.
- **Y** la API simulada responde 201 a la primera con `ReservaConfirmada` ficticia y 409 a la segunda con problem+json `codigo: 'TURNO_SUPERPUESTO'` en `POST /v1/publico/{tenantSlug}/turnos`.
- **Entonces** la segunda vuelve al paso de hora y lee «Ese horario se acaba de ocupar. Elija otro.» con la lista actualizada.
- Test e2e: `e2e/etapa-2/concurrencia.spec.ts › «muestra 409 y actualiza horarios»`.

### H-2.6 — ver desaparecer un horario tomado sin recargar

Trazabilidad: CA-2.2. Pantalla o pieza: /reservar — hora.

- **Dado** la persona está mirando las horas libres
- **Cuando** otra reserva ocupa ese horario y se completa el siguiente sondeo usando el locator accesible `getByRole('radio', { name: '09:30' })`.
- **Y** la API simulada responde primero 200 con un `hueco` ficticio y luego 200 con `huecos: []` en `getDisponibilidadPublica`.
- **Entonces** la pastilla 09:30 desaparece sin recargar y un texto informa «Se actualizaron los horarios disponibles».
- Test e2e: `e2e/etapa-2/sondeo.spec.ts › «oculta un horario tomado sin recargar»`.

### H-2.7 — entender la confirmación sin interpretar color

Trazabilidad: CA-2.1. Pantalla o pieza: /reservar — confirmación.

- **Dado** la reserva fue aceptada
- **Cuando** se muestra la confirmación.
- **Y** la API simulada responde 201 con `ReservaConfirmada` ficticia en estado `nuevo`.
- **Entonces** se leen «Turno reservado», día y hora en tamaño `cifra`, profesional y DNI enmascarado «terminado en 000». La aserción accesible principal es `getByRole('heading', { name: 'Turno reservado' })`; si no se cargó teléfono, también se lee «No va a recibir recordatorio por WhatsApp».
- Test e2e: `e2e/etapa-2/reservar.spec.ts › «muestra confirmación con fecha y hora grandes»`.

### H-2.8 — ver hoy en mi agenda

Trazabilidad: CA-2.3. Pantalla o pieza: /profesional/mi-agenda.

- **Dado** un profesional ficticio inició sesión
- **Cuando** abre «Mi agenda» usando el locator accesible `getByRole('link', { name: 'Mi agenda' })`.
- **Y** la API simulada responde 200 en `GET /v1/turnos?desde=<fecha>&hasta=<fecha>` (`listTurnos`) con `{ datos: [{ id: '<uuid>', inicio: '<fecha-hora>', fin: '<fecha-hora>', estado: 'nuevo', origen: '<origen>', paciente: { id: '<uuid>', nombreCompleto: '<nombre>', documentoTipo: 'DNI', documentoNumero: '00000000' }, telefonoContactoCargado: true }], siguienteCursor: null }`.
- **Entonces** se ve primero el día de hoy con hora, quién reservó y estado en texto: «Nuevo», «Confirmado» o «Cancelado».
- Test e2e: `e2e/etapa-2/mi-agenda.spec.ts › «profesional ve hoy con hora persona y estado»`.

### H-2.9 — ver el día en vivo en el panel

Trazabilidad: sin CA directa. Pantalla o pieza: /panel/agenda.

- **Dado** una persona del panel con permiso abre la agenda diseñada
- **Cuando** consulta el día actual.
- **Y** la API simulada responde 200 en `GET /v1/turnos` con turnos ficticios del profesional del contexto; no se envía `profesionalId` porque PA-2.8 sigue abierta.
- **Entonces** la pantalla explica que la vista completa del panel queda detrás de P-4 y PA-2.8; mientras tanto muestra solo lo que el contrato permite y la frescura «Actualizado hace X min». La aserción accesible principal es `getByRole('heading', { name: 'Agenda del día' })`.
- Test e2e: `e2e/etapa-2/panel-agenda.spec.ts › «panel ve agenda del día con frescura»`.

### H-2.10 — configurar horario semanal

Trazabilidad: sin CA directa. Pantalla o pieza: /profesional/mi-agenda — horarios.

- **Dado** el profesional edita sus horarios
- **Cuando** define franjas ficticias y guarda usando el locator accesible `getByRole('button', { name: 'Guardar horarios' })`.
- **Y** la API simulada responde 200 en `PUT /v1/agenda/horarios` (`replaceHorarios`, DTO `HorarioSemanal { franjas[{diaSemana,horaInicio,horaFin,duracionTurnoMinutos}] }`) o 400 si las franjas se solapan.
- **Entonces** se lee «Horarios guardados» y la disponibilidad posterior solo ofrece huecos dentro de esas franjas.
- Test e2e: `e2e/etapa-2/horarios.spec.ts › «guarda el horario semanal»`.

### H-2.11 — bloquear un intervalo

Trazabilidad: sin CA directa. Pantalla o pieza: /profesional/mi-agenda — bloqueos.

- **Dado** hay una agenda configurada
- **Cuando** se bloquea un intervalo libre usando el locator accesible `getByRole('button', { name: 'Bloquear horario' })`.
- **Y** la API simulada responde 201 en `POST /v1/agenda/bloqueos` (`createBloqueo`, DTO `BloqueoAlta`) y 409 con `codigo: 'INTERVALO_OCUPADO'` si ya está ocupado.
- **Entonces** en éxito se lee «Horario bloqueado»; en conflicto, «Ese intervalo ya está ocupado. Elija otro.». Borrar un bloqueo usa confirmación destructiva y `DELETE /v1/agenda/bloqueos/{bloqueoId}`.
- Test e2e: `e2e/etapa-2/bloqueos.spec.ts › «bloquea un intervalo y traduce el 409»`.

### H-2.12 — ver el estado del recordatorio del día anterior

Trazabilidad: CA-2.4. Pantalla o pieza: /profesional/mi-agenda — recordatorio.

- **Dado** existe un turno ficticio para mañana
- **Cuando** el profesional abre el detalle del turno usando el locator accesible `getByRole('button', { name: 'Ver recordatorio' })`.
- **Y** la API simulada responde 200 en `GET /v1/notificaciones` (`listNotificaciones`) con `{ datos: [{ id: '<uuid>', turnoId: '<uuid>', canal: 'whatsapp', plantilla: '<plantilla>', programadaPara: '<fecha>', estado: 'programada', intentos: 0, enviadaEn: null, ultimoErrorCodigo: null }], siguienteCursor: null }` y 200 en `GET /v1/turnos/{turnoId}` con `TurnoAgenda.telefonoContactoCargado` para saber si hay teléfono.
- **Entonces** se lee «Recordatorio del día anterior» y su estado en texto; si no hay teléfono, se aclara que no se programó. El envío real se prueba en el backend.
- Test e2e: `e2e/etapa-2/recordatorios.spec.ts › «muestra estado del recordatorio del día anterior»`.

### H-2.13 — no inventar el reflejo en el calendario

Trazabilidad: CA-2.5. Pantalla o pieza: /profesional/mi-agenda — detalle del turno.

- **Dado** un turno ficticio existe en la agenda y la conexión con Google Calendar sigue abierta en PA-2.7
- **Cuando** el profesional abre el detalle usando el locator accesible `getByRole('button', { name: 'Ver turno' })`.
- **Y** la API simulada responde 200 en `GET /v1/turnos/{turnoId}` (`getTurno`) con `TurnoAgenda` ficticio, sin campos de integración con calendario.
- **Entonces** el detalle muestra hora, persona y estado, no muestra un estado de sincronización ni un botón de calendario que el contrato no provee.
- Test e2e: `e2e/etapa-2/calendario.spec.ts › «no inventa estado de reflejo en calendario»`.

### H-2.14 — completar la reserva en 360px con una mano

Trazabilidad: CA-2.6. Pantalla o pieza: /reservar completo.

- **Dado** una persona usa un celular angosto y una sola mano
- **Cuando** recorre todos los pasos usando el locator accesible `getByRole('button', { name: 'Continuar' })`.
- **Y** la API simulada responde 200 con `Disponibilidad` ficticia y 201 con `ReservaConfirmada` ficticia al reservar.
- **Entonces** todos los botones miden al menos 48px, el resumen fijo no tapa el foco, no hay scroll horizontal y el flujo termina en confirmación.
- Test e2e: `e2e/etapa-2/mobile.spec.ts › «completa la reserva en 360px sin desplazamiento horizontal»`.

## 5. Reglas de negocio visibles en la UI

- **RN-2.1.** Solo se ofrecen huecos devueltos por `getDisponibilidadPublica`. Nunca se muestra un hueco ocupado como libre; «Libre» no es estado de turno, es hueco.
- **RN-2.2.** Un 409 nunca se presenta como error técnico: vuelve al paso de hora con «Ese horario se acaba de ocupar. Elija otro.»
- **RN-2.3.** DNI: solo dígitos, 7 u 8; se aceptan puntos al escribir y se normaliza antes de enviar. En la confirmación se muestra enmascarado.
- **RN-2.4.** No hay cuenta ni contraseña para reservar.
- **RN-2.5.** `telefono` es opcional en formato E.164, con prefijo +54 sugerido. Si no hay teléfono, la confirmación dice «No va a recibir recordatorio por WhatsApp»; pedirlo sigue siendo decisión de UX del Colegio en [P-29](../preguntas-abiertas.md).
- **RN-2.6.** Estados visibles: «Nuevo», «Confirmado» y «Cancelado»; «Reservado» solo aparece si [P-12](../preguntas-abiertas.md) habilita ese estado.
- **RN-2.7.** Las horas se formatean en la zona horaria del tenant, no en la del navegador.
- **RN-2.8.** La reserva se permite hasta 60 días (PA-2.9). La consulta de disponibilidad tiene ventana máxima de 31 días desde hoy.
- **RN-2.9.** `422 TOPE_DE_TURNOS` se muestra como «Ya tiene turnos pedidos con ese DNI. Para pedir otro, primero tiene que pasar o cancelarse alguno.», sin revelar cantidad ni turnos.
- **RN-2.10.** La respuesta de reserva no revela si el documento existía y la UI no muestra el próximo turno por DNI (RN-2.7 del backend).
- **RN-2.11.** El resumen fijo está siempre visible y no tapa el foco; se reserva espacio con `env(safe-area-inset-bottom)`.
- **RN-2.12.** Cancelar un turno pide confirmación y dice que libera el horario.
- **RN-2.13.** Un 404 del profesional en disponibilidad se muestra como «Este profesional no tiene turnos disponibles por ahora.».
- **RN-2.14.** La agenda no usa «al día» ni otros estados económicos; solo estados del turno.

## 6. Pantallas y rutas

### Reserva — profesional

- **Ruta y grupo:** `/reservar`, grupo `(publico)`; paso inicial con estado en query string
- **Propósito:** elegir primero una sola cosa: con quién se atiende.
- **Quién:** Público y paciente sin sesión.
- **Componentes:** `ToggleGroup` tipo radio para profesionales, `Field`, `Button`, `Progress` textual «Paso 1 de 3», resumen fijo.
- **Datos:** `GET /v1/publico/{tenantSlug}/turnos/profesionales` (`listProfesionalesAgenda`, DTO `Pagina<ProfesionalAgenda { id, nombreCompleto }>`; propuesto en la spec del backend, etapa 2; hoy v1.yaml: no existe). Se pide desde el servidor de Next al renderizar `/reservar`, con caché de 300 s (decisión del 2026-12-08); no desde el navegador. No hay catálogo de prestaciones: el paso no existe hasta P-13/PA-2.1.
- **Estados:**
  - Cargando: skeleton con la forma de las pastillas grandes con nombres de profesionales y el botón continuar; no un spinner solo.
  - Vacío: Todavía no hay profesionales con turnos disponibles por ahora.
  - Error: «No pudimos cargar los profesionales disponibles. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: cada profesional es una pastilla grande con nombre; no se muestran datos de contacto.
- **Acciones y feedback:** Elegir profesional guarda `?profesional=`; «Continuar» avanza y mueve el foco al título del siguiente paso; «Volver» conserva lo elegido.
- **Responsive:** Mobile: una columna y pastillas apiladas; sm: dos columnas si entran; md/lg: elección a la izquierda y resumen a la derecha; xl: ancho acotado.
- **Caché:** El listado candidato del padrón puede cachearse corto con tag `padron`; la disponibilidad no.

### Reserva — día

- **Ruta y grupo:** `/reservar?profesional=<id>`, grupo `(publico)`
- **Propósito:** elegir un día con horarios libres.
- **Quién:** Público y paciente.
- **Componentes:** tira de días con `ToggleGroup`, botones «Días anteriores» y «Días siguientes», `Skeleton`, resumen fijo.
- **Datos:** `GET /v1/publico/{tenantSlug}/turnos/disponibilidad?profesionalId&desde&hasta` (`getDisponibilidadPublica`, DTO `Disponibilidad { zonaHoraria, huecos[{inicio, fin}] }`; propuesto en la spec del backend, etapa 2; hoy v1.yaml: `GET /v1/turnos/disponibilidad` con `getDisponibilidad`). Por P-42 se llama desde el navegador, sin token ni credenciales; ventana máxima de 31 días y reserva hasta 60 días.
- **Estados:**
  - Cargando: skeleton con la forma de la tira de días y los botones de días anteriores y siguientes; no un spinner solo.
  - Vacío: No hay días con horarios libres en la ventana consultada. Pruebe con días siguientes.
  - Error: «No pudimos cargar los días disponibles. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: solo se ven días con huecos libres; el día elegido se comunica con texto y borde.
- **Acciones y feedback:** Los botones de navegación de días son la alternativa a deslizar (WCAG 2.5.7). La selección actualiza `?dia=`.
- **Responsive:** Mobile: tira horizontal con botones visibles y resumen abajo; tablet/desktop: dos columnas sin cambiar el orden.
- **Caché:** No se cachea disponibilidad.

### Reserva — hora

- **Ruta y grupo:** `/reservar?profesional=<id>&dia=<fecha>`, grupo `(publico)`
- **Propósito:** elegir una hora libre agrupada en mañana y tarde.
- **Quién:** Público y paciente.
- **Componentes:** `FieldSet`/`FieldLegend` «Mañana» y «Tarde», pastillas de hora con `ToggleGroup`, `Alert` para 409, resumen fijo.
- **Datos:** Mismo endpoint objetivo `getDisponibilidadPublica`. Se refresca por sondeo cada 30 s con pestaña visible y al recuperar foco; el canal propio queda condicionado a PA-2.4. Supabase Realtime no aplica con Neon (ADR 0008 del backend).
- **Estados:**
  - Cargando: skeleton con la forma de los grupos «Mañana» y «Tarde» con pastillas de horarios; no un spinner solo.
  - Vacío: No hay horarios libres para ese día. Vuelva y elija otro día.
  - Error: «No pudimos cargar los horarios. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: solo aparecen huecos libres; la selección muestra borde, check y texto.
- **Acciones y feedback:** Si el horario se ocupó: «Ese horario se acaba de ocupar. Elija otro.» y la lista se actualiza. El resumen queda visible sin tapar el foco.
- **Responsive:** Mobile: pastillas de 48px en grilla de dos o tres columnas; md: más columnas; lg: elección izquierda y resumen derecha.
- **Caché:** No se cachea; el sondeo solo consulta disponibilidad pública, nunca DNI.

### Reserva — DNI y confirmación

- **Ruta y grupo:** `/reservar?profesional=<id>&dia=<fecha>&hora=<inicio>`, grupo `(publico)`
- **Propósito:** identificar a quien reserva con DNI y confirmar sin crear cuenta.
- **Quién:** Público y paciente.
- **Componentes:** `Field`, `Input` de DNI con `inputmode="numeric"` y `autocomplete="off"`, `Input` opcional de celular diseñado detrás de P-29, resumen fijo, `Button`, pantalla de éxito.
- **Datos:** `POST /v1/publico/{tenantSlug}/turnos` (`createReservaPublica`, DTO `Reserva { profesionalId, documentoTipo?, documentoNumero, nombreCompleto?, telefono?, inicio, fin }`, header `Idempotency-Key` requerida; 201 `ReservaConfirmada { turnoId, inicio, fin, estado, profesional{id,nombreCompleto} }`; errores `400 SOLICITUD_INVALIDA`, `404 NO_ENCONTRADO`, `409 TURNO_SUPERPUESTO`, `422 FUERA_DE_HORARIO` o `TOPE_DE_TURNOS`, `428 IDEMPOTENCIA_REQUERIDA`, `429 DEMASIADAS_SOLICITUDES`; propuesto en la spec del backend, etapa 2; hoy v1.yaml: `POST /v1/turnos` con `createTurno`). Envío desde el navegador por P-42, con zod + react-hook-form y sin Server Action.
- **Estados:**
  - Cargando: skeleton con la forma de campo de DNI, el resumen fijo con día, hora y profesional, y el botón reservar; no un spinner solo.
  - Vacío: No aplica: este paso es un formulario de confirmación, no un listado.
  - Error: «No pudimos reservar el turno. Conserve el DNI escrito, revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: «Turno reservado» con fecha y hora grandes, profesional y DNI enmascarado; si no hay teléfono, «No va a recibir recordatorio por WhatsApp».
- **Acciones y feedback:** «Reservar» se deshabilita durante el pedido para evitar doble envío. Si 409, vuelve al paso de hora. El celular es opcional y se muestra solo si [P-29](../preguntas-abiertas.md) lo confirma: «Celular para el recordatorio por WhatsApp», prefijo +54 sugerido y normalización E.164; sin teléfono, la confirmación aclara que no habrá recordatorio.
- **Responsive:** Mobile: un campo y botón ancho completo; tablet/desktop: resumen persistente al costado.
- **Caché:** Sin caché; DNI nunca en URL, logs ni analítica.

### Mi agenda

- **Ruta y grupo:** `/profesional/mi-agenda`, grupo `(profesional)`
- **Propósito:** que el profesional vea rápido fecha, hora y quién pidió cada turno.
- **Quién:** `profesional`.
- **Componentes:** lista por hora en mobile, `Table` desde lg, `Tabs` día/semana solo si aporta, `Badge` textual, `AlertDialog` para cancelar.
- **Datos:** `GET /v1/turnos?desde&hasta&estado` (`listTurnos`, DTO `Pagina<TurnoAgenda { id, inicio, fin, estado, origen, paciente{id,nombreCompleto|null,documentoTipo,documentoNumero}, telefonoContactoCargado }>`, solo turnos del profesional del contexto; errores 400/401/403/429), `GET /v1/turnos/{turnoId}` (`getTurno`, 404 uniforme si es ajeno), `GET /v1/pacientes/{pacienteId}/turnos` (`listTurnosPaciente`, historial opcional en el detalle), acciones `POST /v1/turnos/{turnoId}/confirmar`, `POST /v1/turnos/{turnoId}/cancelar` y `POST /v1/turnos/{turnoId}/reprogramar` con Bearer obligatorio (`confirmTurno`, `cancelTurno`, `rescheduleTurno`, DTO de reprogramación `ReprogramacionTurno { inicio, fin }`; 200 `TurnoAgenda`, 404 ajeno, `422 TRANSICION_INVALIDA` o `FUERA_DE_HORARIO`, reprogramar `409 TURNO_SUPERPUESTO`), `GET /v1/agenda/horarios` (`listHorarios`), `PUT /v1/agenda/horarios` (`replaceHorarios`, DTO `HorarioSemanal`, 400 si las franjas se solapan), `GET /v1/agenda/bloqueos` (`listBloqueos`, `Pagina<Bloqueo>`), `POST /v1/agenda/bloqueos` (`createBloqueo`, DTO `BloqueoAlta`, `409 INTERVALO_OCUPADO`), `DELETE /v1/agenda/bloqueos/{bloqueoId}` (`deleteBloqueo`, 204, 404 si no existe) y `GET /v1/notificaciones` (`listNotificaciones`, DTO `Pagina<Notificacion>`, filtros `estado`, `desde`, `hasta`). Todo sale del servidor con sesión.
- **Estados:**
  - Cargando: skeleton con la forma de la lista de horas del día y el detalle con quién reservó y estado; no un spinner solo.
  - Vacío: Todavía no hay turnos para el día elegido. Puede revisar otra fecha o configurar su agenda.
  - Error: «No pudimos cargar su agenda del día. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: la vista abre hoy y muestra hora, quién reservó y estado: Nuevo, Confirmado o Cancelado.
- **Acciones y feedback:** Navegar días sin perder contexto. Confirmar usa feedback directo; cancelar siempre pide confirmación; reprogramar muestra primero el resultado del conflicto.
- **Responsive:** Mobile: lista por hora con objetos grandes; md: dos columnas día/resumen; lg: tabla con hora, quién reservó, profesional y estado.
- **Caché:** Sin caché; `private, no-store`.

### Agenda del panel

- **Ruta y grupo:** `/panel/agenda`, grupo `(panel)`
- **Propósito:** diseñar la vista completa del panel mientras P-4 y PA-2.8 definen permisos y selección de profesional.
- **Quién:** matriz abierta para presidencia, secretaría y tesorería. Ver [P-4](../preguntas-abiertas.md) y PA-2.8.
- **Componentes:** `Table`, `Tabs`, `Sheet` de filtros en mobile, `Dialog` de detalle, `Alert`, `Button`, `ToggleGroup`.
- **Datos:** Pantalla diseñada detrás de P-4 y PA-2.8. El objetivo técnico comparte `GET /v1/turnos`, horarios, bloqueos y notificaciones, pero el backend no acepta `profesionalId` del cliente mientras PA-2.8 esté abierta; por eso no se implementa como operación principal.
- **Estados:**
  - Cargando: skeleton con la forma de la tabla del día, los filtros y el indicador de actualización; no un spinner solo.
  - Vacío: No hay turnos visibles para el día o el contrato todavía no habilita la vista completa del panel.
  - Error: «No pudimos cargar la agenda del panel. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se ven hora, quién reservó, profesional y estado, más «En vivo» o «Actualizado hace X min».
- **Acciones y feedback:** Horarios y bloqueos usan formularios cortos; 409 se traduce a ocupación. Recordatorios solo muestran lo que la API provea; calendario queda oculto mientras PA-2.7 no entre al contrato.
- **Responsive:** Mobile: lista por hora y filtros en hoja; md: tabla parcial; lg: tabla completa con acciones; xl: panel amplio.
- **Caché:** Sin caché; actualización por sondeo y 409 como decisión final.

### Autogestión del paciente por enlace

- **Ruta y grupo:** a definir; no entra en la navegación principal
- **Propósito:** permitir confirmar, cancelar o reprogramar desde el recordatorio solo cuando el backend defina prueba segura.
- **Quién:** paciente sin cuenta, según [P-30](../preguntas-abiertas.md).
- **Componentes:** `Card`, `Button`, `AlertDialog`, selector de nuevo horario si reprogramar entra.
- **Datos:** No tiene endpoint público objetivo. Confirmar, cancelar y reprogramar exigen Bearer del profesional en el contrato objetivo; la autogestión del paciente queda detrás de PA-2.5 y P-11. El backend solo usa tokens de acción en el webhook de WhatsApp para «Confirmo».
- **Estados:**
  - Cargando: skeleton con la forma de la tarjeta con el turno y las acciones de confirmar, cancelar o reprogramar; no un spinner solo.
  - Vacío: No aplica: la autogestión todavía no está habilitada y no lista datos sin un enlace válido.
  - Error: «No pudimos abrir la autogestión del turno. Use el contacto indicado por el profesional.»
  - Sin permiso: No aplica todavía: no existe acceso público habilitado; cualquier enlace futuro se valida en el backend.
  - Éxito: muestra el estado resultante en texto y la nueva fecha si corresponde.
- **Acciones y feedback:** Diseñada pero no habilitada hasta que exista token por mensaje no adivinable.
- **Responsive:** Mobile-first; una acción por pantalla y confirmación destructiva.
- **Caché:** Sin caché; `noindex`.

## 7. Flujos y formularios

### Reserva paso a paso

1. **Profesional.** La persona elige una pastilla grande. La selección se guarda en `?profesional=`.
2. **Día.** La tira muestra días con huecos. Botones «Días anteriores» y «Días siguientes» evitan depender de arrastrar.
3. **Hora.** Pastillas agrupadas con leyendas «Mañana» y «Tarde».
4. **DNI.** Un solo campo numérico. Error: «Ingrese un DNI de 7 u 8 dígitos.»
5. **Resumen fijo.** Día, hora y profesional siempre visibles. Botón «Reservar».
6. **Confirmación.** «Turno reservado» y la fecha/hora en grande.

Al avanzar, el foco va al título del paso. Volver conserva lo elegido porque el estado está en la URL. En tablet y escritorio la elección queda a la izquierda y el resumen a la derecha sin alterar el orden de lectura.

### Formulario de horarios y bloqueos

Los horarios semanales usan `HorarioSemanal { franjas[{diaSemana,horaInicio,horaFin,duracionTurnoMinutos}] }` con reemplazo total transaccional; franjas solapadas devuelven 400. Los bloqueos usan `BloqueoAlta {inicio, fin, motivo?}` y el 409 `INTERVALO_OCUPADO` se traduce a «Ese intervalo ya está ocupado. Elija otro.». La duración del turno sale de `duracionTurnoMinutos` (PA-2.1), no de un catálogo de prestaciones.

### Tiempo real y sondeo

La disponibilidad se refresca por sondeo cada 30 s con pestaña visible y al recuperar foco; el rechazo final lo decide el 409. Supabase Realtime no aplica con Neon (ADR 0008 del backend). Un canal propio/SSE queda condicionado a PA-2.4 y [P-31](../preguntas-abiertas.md).

## 8. Experiencia de uso

La reserva está pensada para completarse con una mano: una decisión por paso, botones de 48px, texto grande, sin formulario largo previo. La barra de progreso dice «Paso 2 de 3» porque la secuencia real tiene tres decisiones: profesional, día y hora, y DNI con el botón «Reservar». La confirmación es el resultado, no un paso. Si hay un solo profesional con agenda, ese paso se salta y quedan dos.

El resumen fijo reduce memoria y errores. La confirmación no depende de un color: marca, texto y cifra grande. En la agenda, el profesional no interpreta una grilla compleja en el teléfono: ve una lista por hora con nombre y estado.

El indicador de frescura es honesto: «En vivo» solo cuando el tiempo real está conectado; si no, «Actualizado hace X min».

## 9. Seguridad y privacidad

- El DNI nunca va en la URL, logs, analítica, título de página ni canal de tiempo real.
- La confirmación muestra «DNI terminado en 000»; no el documento completo.
- La reserva no devuelve ni muestra turnos de otras personas.
- Confirmar, cancelar y reprogramar exigen Bearer del profesional en el contrato objetivo. La autogestión del paciente no se habilita: queda detrás de PA-2.5 y P-11; el backend solo usa tokens de acción en el webhook de WhatsApp para «Confirmo».
- Rate limiting corresponde al backend; el frontend traduce 429 a espera comprensible.
- Agenda y disponibilidad no se cachean.
- `/reservar` no pide permisos de cámara, micrófono ni geolocalización.

## 10. Requisitos no funcionales

Además de la base de la etapa 0:

- Todo el flujo es usable en 360px sin desplazamiento horizontal y con objetivos de al menos 48px.
- Alternativa a arrastrar en la tira de días (WCAG 2.5.7).
- El resumen fijo no tapa el foco (2.4.11) ni el contenido en zoom 200%.
- `/reservar` difiere el cliente de sondeo para no inflar el JavaScript inicial.
- SEO limitado: `/reservar` puede indexarse si se decide, pero no expone datos; la confirmación no se indexa.
- El rendimiento de agenda se apoya en listas simples; no se usa una grilla de calendario pesada en mobile.

## 11. Estrategia de tests

- e2e por historia con API simulada.
- Test de carrera: dos contextos del navegador reservan el mismo hueco; uno recibe confirmación y otro el 409 traducido. La API simulada decide el orden.
- Test de desaparición de hueco con sondeo acelerado por variable de prueba.
- axe en cada paso del flujo y en las agendas.
- Visual del flujo en celular, tablet y escritorio.
- Unitarios de validación del DNI, normalización con puntos y formato de hora por zona del tenant.
- CA-2.4 y CA-2.5: el envío de WhatsApp y la escritura en Google Calendar se prueban en el backend; el frontend cubre solo lo que la UI muestra.

## 12. Dependencias

Depende de la etapa 0 y de la etapa 1 para sesión, cuentas y legajos/profesionales. Depende del backend etapa 2: disponibilidad, turnos, agenda, horarios, bloqueos, notificaciones, webhook de WhatsApp y Google Calendar.

No depende del portal público. La conexión con historia clínica es blanda: un paciente puede existir primero como turno y después en etapa 4.

## 13. Riesgos y mitigaciones

| Riesgo                                                     | Mitigación                                                                                    |
| ---------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| El YAML publicado aún no trae las rutas públicas objetivo. | Implementar mocks según la spec del backend y esperar publicación del contrato.               |
| La autogestión del paciente sigue sin prueba segura.       | Mantenerla detrás de PA-2.5/P-11; las acciones objetivo son del profesional con Bearer.       |
| Un canal propio de tiempo real todavía no está definido.   | Sondeo como mecanismo principal; Supabase Realtime no aplica con Neon y PA-2.4 queda abierta. |
| El catálogo de prestaciones no existe.                     | [P-13](../preguntas-abiertas.md); no mostrar paso si no hay datos.                            |
| La zona horaria del navegador difiere de la del Colegio.   | Formatear siempre con la zona del tenant.                                                     |
| Adultos mayores abandonan si el flujo es largo.            | Una decisión por paso, resumen persistente y pruebas reales con usuarios.                     |

## 14. Preguntas abiertas

- [P-1](../preguntas-abiertas.md): alcance de la primera entrega.
- [P-10](../preguntas-abiertas.md): recordatorios.
- [P-11](../preguntas-abiertas.md): cancelar y reprogramar.
- [P-12](../preguntas-abiertas.md): estados.
- [P-13](../preguntas-abiertas.md): prestaciones.
- [P-14](../preguntas-abiertas.md): Google Calendar.
- [P-15](../preguntas-abiertas.md): chatbot.
- [P-16](../preguntas-abiertas.md): proveedor de WhatsApp.
- [P-28](../preguntas-abiertas.md): profesionales en la reserva.
- [P-29](../preguntas-abiertas.md): teléfono en la reserva.
- [P-30](../preguntas-abiertas.md): publicación en v1.yaml de la autorización propuesta para confirmar, cancelar y reprogramar.
- PA-2.4: canal propio de tiempo real.
- PA-2.5: autogestión del paciente.
- PA-2.7: conexión con Google Calendar.
- PA-2.8: agenda del panel y selección de profesional.
- [P-31](../preguntas-abiertas.md): tiempo real.

## 15. Desglose de tareas

| Tarea  | Qué incluye                                                                                                                     | Terminado cuando                                                                           |
| ------ | ------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| T-2.01 | Definir la máquina de pasos de `/reservar` con estado en URL y foco al título de cada paso.                                     | Navegación atrás/adelante del navegador conserva profesional, día y hora en e2e.           |
| T-2.02 | Construir selección de profesional con `listProfesionalesAgenda` objetivo y mock alineado hasta su publicación en v1.yaml.      | `e2e/etapa-2/reservar.spec.ts › «elige un profesional al reservar»` pasa.                  |
| T-2.03 | Construir tira de días con alternativa a deslizar y lectura de disponibilidad.                                                  | Test de día verde y sin scroll horizontal.                                                 |
| T-2.04 | Construir selector de horas agrupadas en Mañana/Tarde con resumen fijo accesible.                                               | Test de hora y axe del paso verdes.                                                        |
| T-2.05 | Construir formulario DNI con validación, normalización y reserva.                                                               | Test de reserva 201 y errores de campo verdes.                                             |
| T-2.06 | Implementar manejo 409 con vuelta al paso de hora y lista actualizada.                                                          | Test de carrera con dos contextos verde.                                                   |
| T-2.07 | Implementar sondeo cada 30 s visible como mecanismo principal, con interfaz preparada para un canal propio si PA-2.4 lo define. | Test de desaparición del hueco verde con sondeo acelerado por variable de prueba.          |
| T-2.08 | Construir confirmación con fecha/hora grandes y DNI enmascarado.                                                                | Test y captura visual en tres viewports.                                                   |
| T-2.09 | Construir `/profesional/mi-agenda` con hoy, navegación de días y estados en texto.                                              | `e2e/etapa-2/mi-agenda.spec.ts › «profesional ve hoy con hora persona y estado»` pasa.     |
| T-2.10 | Diseñar `/panel/agenda` detrás de P-4/PA-2.8, sin enviar `profesionalId` ni inventar acceso.                                    | Test del panel y visual verdes.                                                            |
| T-2.11 | Construir edición de horarios semanales con `HorarioSemanal` objetivo.                                                          | Test de guardado verde con API simulada; sin inventar campos fuera del esquema acordado.   |
| T-2.12 | Construir bloqueos con traducción de 409.                                                                                       | Test de bloqueo y conflicto verde.                                                         |
| T-2.13 | Mostrar estado de recordatorios con `listNotificaciones`.                                                                       | Test de estado verde con datos ficticios; si no hay esquema, queda aviso de no disponible. |
| T-2.14 | Mantener Google Calendar oculto mientras P-14/PA-2.7 no entre al contrato.                                                      | Test verifica que no aparece un estado de sincronización inventado.                        |
| T-2.15 | Diseñar autogestión del paciente detrás de PA-2.5/P-11, sin habilitarla insegura.                                               | Revisión confirma que no hay acciones públicas sin token definido.                         |
| T-2.16 | Actualizar `mapa-del-sitio.md`, `integracion-api.md` y `backlog.md` si cambian rutas o contrato.                                | Los documentos no contradicen la spec.                                                     |
| T-2.17 | Prueba de aceptación y capacitación breve con el Colegio.                                                                       | Checklist fuera de git completo y observaciones registradas.                               |
| T-2.18 | Implementar confirmar, cancelar y reprogramar en `/profesional/mi-agenda` con Bearer y traducción de 409/422.                   | Tests de transición, confirmación destructiva y conflicto de reprogramación verdes.        |

## 16. Actualización 2026-12-14 — tipos de turno configurables, validación del paciente y confirmación de recordatorios

Salida de la [reunión con el Colegio del 2026-12-13](../referencias/reunion-2026-12-13.md) (punto 8 de requerimientos y sección «Turnos y notificaciones»). **Esta sección manda sobre cualquier sección anterior que difiera**; en particular, reemplaza el paso «Prestación» del recorrido de reserva (que era referencia del video) por la elección de tipo de turno del profesional. Mandan el contrato y las reglas del backend: [spec de la etapa 2 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-2-agenda-de-turnos.md) (sección 16: RN-2.33 a RN-2.40 y HU-2.21 a HU-2.28) y [ADR 0026 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/adr/0026-tipos-de-turno-configurables-por-profesional.md) (tipos y duraciones configurables por profesional).

Permisos nuevos que la interfaz consume tal como llegan en `/v1/auth/me`: `tipo_turno.configurar` (solo el profesional, alcance propio) y `paciente.validar` (en «A definir» para todos los roles: denegado, sin pantalla de validación manual hasta PA-2.12).

### 16.1 Historias de usuario agregadas

#### H-2.15 — configurar tipos de turno propios

**Dado** el profesional en `/profesional/mi-agenda/tipos` sin tipos cargados.
**Cuando** crea «Consulta» de 40 minutos y después «Control» de 20.
**Entonces** la lista los muestra en orden con nombre, duración y las marcas «Primera visita» y «Visible en la reserva» cuando aplican.
**Y cuando** intenta crear otro tipo con el nombre «consulta» en otra capitalización, **entonces** el `422 TIPO_DE_TURNO_DUPLICADO` se muestra como «Ya tenés un tipo de turno con ese nombre.»
**Y cuando** intenta marcar una segunda primera visita activa, **entonces** el mismo error se muestra como «Solo puede haber un tipo de primera visita activo.»
**Y cuando** edita la duración de un tipo con turnos ya agendados, **entonces** el formulario avisa antes de guardar: «Los turnos ya agendados no cambian: conservan su horario y su duración original.»
**Y cuando** desactiva o borra un tipo, **entonces** una confirmación explica que sale de la reserva pública pero los turnos agendados no se tocan.

#### H-2.16 — guiar al profesional sin tipos

**Dado** un profesional con franjas horarias pero sin tipos de turno activos y visibles.
**Cuando** entra a `/profesional/mi-agenda`.
**Entonces** una banda informativa le dice «Tu agenda todavía no ofrece turnos porque no tenés tipos de turno configurados.» con el enlace «Configurar tipos de turno» y ningún tono de error.
**Y dado** un visitante de la reserva pública, **cuando** elige ese profesional, **entonces** el paso de tipo muestra «Este profesional no tiene turnos disponibles por ahora.» en vez de una lista vacía sin explicación.

#### H-2.17 — elegir el tipo en la reserva pública

**Dado** la reserva en `/reservar` con el profesional ya elegido y sus tipos visibles: «Consulta — 40 minutos», «Control — 20 minutos» y «Primera visita — 60 minutos».
**Cuando** la persona avanza al paso de tipo.
**Entonces** cada tipo es una tarjeta grande con nombre y duración en texto claro, de a una elección por paso como el resto del recorrido.
**Y cuando** elige «Consulta», **entonces** el paso de horarios solo muestra huecos donde entran los 40 minutos completos, y el resumen fijo agrega el tipo elegido: «mar 9 · 09:00 · Consulta · Ana».
**Y cuando** el hueco elegido se ocupa, **entonces** el 409 vuelve al paso de hora con el mismo texto de siempre, sin perder el tipo elegido.

#### H-2.18 — el paciente se valida y recibe su código

**Dado** una persona que reservó con su DNI y teléfono, sin cuenta.
**Cuando** entra a `/mis-turnos`, ingresa su DNI y completa el código de un solo uso que le llega por WhatsApp.
**Entonces** ve sus turnos y un aviso: «Tu código de acceso es `KX7TF4PQ2M` (ejemplo ficticio). Guardalo: la próxima vez podés entrar con ese código en lugar del DNI.» — el código real jamás en documentación ni fixtures — y queda validada por el sistema sin ningún trámite extra.
**Y cuando** entra de nuevo con el código en lugar del DNI, **entonces** recibe un nuevo código de un solo uso en su WhatsApp y entra igual.

#### H-2.19 — rotar el código de acceso

**Dado** la paciente dentro de `/mis-turnos` con su sesión de portal vigente.
**Cuando** elige «Cambiar mi código de acceso» y confirma.
**Entonces** ve el código nuevo una sola vez en pantalla grande, con el texto «Anotalo ahora: no se vuelve a mostrar. El código anterior dejó de funcionar.»
**Y cuando** la sesión de 30 minutos venció, **entonces** la acción no está disponible y tiene que entrar de nuevo con OTP.

#### H-2.20 — reprogramar cambiando el tipo

**Dado** un turno propio del profesional con tipo «Control».
**Cuando** lo reprograma desde `/profesional/mi-agenda` cambiando al tipo «Consulta» de 40 minutos.
**Entonces** el selector de horarios solo ofrece huecos donde entran los 40 minutos; si elige uno donde no entra, el `422 FUERA_DE_HORARIO` se muestra como «Ese horario no alcanza para este tipo de turno. Elegí otro.»
**Y cuando** cambia el tipo por otro de igual duración sin mover el horario, **entonces** la interfaz lo confirma como reclasificación: «Se cambió el tipo del turno sin mover el horario.»

#### H-2.21 — iniciar la atención desde la agenda

**Dado** el profesional en `/profesional/mi-agenda` con un turno de hoy marcado como primera visita.
**Cuando** abre el detalle del turno.
**Entonces** ve la acción «Iniciar atención» que lleva a `/profesional/atencion/[turnoId]` de la etapa 4, y la marca «Primera visita» visible en texto.
**Y cuando** la etapa 4 todavía no está implementada, **entonces** la acción no se muestra: no hay enlaces a pantallas inexistentes.

### 16.2 Reglas visibles agregadas

- **RN-2.15.** Los tipos de turno son del profesional y solo él los gestiona. La interfaz no precarga ningún tipo de negocio ni sugiere duraciones clínicas como si fueran del Colegio; los ejemplos de la reunión (15, 30 y 40 minutos, primera visita más larga) son ejemplos del profesional, no contenido precargado. La lista completa la define el Colegio con los profesionales en PA-2.11.
- **RN-2.16.** La elección del tipo es un paso del paciente en la reserva pública, anterior a la disponibilidad. El profesional puede mantener tipos solo internos con `visible_en_reserva = false`; esos no aparecen en la reserva ni en el paso de tipo, y la interfaz lo explica en la lista con la marca «Solo interno».
- **RN-2.17.** Cambios de configuración nunca tocan turnos agendados: editar duración, desactivar o borrar un tipo no cancela, mueve ni invalida turnos existentes. La agenda los muestra igual, con el nombre actual del tipo o la nota «tipo desactivado» en texto cuando corresponda.
- **RN-2.18.** La marca «Primera visita» es declarativa y visible: aparece en el detalle del turno del profesional y en la confirmación de reserva cuando el tipo la tiene. Nunca se usa para bloquear la reserva ni para autocompletar nada clínico.
- **RN-2.19.** La disponibilidad se consulta por tipo: la interfaz nunca mezcla huecos de tipos distintos en una misma grilla y el tipo elegido queda en la URL (`?tipo=`) como el resto del estado del recorrido.
- **RN-2.20.** El código de acceso del paciente nunca es el DNI ni se parece a una contraseña pedida por formulario: la pantalla lo presenta como un dato para guardar, con la explicación de que entrar con el código igualmente pide el código de un solo uso del WhatsApp. El código por sí solo no abre nada.
- **RN-2.21.** Ingresar un código inexistente y uno existente produce exactamente la misma pantalla («Si el código es tuyo, te llega un mensaje de WhatsApp.»), igual que el circuito por DNI. La interfaz no distingue existencia.
- **RN-2.22.** El código se muestra completo solo dos veces en la vida del paciente: al validarse por primera vez y al rotarlo. En `/mis-turnos` no se lista de nuevo salvo la vista de perfil autenticada del portal; nunca aparece en la URL, en el título de la página ni en mensajes de error.
- **RN-2.23.** No existe validación manual de pacientes en la interfaz hasta PA-2.12: ninguna pantalla del panel ofrece «validar paciente», porque el permiso está «A definir» y eso significa denegado. La validación automática del sistema no necesita pantalla.
- **RN-2.24.** Los recordatorios de WhatsApp quedan confirmados por la reunión tal como estaban: un día antes y dos horas antes, con botón para confirmar asistencia. La interfaz del profesional muestra el estado del recordatorio como hasta ahora, sin inventar estados de confirmación que el backend no expone.
- **RN-2.25.** «Primera visita» más larga es una marca del tipo, no una regla de interfaz: la duración que se muestra es siempre la configurada por el profesional, sin ajustes ni supuestos.
- **RN-2.26.** El contexto de uso de la reunión (reservas con una semana de anticipación, agendas llenas a unos cinco días) no cambia ninguna ventana visible: la reserva sigue ofreciendo la ventana que fije el backend, sin carteles de «queda poco tiempo» inventados.

### 16.3 Pantallas y rutas agregadas o modificadas

#### `/profesional/mi-agenda/tipos` (nueva, grupo profesional)

- Propósito: CRUD de los tipos de turno propios.
- Guardia: permiso `tipo_turno.configurar`; cualquier otro rol ve el estado «Sin permiso».
- Datos: `GET/POST/PUT/DELETE /v1/agenda/tipos-turno`.
- Componentes: lista de tipos con nombre, duración en minutos en texto («40 minutos»), marcas «Primera visita», «Visible en la reserva»/«Solo interno» e «Inactivo»; formulario con nombre (2 a 80 caracteres), duración numérica (5 a 240), casillas de primera visita, visibilidad y activo, y orden de exhibición.
- Estados: carga con esqueleto; vacío guiado («Todavía no configuraste tipos de turno. Sin tipos, tu agenda no ofrece horarios.») con la acción «Crear el primer tipo»; error con reintento; sin permiso estándar.
- Advertencia no bloqueante: cuando la duración no es múltiplo de la unidad de grilla de sus franjas, una nota explica que pueden quedar minutos sin aprovechar entre turnos, con enlace a la edición de horarios. Nunca bloquea el guardado.
- En móvil, una tarjeta por tipo y el formulario a pantalla completa; en escritorio, lista a la izquierda y formulario a la derecha.

#### Reserva pública — paso de tipo (modificada)

- El paso «Prestación» de referencia queda reemplazado por el paso «Tipo de turno» con los datos reales del profesional: `GET /v1/publico/{tenantSlug}/turnos/profesionales` ya trae `tiposTurno` embebido, así que no hay llamada extra y la caché de 300 s del servidor de Next se aprovecha.
- Tarjetas grandes con nombre y duración; sin precios ni términos clínicos que el profesional no haya escrito. Si el profesional no tiene tipos visibles, el estado vacío es el de H-2.16.
- El tipo elegido entra al resumen fijo y a la URL; la disponibilidad se pide con `tipoTurnoId` y la reserva envía el mismo identificador.

#### `/mis-turnos` — portal del paciente (nueva, grupo público, `noindex`)

- Propósito: autogestión del paciente validado por OTP, sin cuenta con contraseña.
- Acceso: ingreso con DNI o con código de acceso, un solo campo con dos modos explicados en texto; después el código de un solo uso de WhatsApp. La sesión de portal dura 30 minutos y la interfaz avisa antes de vencer con la opción de renovar.
- Qué muestra: sus turnos próximos con profesional, tipo, fecha y hora en grande; acciones de cancelar y reprogramar según el circuito ya especificado; su estado de validación y su código de acceso en la sección «Mi acceso»; la acción de rotación de H-2.19.
- Estados: carga con esqueleto de tarjetas; vacío («No tenés turnos pedidos.») con enlace a `/reservar`; error de red con reintento; código incorrecto con el mensaje uniforme de RN-2.21, nunca «el código no existe».
- El paciente nunca ve el código interno de afecciones, datos clínicos ni nada de otros pacientes. Sin caché compartida: `no-store` en todo lo autenticado del portal.

#### `/profesional/mi-agenda` — detalle del turno (modificada)

- El detalle suma el tipo del turno con su duración, la marca «Primera visita» en texto cuando corresponde y, cuando la etapa 4 esté implementada, la acción «Iniciar atención» hacia `/profesional/atencion/[turnoId]`.
- La reprogramación ofrece cambiar el tipo además del horario, con las validaciones de H-2.20.

#### Banda de agenda sin tipos (nueva, dentro de `/profesional/mi-agenda`)

- La banda informativa de H-2.16, visible solo cuando el profesional no tiene tipos activos y visibles. No es un error: usa el estilo informativo, no el destructivo.

### 16.4 Navegación, accesibilidad y estados

- «Tipos de turno» entra al menú del profesional dentro de la sección de agenda, visible solo con `tipo_turno.configurar`.
- `/mis-turnos` no entra a la navegación principal del sitio: se enlaza desde la confirmación de reserva («Guardá este enlace para ver tus turnos») y desde `/reservar`. Es `noindex` como todo lo personal.
- El ingreso por código de acceso tiene el teclado en modo texto con mayúsculas automáticas y sin autocompletado del navegador; el ingreso por DNI mantiene el teclado numérico. Los dos modos se explican con una sola frase cada uno y nunca pide ambos a la vez.
- El código nuevo tras la rotación se muestra en tipografía grande monoespaciada, con botón de copiar y la advertencia de que no se vuelve a mostrar. El botón de copiar tiene confirmación textual «Copiado», no solo un cambio de ícono.
- Las tarjetas de tipo en la reserva mantienen el mínimo de 48px, el foco visible y la selección con borde y texto, nunca solo color.

### 16.5 Estrategia de tests agregada

- E2E contra la API simulada de cada historia H-2.15 a H-2.21, en celular y escritorio: CRUD de tipos con duplicados, banda de agenda sin tipos, elección de tipo en la reserva con huecos según duración, validación con OTP y visualización del código, ingreso con código, rotación con invalidación del anterior, reprogramación con cambio de tipo.
- E2E de uniformidad: pedir OTP con código inexistente y con código real produce la misma pantalla.
- E2E de permisos: roles del panel sin acceso a `/profesional/mi-agenda/tipos`; ninguna ruta del panel ofrece validar pacientes.
- Unit: cálculo de huecos visibles por duración dentro del paso de hora, textos exactos de errores (`TIPO_DE_TURNO_DUPLICADO`, `TIPO_DE_TURNO_INVALIDO`, `FUERA_DE_HORARIO` con tipo), estado de la URL con `tipo`.
- Accesibilidad: axe sin violaciones serias en las pantallas nuevas; el aviso de vencimiento de la sesión de portal es anunciado por `aria-live`.
- La API simulada incorpora los endpoints de tipos y del portal del paciente con datos ficticios.

### 16.6 Dependencias, riesgos y preguntas abiertas agregadas

- Depende de la implementación vigente de la etapa 2 y de los endpoints nuevos del backend; la acción «Iniciar atención» además depende de la etapa 4 (H-2.21).
- Riesgo: el paciente puede no saber qué tipo elegir. Mitigación: nombres claros que escribe el propio profesional, corrección por reclasificación (H-2.20) y revisión del circuito en PA-2.11 cuando llegue la lista completa.
- Riesgo: fragmentación de la grilla con duraciones que no son múltiplos. Mitigación: la advertencia no bloqueante del CRUD de tipos.
- PA-2.11: lista completa de tipos y duraciones, la define el Colegio con los profesionales.
- PA-2.12: quién valida manualmente a los pacientes. Hasta cerrarse, solo validación automática por OTP y ninguna pantalla de validación manual.

### 16.7 Tareas agregadas

| Tarea  | Qué incluye                                                                                                         | Terminado cuando                                 |
| ------ | ------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------ |
| T-2.19 | Construir `/profesional/mi-agenda/tipos` con CRUD completo, marcas, advertencia de grilla y confirmaciones.         | H-2.15 verde.                                    |
| T-2.20 | Sumar la banda de agenda sin tipos y el estado vacío de la reserva para profesional sin tipos.                      | H-2.16 verde.                                    |
| T-2.21 | Reemplazar el paso de prestación por el paso de tipo en la reserva, con `tipoTurnoId` en disponibilidad y reserva.  | H-2.17 verde.                                    |
| T-2.22 | Construir `/mis-turnos` con ingreso por DNI o código, OTP, listado de turnos y sección «Mi acceso».                 | H-2.18 verde.                                    |
| T-2.23 | Implementar rotación del código con exhibición única, copiar y advertencia.                                         | H-2.19 verde.                                    |
| T-2.24 | Implementar reprogramación con cambio de tipo en los circuitos del profesional y del portal.                        | H-2.20 verde.                                    |
| T-2.25 | Sumar tipo, duración y marca de primera visita al detalle del turno, y «Iniciar atención» cuando la etapa 4 exista. | H-2.21 verde.                                    |
| T-2.26 | Extender la API simulada con tipos de turno, portal del paciente, OTP por código y rotación.                        | Los e2e nuevos corren sin tocar el backend real. |
| T-2.27 | Actualizar matriz de rutas y mapa del sitio al implementar `/mis-turnos` y la ruta de tipos.                        | Matriz operativa y documento alineados.          |
