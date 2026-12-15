# Etapa 3 — Anexo: quejas y sugerencias para directivos (interfaz)

**Estado:** especificado, sin implementar.

**Fecha de la especificación:** 2026-12-14, por lo decidido en la [reunión del 2026-12-13](../referencias/reunion-2026-12-13.md) (requerimiento 1).

Referencias: [spec de la etapa 3](etapa-3-portal-publico.md), [anexo de quejas y sugerencias del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-3-anexo-quejas-y-sugerencias.md) (manda en contrato y reglas: RN-3Q.1 a RN-3Q.10 y HU-3Q.1 a HU-3Q.8), [ADR 0024 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/adr/0024-quejas-y-sugerencias-solo-directivos.md) y [ADR 0010 de este repositorio](../adr/0010-quejas-y-sugerencias-solo-para-directivos.md).

## 1. Decisiones de interfaz del 2026-12-14

- La pestaña de quejas y sugerencias es **visible solo para directivos**: presidencia siempre; qué otros roles entran lo define la comisión directiva (PA-3.15). La interfaz no inventa una entrada de menú para ningún otro rol.
- **Nunca hay exposición pública**: ninguna ruta de `(publico)`, ningún contenido del portal y ningún agregado muestra quejas ni sugerencias. No es un muro de comentarios.
- El envío inicial es solo de **profesionales matriculados con cuenta**. Pacientes y público quedan «A definir» (PA-3.16): no existen superficies de envío fuera de `/profesional`.
- **El sistema siempre registra al autor.** La interfaz lo dice explícitamente en el formulario: «Tu nombre queda registrado.» No se promete anonimato en ningún texto visible; si la comisión decide ocultar el nombre a los directivos, esa decisión es del backend y de presentación interna, nunca una promesa del formulario.
- El profesional **no lee** el buzón ni las respuestas en el sistema: la matriz no le da `sugerencia.leer`. Su pantalla es solo de envío y lo dice con claridad, para no generar la expectativa de una casilla de respuestas que no existe.

## 2. Pantallas y rutas

### `/profesional/sugerencias` (nueva, grupo profesional)

- **Propósito:** que el profesional matriculado envíe una queja o una sugerencia a la comisión directiva.
- **Guardia:** permiso `sugerencia.registrar` según `/v1/auth/me` (hoy solo el rol `profesional` con legajo vinculado). Sin legajo vinculado, el envío falla con `403 PROFESIONAL_NO_VINCULADO` y la pantalla muestra el estado «Cuenta no vinculada» de siempre.
- **Datos:** `POST /v1/sugerencias`. Ningún GET: el profesional no lee.
- **Componentes:** selector de tipo con dos tarjetas grandes («Queja» y «Sugerencia», con una frase que explica cada una), campo de texto largo con contador (10 a 5.000 caracteres), aviso de registro del autor y botón «Enviar» de 48px.
- **Estados:**
  - Cargando: solo al enviar; la pantalla de entrada no carga datos.
  - Vacío: es el estado natural del formulario.
  - Error: «No se pudo enviar. Probá de nuevo.» con el texto conservado en el campo; nunca se pierde lo escrito por un error de red.
  - Sin permiso: estado estándar «Sin permiso» para cualquier rol que no sea profesional.
  - Éxito: «Enviada. La comisión directiva la va a revisar. La respuesta llega por los canales institucionales del Colegio.» — sin prometer plazos ni casilla en el sistema.
- **Textos visibles fijos:** «Tu nombre queda registrado en el envío.» · «No escribas datos de pacientes ni de terceros.»

### `/panel/sugerencias` (nueva, grupo panel)

- **Propósito:** bandeja de lectura y gestión para directivos.
- **Guardia:** permiso `sugerencia.leer` según `/v1/auth/me`. Hoy solo presidencia; mientras PA-3.15 esté abierta, cualquier otro rol —incluida secretaría— ve el estado «Sin permiso» y la entrada no aparece en su menú.
- **Datos:** `GET /v1/sugerencias` con filtro `estado`, `GET /v1/sugerencias/{sugerenciaId}` y `PATCH /v1/sugerencias/{sugerenciaId}`.
- **Componentes:** lista paginada con tipo, fecha y estado en texto («Nueva», «En revisión», «Respondida», «Cerrada», nunca solo color); detalle con el texto completo en texto plano sin renderizar HTML, el autor según lo entregue la API y el historial de estados.
- **Acciones de gestión:** «Tomar en revisión», «Responder» (con campo de 10 a 5.000 caracteres) y «Cerrar», ofrecidas solo cuando la transición es válida según la máquina de estados: `nueva` → en revisión o cerrada; `en_revision` → respondida o cerrada; `respondida` → cerrada. Cerrar pide confirmación y avisa que es final: «Una vez cerrada no se puede reabrir.» Cerrar sin responder no está prohibido, pero la confirmación lo dice: «Se cierra sin respuesta registrada.»
- **Estados:**
  - Cargando: esqueleto de filas.
  - Vacío: «No hay quejas ni sugerencias con este filtro.» — el filtro por estado es parte de la URL.
  - Error: con reintento.
  - Sin permiso: estándar.
  - `409 ESTADO_INVALIDO`: «Esta sugerencia ya cambió de estado. Se actualizó.» y refresco de la fila.
