# Etapa 3 — Anexo UX: convocatorias, inscripciones y disertantes

Estado: spec, sin implementar. No entra en la demo de la fase 1. Fecha: 2026-12-10.

Spec base: [etapa 3](etapa-3-portal-publico.md). Anexo equivalente del backend, que manda en modelo, reglas y contrato: [anexo del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-3-anexo-inscripciones-y-convocatorias.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Decisiones del responsable (2026-12-10)

Las mismas del anexo del backend:

- Los cursos pueden ser dictados por profesionales externos al Colegio, no solo por matriculados.
- Cada curso o capacitación tiene una convocatoria con apertura, cierre y destinatarios.
- Las inscripciones se registran.
- Según el curso, pueden inscribirse matriculados, personas no matriculadas y estudiantes de la carrera de podología.
- El cobro emite comprobante interno del Colegio, no fiscal, integrado con la gestión económica.

## 2. Dentro y fuera de alcance

**Dentro.** Detalle público del curso con disertantes y convocatoria; gestión de disertantes, convocatoria e inscripciones en el panel; autoinscripción del profesional con sesión y lectura de sus inscripciones; registro de cobro por tesorería con comprobante interno visible.

**Fuera.** Formulario público de inscripción sin cuenta (PA-3.5 del backend); acreditación documental de estudiantes (PA-3.6); lista de espera y vacantes publicadas (PA-3.8); costos diferenciados por destinatario (PA-3.9); cancelación por el propio inscripto y reintegros (PA-3.10); certificados; factura fiscal; cobro en línea.

## 3. Roles

| Rol           | Qué ve y hace                                                               |
| ------------- | --------------------------------------------------------------------------- |
| Público       | Lee disertantes y convocatoria en el detalle del curso publicado            |
| `profesional` | Se inscribe a convocatorias con destinatario matriculados y lee las propias |
| `presidencia` | Gestiona disertantes, convocatoria e inscripciones                          |
| `secretaria`  | Gestiona disertantes, convocatoria e inscripciones                          |
| `tesoreria`   | Registra cobros de inscripciones y lee inscripciones para esa gestión       |

## 4. Historias de usuario

### H-3A.1 — leer quién dicta el curso y cómo inscribirse

Trazabilidad: detalle público. Pantalla: /cursos/[id].

- **Dado** un curso publicado con dos disertantes, uno externo, y una convocatoria abierta.
- **Cuando** una persona abre el detalle.
- **Y** la API simulada responde 200 en `GET /v1/publico/{tenantSlug}/contenidos/{contenidoId}` con el contenido más `disertantes: [{ nombreCompleto: '<nombre ficticio>' }]` y `convocatoria: { apertura, cierre, destinatarios: ['matriculados', 'estudiantes'], cupo: <n>, costo: <monto> }`.
- **Entonces** se lee el cuerpo Markdown, la sección «Quiénes lo dictan» con los nombres en orden y el bloque «Inscripción» con fechas formateadas en la zona del tenant, destinatarios en lenguaje claro («matriculados y estudiantes de podología»), costo o «sin costo» y estado «Inscripciones abiertas hasta el …». La aserción accesible principal es `getByRole('heading', { name: /inscripción/i })`.
- Test e2e: `e2e/etapa-3/curso-convocatoria.spec.ts › «muestra disertantes y convocatoria del curso»`.

### H-3A.2 — convocatoria cerrada o no abierta

- **Dado** un curso con convocatoria cuyo cierre ya pasó, y otro cuya apertura es futura.
- **Cuando** se abren los detalles.
- **Entonces** el primero lee «Inscripciones cerradas» y el segundo «Las inscripciones abren el …», sin botón de inscripción en ninguno. Un curso sin convocatoria no muestra el bloque en absoluto.
- Test e2e: `e2e/etapa-3/curso-convocatoria.spec.ts › «comunica convocatoria cerrada o futura»`.

### H-3A.3 — cargar un disertante externo

Trazabilidad: gestión. Pantalla: /panel/disertantes.

- **Dado** secretaría ingresó al panel.
- **Cuando** crea un disertante con solo el nombre usando `getByRole('button', { name: 'Guardar disertante' })`.
- **Y** la API simulada responde 201 en `POST /v1/disertantes` con `{ id: '<uuid>', profesionalId: null, nombreCompleto: '<nombre ficticio externo>' }`.
- **Entonces** se lee «Disertante guardado» y aparece en el listado marcado como «Externo», sin acciones de usuario ni legajo.
- Test e2e: `e2e/etapa-3/panel-disertantes.spec.ts › «secretaría carga un disertante externo»`.

### H-3A.4 — asignar disertantes al curso

- **Dado** un curso en edición y dos disertantes cargados.
- **Cuando** secretaría los selecciona en orden y guarda.
- **Y** la API simulada responde 200 en `PUT /v1/contenidos/{contenidoId}/disertantes` con la asignación completa.
- **Entonces** se lee «Disertantes actualizados» y la vista previa muestra la sección «Quiénes lo dictan» en ese orden.
- Test e2e: `e2e/etapa-3/panel-disertantes.spec.ts › «asigna disertantes ordenados al curso»`.

### H-3A.5 — definir la convocatoria

- **Dado** un curso en edición.
- **Cuando** presidencia completa apertura, cierre, destinatarios y costo, y guarda con `getByRole('button', { name: 'Guardar convocatoria' })`.
- **Y** la API simulada responde 200 en `PUT /v1/contenidos/{contenidoId}/convocatoria`.
- **Entonces** se lee «Convocatoria guardada» y el resumen visible coincide con lo cargado.
- **Y dado** una fecha de cierre anterior a la apertura, **cuando** intenta guardar, **entonces** el formulario marca el error junto al campo antes de enviar.
- Test e2e: `e2e/etapa-3/panel-convocatoria.spec.ts › «define la convocatoria del curso»`.

### H-3A.6 — inscribir manualmente a una estudiante

- **Dado** una convocatoria abierta con destinatarios `matriculados` y `estudiantes`.
- **Cuando** secretaría completa tipo `estudiante`, nombre y contacto con `getByRole('button', { name: 'Registrar inscripción' })`.
- **Y** la API simulada responde 201 en `POST /v1/contenidos/{contenidoId}/inscripciones`.
- **Entonces** la fila aparece en estado «Registrada» y el contador del cupo se actualiza.
- Test e2e: `e2e/etapa-3/panel-inscripciones.spec.ts › «registra una inscripción manual»`.

### H-3A.7 — rechazo fuera de destinatarios, término o cupo

- **Dado** una convocatoria con cupo completo.
- **Cuando** la API simulada responde 409 `CONVOCATORIA_SIN_CUPO` al intentar otra inscripción.
- **Entonces** se lee «No quedan vacantes en esta convocatoria» junto al formulario y no se crea la fila. Lo mismo aplica, con su texto propio, para `DESTINATARIO_NO_HABILITADO` («este curso no admite ese tipo de inscripto») y `CONVOCATORIA_CERRADA` («la convocatoria está cerrada»).
- Test e2e: `e2e/etapa-3/panel-inscripciones.spec.ts › «muestra el motivo cuando no se puede inscribir»`.

### H-3A.8 — autoinscripción del profesional

Trazabilidad: profesional. Pantalla: /cursos/[id] y /profesional/inscripciones.

- **Dado** un profesional con sesión válida y una convocatoria abierta con destinatario `matriculados`.
- **Cuando** abre el detalle del curso.
- **Entonces** ve el botón `getByRole('button', { name: 'Inscribirme' })` dentro del bloque de inscripción; una visitante sin sesión no lo ve.
- **Y cuando** lo confirma y la API simulada responde 201 en `POST /v1/contenidos/{contenidoId}/inscripciones/yo`, **entonces** se lee «Inscripción registrada» y el botón pasa a estado inscripto.
- **Y cuando** abre `/profesional/inscripciones`, **entonces** la fila aparece con curso, estado y, si aplica, aviso de costo pendiente de pago.
- **Y dado** que repite la acción y la API responde 409 `INSCRIPCION_EXISTENTE`, **entonces** se lee «Ya está inscripto en este curso» sin duplicar.
- Test e2e: `e2e/etapa-3/autoinscripcion.spec.ts › «el profesional se inscribe desde el detalle del curso»` y `e2e/etapa-3/autoinscripcion.spec.ts › «ve sus inscripciones»`.

### H-3A.9 — registrar el cobro con comprobante interno

Trazabilidad: tesorería. Pantalla: /panel/cursos/[id]/inscripciones.

- **Dado** una inscripción vigente con costo.
- **Cuando** tesorería elige «Registrar cobro», completa el medio de pago y confirma.
- **Y** la API simulada responde 201 en `POST /v1/inscripciones/{inscripcionId}/cobro` con el comprobante `{ numero, fecha, monto }`.
- **Entonces** se lee «Cobro registrado», la fila muestra el estado de pago y queda disponible «Ver comprobante» con los datos del comprobante interno y la leyenda visible «Comprobante interno, no válido como factura fiscal».
- **Y cuando** reintenta sobre la misma inscripción y la API responde 409 `COBRO_YA_REGISTRADO`, **entonces** se lee «Esta inscripción ya tiene el cobro registrado».
- Test e2e: `e2e/etapa-3/cobro-inscripcion.spec.ts › «tesorería registra el cobro y muestra el comprobante interno»`.

### H-3A.10 — inscripción gratuita sin cobro

- **Dado** una convocatoria sin costo.
- **Cuando** secretaría registra una inscripción.
- **Entonces** la fila no muestra acciones de cobro ni aviso de pago, y puede confirmarse directamente.
- Test e2e: `e2e/etapa-3/panel-inscripciones.spec.ts › «una convocatoria gratuita no pide cobro»`.

## 5. Reglas visibles en la UI

- **RN-3A.1.** El bloque de inscripción del detalle público tiene tres estados textuales: abierta con fecha de cierre, futura con fecha de apertura y cerrada. No se usa color como único indicador.
- **RN-3A.2.** Los destinatarios se escriben en lenguaje claro: «matriculados», «personas no matriculadas», «estudiantes de la carrera de podología»; nunca los códigos internos.
- **RN-3A.3.** El costo se muestra formateado como moneda o «sin costo». Ningún ejemplo del repo lleva montos reales.
- **RN-3A.4.** El disertante externo se diferencia del matriculado en el panel; en público solo se muestran nombres y, si se define, su presentación. Nunca se lo presenta como matriculado del Colegio.
- **RN-3A.5.** El contador de cupo del panel cuenta inscripciones vigentes: «N de cupo inscriptos» o «sin límite de cupo».
- **RN-3A.6.** El comprobante interno siempre lleva la leyenda «Comprobante interno, no válido como factura fiscal».
- **RN-3A.7.** Los datos del inscripto que muestran los listados son los mínimos: nombre, tipo, estado, contacto si se cargó. Sin exportaciones ni copiado masivo en esta iteración.
- **RN-3A.8.** Cancelar una inscripción exige confirmación con motivo y libera el cupo visiblemente. Confirmar es acción explícita.

## 6. Pantallas y rutas nuevas o modificadas

### Detalle de curso (modificada)

- **Ruta y grupo:** `/cursos/[id]`, grupo `(publico)`.
- **Cambios:** se agregan la sección «Quiénes lo dictan» con los disertantes en orden y el bloque «Inscripción» con la convocatoria (RN-3A.1 a RN-3A.3). Con sesión de `profesional` y destinatario habilitado, el botón «Inscribirme» dentro del bloque; sin sesión no aparece ninguna invitación a iniciar sesión en esta página mientras PA-3.5 esté abierta.
- **Datos:** `GET /v1/publico/{tenantSlug}/contenidos/{contenidoId}` extendido con `disertantes` y `convocatoria` (contrato objetivo del anexo del backend; no está en v1.yaml). Autoinscripción: `POST /v1/contenidos/{contenidoId}/inscripciones/yo` (201, 409 `INSCRIPCION_EXISTENTE`/`CONVOCATORIA_SIN_CUPO`/`CONVOCATORIA_CERRADA`/`DESTINATARIO_NO_HABILITADO`).
- **Estados:** los mismos de la spec base más: error de inscripción con texto junto al botón y éxito «Inscripción registrada»; el detalle nunca expone inscriptos ni vacantes exactas (PA-3.8).
- **Caché:** igual que la spec base; la autoinscripción invalida solo datos privados del profesional, nunca la página pública cacheada con datos de sesión.

### Catálogo de disertantes

- **Ruta y grupo:** `/panel/disertantes`, grupo `(panel)`.
- **Propósito:** cargar y mantener quiénes dictan cursos, externos o matriculados.
- **Quién:** `presidencia` y `secretaria`.
- **Componentes:** lista con marca «Externo» o «Matriculado», `Field`, `Input` nombre, campos opcionales según PA-3.7, `AlertDialog` para desactivar.
- **Datos:** `GET/POST /v1/disertantes`, `PATCH/DELETE /v1/disertantes/{disertanteId}` (contrato objetivo del anexo del backend).
- **Estados:**
  - Cargando: skeleton con la forma de la lista y el formulario; no un spinner solo.
  - Vacío: «Todavía no hay disertantes cargados. Cargue el primero.»
  - Error: «No pudimos cargar los disertantes. Revise su conexión e intente de nuevo.» con reintentar.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: alta en un paso con solo el nombre obligatorio.
- **Acciones y feedback:** «Guardar disertante» con toast; la baja es borrado lógico con confirmación porque afecta cursos ya publicados.
- **Responsive:** mobile una columna; acciones fijas abajo.
- **Caché:** privada sin caché; invalida la vista de cursos al asignar.

### Convocatoria y disertantes del curso (dentro del editor)

- **Ruta y grupo:** dentro de `/panel/cursos` en edición de un contenido tipo `curso`, como secciones o pestañas propias; no aplican a `evento` mientras PA-3.12 esté abierta.
- **Propósito:** definir quién lo dicta y las condiciones de inscripción sin ayuda técnica.
- **Quién:** `presidencia` y `secretaria`.
- **Datos:** `PUT /v1/contenidos/{contenidoId}/convocatoria`, `GET /v1/contenidos/{contenidoId}/convocatoria`, `PUT /v1/contenidos/{contenidoId}/disertantes` (contrato objetivo del anexo del backend).
- **Estados:** validación de fechas en cliente antes de enviar (`apertura` anterior a `cierre`), error 409 del servidor con texto junto al campo, éxito «Convocatoria guardada» / «Disertantes actualizados».
- **Acciones y feedback:** la asignación de disertantes se edita como lista ordenada completa, no como altas sueltas; destinatarios como casillas en lenguaje claro; costo con «sin costo» como opción explícita.
- **Responsive:** mobile-first; la vista previa reproduce el bloque público de inscripción.

### Inscripciones del curso

- **Ruta y grupo:** `/panel/cursos/[id]/inscripciones`, grupo `(panel)`.
- **Propósito:** ver y registrar inscriptos, confirmar, cancelar y cobrar.
- **Quién:** `presidencia` y `secretaria` gestionan; `tesoreria` lee y registra cobros.
- **Componentes:** contador de cupo, tabla o lista de filas grandes, `Select` de tipo de inscripto, `Badge` textual de estado, `AlertDialog` de cancelación con motivo, diálogo de cobro con medio de pago.
- **Datos:** `GET/POST /v1/contenidos/{contenidoId}/inscripciones`, `PATCH /v1/inscripciones/{inscripcionId}`, `POST /v1/inscripciones/{inscripcionId}/cobro`, resumen en `GET /v1/contenidos/{contenidoId}/inscripciones/resumen` (contrato objetivo del anexo del backend).
- **Estados:**
  - Cargando: skeleton con la forma del contador de cupo y las filas; no un spinner solo.
  - Vacío: «Todavía no hay inscripciones en esta convocatoria.»
  - Error: «No pudimos cargar las inscripciones. Revise su conexión e intente de nuevo.» con reintentar.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se registra una inscripción manual en un paso con tipo, nombre y contacto.
- **Acciones y feedback:** «Registrar inscripción», «Confirmar», «Cancelar inscripción» con motivo obligatorio; «Registrar cobro» solo para tesorería y solo si la convocatoria tiene costo; «Ver comprobante» abre el comprobante interno con su leyenda (RN-3A.6).
- **Responsive:** mobile: filas apiladas con acciones grandes; md/xl: tabla.
- **Caché:** privada sin caché.

### Mis inscripciones

- **Ruta y grupo:** `/profesional/inscripciones`, grupo `(profesional)`.
- **Propósito:** que el profesional vea en qué cursos está inscripto.
- **Quién:** `profesional`.
- **Componentes:** lista simple con curso, estado, costo pendiente si aplica, `Empty`.
- **Datos:** `GET /v1/inscripciones/yo` (contrato objetivo del anexo del backend).
- **Estados:**
  - Cargando: skeleton con la forma de las filas; no un spinner solo.
  - Vacío: «Todavía no está inscripto en ninguna capacitación.»
  - Error: «No pudimos cargar sus inscripciones. Revise su conexión e intente de nuevo.» con reintentar.
  - Sin permiso: no aplica dentro del grupo protegido.
  - Éxito: cada fila enlaza al detalle público del curso.
- **Acciones y feedback:** solo lectura en esta iteración; la cancelación por el propio inscripto queda en PA-3.10.
- **Responsive:** una columna mobile-first.
- **Caché:** privada sin caché.

## 7. Navegación

Altas en `src/config/navegacion.ts` cuando se implemente: `/panel/disertantes` para presidencia/secretaria y `/profesional/inscripciones` para profesional. Las inscripciones de cada curso se alcanzan desde el editor del curso; no hace falta entrada global de primer nivel mientras el volumen sea chico. La matriz de rutas y el mapa del sitio se actualizan en la misma implementación.

## 8. Seguridad y privacidad

- El detalle público nunca muestra inscriptos ni datos de contacto de nadie.
- Los datos de inscriptos solo salen en el grupo `(panel)` con guardia de servidor, para los roles autorizados.
- El botón «Inscribirme» existe solo con sesión de profesional verificada en servidor; sin sesión no hay formulario público (PA-3.5).
- El comprobante interno no expone datos más allá de inscripto, curso, monto, fecha y número.
- Nada de esta spec escribe montos reales en el repo.

## 9. Estrategia de tests

- e2e por historia con los nombres citados.
- axe en el detalle de curso y las tres pantallas de gestión.
- Visual en tres viewports del bloque de inscripción abierto/futuro/cerrado y del listado de inscripciones.
- Test específico de sesión: sin sesión no existe «Inscribirme»; con sesión de paciente tampoco.

## 10. Dependencias

- Anexo del backend implementado (contrato, permisos y errores); hoy no existe en v1.yaml ni en la API.
- Etapa 3 base del frontend para el detalle de curso y el editor.
- Etapa 5 del backend para el movimiento integrado del cobro.

## 11. Preguntas abiertas

Las del anexo del backend, PA-3.5 a PA-3.12, con impacto directo en pantallas: formulario público (PA-3.5), datos y acreditación del estudiante (PA-3.6), datos del disertante (PA-3.7), vacantes visibles (PA-3.8), costos diferenciados (PA-3.9), cancelación por el inscripto (PA-3.10) y convocatoria en eventos (PA-3.12).

## 12. Desglose de tareas

| Tarea   | Qué incluye                                                                  | Terminado cuando                                      |
| ------- | ---------------------------------------------------------------------------- | ----------------------------------------------------- |
| T-3A.01 | Bloque de convocatoria y disertantes en `/cursos/[id]` con sus tres estados. | Tests H-3A.1 y H-3A.2 verdes y visual en 3 viewports. |
| T-3A.02 | Catálogo `/panel/disertantes` con alta, edición y desactivación.             | Test H-3A.3 verde.                                    |
| T-3A.03 | Secciones de convocatoria y disertantes en el editor del curso.              | Tests H-3A.4 y H-3A.5 verdes.                         |
| T-3A.04 | `/panel/cursos/[id]/inscripciones` con alta manual, confirmar y cancelar.    | Tests H-3A.6, H-3A.7 y H-3A.10 verdes.                |
| T-3A.05 | Cobro por tesorería con comprobante interno visible.                         | Test H-3A.9 verde.                                    |
| T-3A.06 | Autoinscripción del profesional y `/profesional/inscripciones`.              | Tests H-3A.8 verdes.                                  |
| T-3A.07 | Altas en `navegacion.ts`, `mapa-del-sitio.md` y `matriz-rutas-roles.md`.     | Documentos alineados y build verde.                   |