- **Privacidad en pantalla:** el texto puede mencionar personas; la pantalla no se comparte por URL pública, no entra en ninguna caché compartida (`no-store`) y la lectura queda auditada en el backend. La interfaz no muestra actor ni datos técnicos de la auditoría.

## 3. Historias de usuario de interfaz

### H-3Q.1 — envío del profesional

**Dado** un profesional con legajo vinculado en `/profesional/sugerencias`.
**Cuando** elige «Queja», escribe un texto de más de 10 caracteres y envía.
**Entonces** ve el mensaje de éxito con la aclaración de los canales institucionales y el formulario queda limpio.
**Y cuando** escribe menos de 10 caracteres, **entonces** el botón no se habilita y el contador indica el mínimo.
**Y cuando** la red falla, **entonces** el texto sigue en el campo y puede reintentar.

### H-3Q.2 — sin superficie para otros

**Dado** secretaría autenticada.
**Cuando** abre `/panel/sugerencias` mientras PA-3.15 esté abierta.
**Entonces** ve «Sin permiso» y el menú nunca le mostró la entrada.
**Y dado** una persona sin sesión que recorre el sitio público, **cuando** visita cualquier página, **entonces** no existe enlace, sección ni mención de quejas o sugerencias.

### H-3Q.3 — gestión de presidencia

**Dado** presidencia en `/panel/sugerencias` con una queja «Nueva».
**Cuando** la toma en revisión, después la responde con un texto y finalmente la cierra con confirmación.
**Entonces** cada paso muestra el estado nuevo en texto y la cerrada ya no ofrece ninguna acción.
**Y cuando** intenta responder una «Nueva» sin antes tomarla en revisión, **entonces** la acción no está disponible: la interfaz no ofrece transiciones inválidas.

### H-3Q.4 — el profesional no tiene casilla

**Dado** el profesional que envió una sugerencia.
**Cuando** vuelve a `/profesional/sugerencias`.
**Entonces** ve el formulario de envío y una nota: «Las respuestas llegan por los canales institucionales del Colegio.» Nunca una lista de sus envíos ni sus estados, porque la matriz no le da lectura.

## 4. Reglas visibles

- **RN-3Q.U1.** Nada de este anexo aparece en el sitio público: ni rutas, ni enlaces, ni textos, ni agregados. Un test e2e recorre las páginas públicas y verifica la ausencia.
- **RN-3Q.U2.** El texto se muestra como texto plano siempre; ninguna parte de la interfaz interpreta HTML del contenido.
- **RN-3Q.U3.** El menú se construye por permiso efectivo de `/me`: si el backend habilita a secretaría u otro rol cuando se cierre PA-3.15, la entrada aparece sin tocar código de roles.
- **RN-3Q.U4.** El formulario conserva el texto ante cualquier error; el envío es no optimista con el botón deshabilitado mientras viaja.
- **RN-3Q.U5.** Los estados se muestran con ícono y texto, nunca solo color; «Cerrada» no ofrece acciones y lo explica.
- **RN-3Q.U6.** El aviso «Tu nombre queda registrado» es fijo y visible antes de enviar. Ninguna pantalla usa la palabra «anónima».

## 5. Accesibilidad

- Las tarjetas de tipo son radio buttons reales con etiqueta visible y descripción.
- El contador de caracteres es `aria-live="polite"` y no interrumpe la escritura.
- La bandeja es una tabla semántica en escritorio y tarjetas en móvil, ambas con el mismo orden de lectura.
- Los diálogos de respuesta y cierre atrapan el foco y lo devuelven a la fila.

## 6. Estrategia de tests

- E2E contra la API simulada de H-3Q.1 a H-3Q.4, en celular y escritorio.
- E2E de ausencia pública: recorrido de `/`, `/padron`, `/cursos` y `/autoridades` verificando que no existe mención de quejas ni sugerencias.
- E2E de permisos: secretaría y tesorería con «Sin permiso» en `/panel/sugerencias`; profesional sin acceso a la bandeja.
- Unit: máquina de transiciones visibles por estado y textos exactos.
- La API simulada incorpora los endpoints con datos ficticios.

## 7. Preguntas abiertas

- PA-3.15: qué roles, además de presidencia, leen y gestionan (lo define la comisión directiva).
- PA-3.16: si pacientes o público pueden enviar, y la cuestión de la visualización del autor. Hoy: solo profesionales, sin anonimato prometido.

## 8. Tareas

| Tarea   | Qué incluye                                                                                  | Terminado cuando                 |
| ------- | -------------------------------------------------------------------------------------------- | -------------------------------- |
| T-3Q.01 | Construir `/profesional/sugerencias` con formulario, textos fijos y conservación ante error. | H-3Q.1 y H-3Q.4 verdes.          |
| T-3Q.02 | Construir `/panel/sugerencias` con bandeja, detalle, transiciones y confirmación de cierre.  | H-3Q.3 verde.                    |
| T-3Q.03 | Entradas de menú por permiso y test e2e de ausencia pública.                                 | H-3Q.2 verde.                    |
| T-3Q.04 | Extender la API simulada con los endpoints de sugerencias.                                   | Los e2e corren sin backend real. |
