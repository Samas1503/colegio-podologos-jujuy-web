# Etapa 1 — Legajos y credencial

Estado: spec, sin implementar. Fecha: 2026-12-08.

Etapa resumida: [etapa resumida](../etapas/01-legajos-y-credencial.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-1-legajos-y-credencial.md). Roadmap del backend: [roadmap del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/roadmap/etapa-1-legajos-y-credencial.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Objetivo y alcance

Dejar de buscar legajos en papel y planillas: acceso restringido, legajo digital, control de documentación y verificación pública de la matrícula desde el QR de la credencial.

Criterios trazados: CA-1.1 acceso solo autorizado; CA-1.2 un legajo por matriculado; CA-1.3 documentación presentada, faltante y listado de quienes no presentaron; CA-1.4 verificación pública; CA-1.5 contradicciones de carga revisadas con el Colegio. CA-1.5 no es una historia de interfaz: se valida con una lista de revisión fuera de git.

**Contrato objetivo de la etapa.** Es `openapi/v1.yaml` más los cambios propuestos en la spec del backend, etapa 1. Las operaciones de lectura y escritura se citan con método, ruta, operationId, DTO y errores en la ficha de cada pantalla. Cuando el YAML publicado todavía no los tiene, se marca «propuesto en la spec del backend, etapa 1; hoy v1.yaml: …». Lo que ni el YAML ni esa spec cubren sigue llamándose «hueco del contrato».

## 2. Dentro y fuera de alcance

**Dentro.** `/ingresar` y cierre de sesión; activación de guardias reales reemplazando el aviso del ADR 0004; inicios `/panel` y `/profesional`; `/panel/legajos` con búsqueda y filtro; `/panel/legajos/nuevo`; `/panel/legajos/[profesionalId]`; `/panel/documentacion`; `/panel/credenciales`; `/profesional/mi-legajo` y `/profesional/mi-credencial`; `/verificar` y `/verificar/[token]`.

**Fuera.** Carga de planillas y resolución de contradicciones, que el backend resuelve con un importador por línea de comandos fuera de este repo y aceptación fuera de git (`matriculados.csv` nunca entra al repo); subida de archivos de documentación ([P-26](../preguntas-abiertas.md)); alta de cuentas de usuario, que el backend resuelve manualmente con runbook por PA-1.5 — recuperación y primer ingreso quedan en [P-27](../preguntas-abiertas.md) —; padrón público completo (etapa 3); agenda (etapa 2); cualquier campo de legajo no presente en el contrato.

## 3. Roles

| Rol           | Legajos y documentación                              | Credencial                                     | Verificación |
| ------------- | ---------------------------------------------------- | ---------------------------------------------- | ------------ |
| `presidencia` | Todo el ciclo                                        | Emitir/revocar: sí según propuesta del backend | Sí           |
| `secretaria`  | Todo el ciclo                                        | Emitir/revocar: sí según propuesta del backend | Sí           |
| `tesoreria`   | Lee legajos y registra documentación; no crea legajo | No emite ni revoca                             | Sí           |
| `profesional` | Propio, solo lectura                                 | Propia, solo lectura                           | Sí           |
| `paciente`    | No                                                   | No                                             | Sí           |
| Público       | No                                                   | No                                             | Sí           |

Las celdas no cerradas no se inventan en la UI: el acceso queda deny by default hasta la decisión.
2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.
El código `profesional` se muestra como «profesional matriculado».

## 4. Historias de usuario

### H-1.1 — ingresar con cuenta

Trazabilidad: CA-1.1. Pantalla o pieza: /ingresar.

- **Dado** una persona autorizada tiene correo y contraseña ficticios
- **Cuando** completa correo y contraseña y envía usando el locator accesible `getByRole('button', { name: 'Ingresar' })`.
- **Y** la API simulada responde 200 en `/v1/auth/me` con `{ userId: '<uuid>', tenant: { id: '<uuid>', slug: '<slug>', nombre: '<colegio>' }, roles: ['secretaria'], profesionalId: null }`.
- **Entonces** se redirige a `/panel` y se ve el encabezado «Panel del Colegio».
- Test e2e: `e2e/etapa-1/ingresar.spec.ts › «ingresa con cuenta y llega al panel»`.

### H-1.2 — no ver legajos sin sesión

Trazabilidad: CA-1.1. Pantalla o pieza: /panel/legajos.

- **Dado** no existe cookie de sesión
- **Cuando** la persona abre directamente `/panel/legajos`.
- **Y** la API simulada responde 401 en `/v1/auth/me` con `{ type: 'about:blank', title: 'No autenticado', status: 401, detail: '<sin sesión>', instance: '<instancia>', codigo: 'NO_AUTENTICADO', requestId: '<uuid>' }`.
- **Entonces** la URL queda en `/ingresar?volver=%2Fpanel%2Flegajos` y no hay datos de legajos en el HTML. La aserción accesible principal es `getByRole('heading', { name: 'Ingresar' })`.
- Test e2e: `e2e/etapa-1/guardias.spec.ts › «redirige a ingresar al abrir legajos sin sesión»`.

### H-1.3 — bloquear rol sin permiso

Trazabilidad: CA-1.1. Pantalla o pieza: /panel/legajos.

- **Dado** la sesión ficticia existe pero el rol no tiene acceso a legajos
- **Cuando** intenta abrir un legajo.
- **Y** la API simulada responde 200 en `/v1/auth/me` con `{ userId: '<uuid>', tenant: { id: '<uuid>', slug: '<slug>', nombre: '<colegio>' }, roles: ['profesional'], profesionalId: null }` y 403 en `GET /v1/profesionales` con problem+json `codigo: 'SIN_PERMISO'`.
- **Entonces** se ve la pantalla 403 con a quién pedir acceso y ninguna fila del legajo. La aserción accesible principal es `getByRole('heading', { name: 'No tiene permiso para ver esto' })`.
- Test e2e: `e2e/etapa-1/guardias.spec.ts › «muestra sin permiso para un rol que no corresponde»`.

### H-1.4 — ver la lista de legajos con habilitación

Trazabilidad: CA-1.2. Pantalla o pieza: /panel/legajos.

- **Dado** tesorería ingresó al panel
- **Cuando** abre la lista de legajos usando el locator accesible `getByRole('link', { name: 'Legajos' })`.
- **Y** la API simulada responde 200 en `GET /v1/profesionales?limite=100` (`listProfesionales`) con `{ datos: [{ id: '<uuid>', nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000', estadoHabilitacion: 'habilitado' }], siguienteCursor: null }`.
- **Entonces** se ve «Ana Ejemplo», «MP-0000» y la palabra «Habilitado».
- Test e2e: `e2e/etapa-1/legajos.spec.ts › «lista legajos con nombre matrícula y habilitación»`.

### H-1.5 — ver la ficha de un legajo

Trazabilidad: CA-1.2. Pantalla o pieza: /panel/legajos/[profesionalId].

- **Dado** existe un legajo ficticio cargado
- **Cuando** secretaría elige esa fila usando el locator accesible `getByRole('link', { name: 'Ana Ejemplo' })`.
- **Y** la API simulada responde 200 en `GET /v1/profesionales/{profesionalId}` (`getProfesional`) con `ProfesionalDetalle` ficticio: `{ id: '<uuid>', nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000', estadoHabilitacion: 'habilitado', datos: {}, creadoEn: '<fecha>', actualizadoEn: '<fecha>', documentacion: { presentados: 1, faltantes: 1 } }`.
- **Entonces** se ven nombre, matrícula, estado de habilitación y las secciones documentación y credencial.
- Test e2e: `e2e/etapa-1/legajos.spec.ts › «muestra la ficha de un legajo»`.

### H-1.6 — cambiar la habilitación con confirmación

Trazabilidad: CA-1.2. Pantalla o pieza: /panel/legajos/[profesionalId].

- **Dado** un legajo ficticio está habilitado
- **Cuando** presidencia elige cambiar habilitación usando el locator accesible `getByRole('button', { name: 'Cambiar habilitación' })`.
- **Y** la API simulada responde 200 en `PATCH /v1/profesionales/{profesionalId}` (`updateProfesional`, DTO `ProfesionalCambios`) con `ProfesionalDetalle` actualizado y `estadoHabilitacion: 'no_habilitado'`.
- **Entonces** antes se ve qué cambia en el padrón y en el QR; después se lee «No habilitado» y un toast «Habilitación actualizada».
- Test e2e: `e2e/etapa-1/legajos.spec.ts › «confirma antes de cambiar la habilitación»`.

### H-1.7 — ver documentación presentada y faltante de una persona

Trazabilidad: CA-1.3. Pantalla o pieza: /panel/legajos/[profesionalId].

- **Dado** secretaría está en la ficha del legajo
- **Cuando** abre la sección documentación usando el locator accesible `getByRole('tab', { name: 'Documentación' })`.
- **Y** la API simulada responde 200 en `GET /v1/documentos?profesionalId=<uuid>` (`listDocumentos`) con `{ datos: [{ id: '<uuid>', profesionalId: '<uuid>', tipoDocumento: { id: '<uuid>', codigo: '<codigo>', nombre: 'Título' }, estado: 'presentado', anio: 2026, presentadoEn: '<fecha>' }, { id: '<uuid>', profesionalId: '<uuid>', tipoDocumento: { id: '<uuid>', codigo: '<codigo>', nombre: 'Prontuario' }, estado: 'faltante', anio: 2026, presentadoEn: null }], siguienteCursor: null }`.
- **Entonces** se ven «Título — Presentado» y «Prontuario — Faltante» con el año visible.
- Test e2e: `e2e/etapa-1/documentacion.spec.ts › «muestra documentación presentada y faltante del legajo»`.

### H-1.8 — listar quienes no presentaron

Trazabilidad: CA-1.3. Pantalla o pieza: /panel/documentacion.

- **Dado** tesorería abre documentación del año en curso
- **Cuando** filtra por faltantes usando el locator accesible `getByRole('button', { name: 'Faltantes' })`.
- **Y** la API simulada responde 200 en `GET /v1/documentos/faltantes?anio=<anio>` (`listDocumentosFaltantes`) con `[{ profesional: { id: '<uuid>', nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000' }, tiposFaltantes: [{ id: '<uuid>', codigo: '<codigo>', nombre: '<tipo>' }] }]`; propuesto en la spec del backend, etapa 1.
- **Entonces** la lista muestra a Ana Ejemplo y qué pieza falta, sin mezclarla con presentados.
- Test e2e: `e2e/etapa-1/documentacion.spec.ts › «lista faltantes del año»`.

### H-1.9 — marcar un documento como presentado

Trazabilidad: CA-1.3. Pantalla o pieza: /panel/documentacion.

- **Dado** hay un prontuario ficticio faltante ya registrado
- **Cuando** secretaría confirma que fue presentado usando el locator accesible `getByRole('button', { name: 'Marcar presentado' })`.
- **Y** la API simulada responde 200 en `PATCH /v1/documentos/{documentoId}` (`updateDocumento`, DTO `DocumentoCambios`) con `Documento` en `estado: 'presentado'`; si no existía renglón, `POST /v1/documentos` (`createDocumento`) devuelve 201 o `409 DOCUMENTO_DUPLICADO`.
- **Entonces** la fila cambia a «Presentado» de forma optimista y queda confirmada con el toast «Documento registrado»; si la API falla, vuelve a faltante.
- Test e2e: `e2e/etapa-1/documentacion.spec.ts › «marca un documento como presentado»`.

### H-1.10 — escanear el QR y ver habilitado

Trazabilidad: CA-1.4. Pantalla o pieza: /verificar/[token].

- **Dado** una persona escanea el QR de una credencial válida
- **Cuando** abre `/verificar/<token>` y el cliente consulta la API desde el navegador.
- **Y** la API simulada responde 200 en `GET /v1/verificacion/{token}` (`verifyCredencial`) con `{ nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000', habilitado: true, tenantNombre: 'Colegio de Podólogos de la Provincia de Jujuy' }`.
- **Entonces** se ven «Habilitado», el nombre, la matrícula, el nombre del Colegio y «Consultado el …»; no hay otros datos. La aserción accesible principal es `getByRole('heading', { name: 'Habilitado' })`.
- Test e2e: `e2e/etapa-1/verificacion.spec.ts › «muestra habilitado con nombre matrícula y Colegio»`.

### H-1.11 — ver un QR no habilitado

Trazabilidad: CA-1.4. Pantalla o pieza: /verificar/[token].

- **Dado** el token pertenece a una persona registrada pero no habilitada
- **Cuando** la persona abre la verificación pública.
- **Y** la API simulada responde 200 con `{ nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000', habilitado: false, tenantNombre: '<tenant>' }`.
- **Entonces** se ve «No habilitado» con el mismo bloque de credencial, sin teléfono, documento, dirección ni legajo. La aserción accesible principal es `getByRole('heading', { name: 'No habilitado' })`.
- Test e2e: `e2e/etapa-1/verificacion.spec.ts › «muestra no habilitado sin otros datos»`.

### H-1.12 — recibir un token inválido o revocado

Trazabilidad: CA-1.4. Pantalla o pieza: /verificar/[token].

- **Dado** el token no existe o fue revocado
- **Cuando** la persona abre la URL pública.
- **Y** la API simulada responde 404 en `GET /v1/verificacion/{token}` con problem+json uniforme `codigo: 'NO_ENCONTRADO'`, sin distinguir desconocido de revocado.
- **Entonces** se muestra un único mensaje sin exponer datos. La aserción accesible principal es `getByRole('heading', { name: 'Esta credencial no es válida o fue dada de baja' })`.
- Test e2e: `e2e/etapa-1/verificacion.spec.ts › «muestra credencial no válida ante token desconocido»`.

### H-1.13 — ver e imprimir la credencial definida

Trazabilidad: CA-1.4. Pantalla o pieza: /panel/credenciales.

- **Dado** presidencia abre la credencial de un legajo ficticio
- **Cuando** elige imprimir usando el locator accesible `getByRole('button', { name: 'Imprimir credencial' })`.
- **Y** la API simulada responde 200 en `GET /v1/profesionales/{profesionalId}/credencial` (`getCredencial`) con `{ id: '<uuid>', nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000', emitidaEn: '<fecha>', urlVerificacion: 'https://<dominio>/verificar/<token>', fotoUrl: null }`.
- **Entonces** la vista print tiene páginas de 85 × 55 mm, matrícula destacada y fecha de emisión formateada en la zona del tenant, y no contiene «DNI», «Vence» ni «Activo»; ese estado impreso ya no aplica.
- Test e2e: `e2e/etapa-1/credencial.spec.ts › «imprime credencial de 85 por 55 sin datos prohibidos»`.

### H-1.14 — consultar legajo y credencial propios

Trazabilidad: sin CA directa. Pantalla o pieza: /profesional/mi-legajo y /profesional/mi-credencial.

- **Dado** un profesional ficticio tiene sesión y `profesionalId` en `Sesion`
- **Cuando** abre su inicio y entra a las dos secciones usando el locator accesible `getByRole('link', { name: 'Mi legajo' })`.
- **Y** la API simulada responde 200 en `GET /v1/profesionales/yo` (`getMiLegajo`) con `LegajoPropio` ficticio y 200 en `GET /v1/profesionales/yo/credencial` (`getMiCredencial`) con `CredencialDetalle` ficticio.
- **Entonces** ve sus datos en solo lectura y su credencial; si el backend responde `403 PROFESIONAL_NO_VINCULADO`, se lee «Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría.».
- Test e2e: `e2e/etapa-1/profesional.spec.ts › «profesional consulta su legajo y credencial»`.

### H-1.15 — dar de alta un legajo

Trazabilidad: CA-1.2. Pantalla o pieza: /panel/legajos/nuevo.

- **Dado** secretaría tiene permiso para cargar legajos
- **Cuando** completa nombre y matrícula ficticios y guarda usando el locator accesible `getByRole('button', { name: 'Guardar legajo' })`.
- **Y** la API simulada responde 201 en `POST /v1/profesionales` (`createProfesional`, DTO `ProfesionalAlta`) con `ProfesionalDetalle` ficticio.
- **Entonces** se navega a la ficha nueva y se ve «Legajo creado»; si la API responde `409 MATRICULA_DUPLICADA` se lee «Ya existe un legajo con esa matrícula».
- Test e2e: `e2e/etapa-1/legajos.spec.ts › «crea un legajo con matrícula única»`.

### H-1.16 — entrar a un inicio según el rol

Trazabilidad: sin CA directa. Pantalla o pieza: /panel y /profesional.

- **Dado** una persona ingresa con un rol ficticio de panel o profesional
- **Cuando** llega al inicio de su zona usando el locator accesible `getByRole('main')`.
- **Y** la API simulada responde 200 en `/v1/auth/me` con `{ userId: '<uuid>', tenant: { id: '<uuid>', slug: '<slug>', nombre: '<colegio>' }, roles: ['profesional', 'secretaria'], profesionalId: '<uuid>' }`.
- **Entonces** ve accesos grandes con título y una línea de descripción; las secciones de etapas no implementadas no se muestran o aparecen como «Disponible más adelante» sin enlace.
- Test e2e: `e2e/etapa-1/inicio.spec.ts › «muestra accesos según el rol después de ingresar»`.

### H-1.17 — administrar tipos de documento

Trazabilidad: CA-1.3. Pantalla o pieza: /panel/documentacion — tipos.

- **Dado** presidencia o secretaría abre la configuración de documentación
- **Cuando** crea un tipo ficticio usando el locator accesible `getByRole('button', { name: 'Guardar tipo de documento' })`.
- **Y** la API simulada responde 201 en `POST /v1/tipos-documento` (`createTipoDocumento`, DTO `TipoDocumentoAlta { codigo, nombre, obligatorio }`) con `TipoDocumento` ficticio; si el código existe, responde `409 CODIGO_DUPLICADO`.
- **Entonces** el tipo aparece en la lista y puede editarse con `PATCH /v1/tipos-documento/{tipoDocumentoId}`; tesorería lo lee pero no lo edita.
- Test e2e: `e2e/etapa-1/tipos-documento.spec.ts › «gestiona tipos de documento»`.

### H-1.18 — emitir una credencial

Trazabilidad: CA-1.4. Pantalla o pieza: /panel/credenciales.

- **Dado** un legajo ficticio no tiene credencial vigente
- **Cuando** secretaría confirma la emisión usando el locator accesible `getByRole('button', { name: 'Emitir credencial' })`.
- **Y** la API simulada responde 201 en `POST /v1/profesionales/{profesionalId}/credencial` (`issueCredencial`, `Idempotency-Key` opcional) con `CredencialDetalle` ficticio; si falta configuración responde `422 CONFIGURACION_INCOMPLETA`.
- **Entonces** se ve la credencial lista para imprimir y el aviso de configuración incompleta no finge éxito.
- Test e2e: `e2e/etapa-1/credencial.spec.ts › «emite una credencial con confirmación»`.

### H-1.19 — revocar una credencial con confirmación

Trazabilidad: CA-1.4. Pantalla o pieza: /panel/credenciales.

- **Dado** un legajo ficticio tiene credencial vigente
- **Cuando** presidencia elige revocar usando el locator accesible `getByRole('button', { name: 'Revocar credencial' })`.
- **Y** la API simulada responde 204 en `POST /v1/profesionales/{profesionalId}/credencial/revocar` (`revokeCredencial`).
- **Entonces** un `AlertDialog` explica que el QR impreso deja de verificar; después se lee «Credencial revocada» y la verificación pública del token devuelve 404 uniforme.
- Test e2e: `e2e/etapa-1/credencial.spec.ts › «revoca una credencial con confirmación destructiva»`.

## 5. Reglas de negocio visibles en la UI

- **RN-1.1.** Solo `habilitado` se muestra como «Habilitado» en verde con texto. `no_habilitado` se muestra «No habilitado»; `pendiente` se muestra «Pendiente de revisión» con advertencia, ícono y texto.
- **RN-1.2.** La verificación pública muestra únicamente nombre, matrícula, habilitación y Colegio. Nada de documento, teléfono, correo, dirección, foto ni legajo.
- **RN-1.3.** El QR lleva un token opaco. La matrícula no se usa como token ni como segmento de URL de verificación.
- **RN-1.4.** La credencial impresa es de 85 × 55 mm, frente y dorso; sin DNI, sin fecha de vencimiento, sin estado «Activo» impreso —ya no aplica—, con fecha de emisión y matrícula destacada. La habilitación se consulta por QR porque cambia.
- **RN-1.5.** El dorso lleva tres afirmaciones de la acreditación, QR, «Verificación de matrícula» y línea de la presidencia.
- **RN-1.6.** QR en SVG generado en el servidor, corrección M, zona tranquila de cuatro módulos y lado impreso de al menos 2 cm. La `urlVerificacion` la arma el backend dentro de `CredencialDetalle`; el frontend no arma la URL ni conoce el dominio.
- **RN-1.7.** El prontuario es anual (`Documento.anio`).
- **RN-1.8.** La matrícula es única por tenant. `409 MATRICULA_DUPLICADA` se traduce a «Ya existe un legajo con esa matrícula».
- **RN-1.9.** Cambiar habilitación pide confirmación y explica qué cambia en el padrón y en el QR.
- **RN-1.10.** `matriculados.csv` y cualquier planilla real nunca se copian al repo ni a fixtures.
- **RN-1.11.** La credencial usa `CredencialDetalle`: `emitidaEn` se formatea en la zona del tenant y `fotoUrl` hoy es null por PA-1.7; la pieza se diseña con y sin foto.
- **RN-1.12.** El título profesional no viene en `CredencialDetalle`; no se inventa mientras P-23 siga abierta.
- **RN-1.13.** Emitir credencial admite `Idempotency-Key` opcional. Revocar es destructiva y exige `AlertDialog` que avisa que el QR impreso deja de verificar.
- **RN-1.14.** La verificación pública se consulta desde el navegador por la decisión transversal de P-42 (ver etapa 0, §7).

## 6. Pantallas y rutas

### Ingreso

- **Ruta y grupo:** `/ingresar`, grupo `(publico)`, `noindex`
- **Propósito:** autenticar a personas con cuenta sin convertir al paciente en usuario.
- **Quién:** `presidencia`, `secretaria`, `tesoreria`, `profesional`.
- **Componentes:** `Card`, `Field`, `Input`, `Button`, `Alert`, `Spinner`; permitir pegar y gestores de contraseñas.
- **Datos:** Supabase Auth con `@supabase/ssr` en el servidor; después `GET /v1/auth/me` (`getMe`, DTO objetivo `Sesion { userId, tenant, roles[], profesionalId | null }`) para roles. Server Action; el navegador no llama a la API con token.
- **Estados:**
  - Cargando: skeleton con la forma de los campos del formulario y el botón principal; no un spinner solo.
  - Vacío: No aplica: la pantalla es un formulario de acceso, no un listado.
  - Error: «No pudimos ingresar. Revise el correo y la contraseña, corrija el formulario y vuelva a enviarlo.» Sin botón «Reintentar»: la corrección está en los campos.
  - Sin permiso: No aplica antes de ingresar; la API decide el acceso después de autenticar.
  - Éxito: redirige a la zona que corresponde o al valor seguro de `volver`.
- **Acciones y feedback:** Botón «Ingresar» de ancho completo; durante el envío «Ingresando…»; nunca muestra si falló el correo o la contraseña por separado.
- **Responsive:** Una columna angosta centrada en flujo; campos y botón de al menos 48px en mobile; desde md la tarjeta tiene ancho máximo de lectura.
- **Caché:** Sin caché; cookies httpOnly, Secure, SameSite=Lax.

### Inicio del panel

- **Ruta y grupo:** `/panel`, grupo `(panel)`
- **Propósito:** orientar después de ingresar y mostrar solo lo disponible para el rol.
- **Quién:** roles de panel según permiso.
- **Componentes:** lista de accesos de producto desde `src/config/navegacion.ts`, `separator`, `badge` solo con texto para «Disponible más adelante».
- **Datos:** `GET /v1/auth/me` (`getMe`, DTO objetivo `Sesion`) en Server Component.
- **Estados:**
  - Cargando: skeleton con la forma de los accesos grandes del panel con sus descripciones; no un spinner solo.
  - Vacío: No hay secciones del panel habilitadas para este rol; pida acceso a presidencia o secretaría.
  - Error: «No pudimos cargar las secciones del panel. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se ven accesos grandes con título y una línea de descripción; no son tarjetas idénticas decorativas.
- **Acciones y feedback:** Las secciones implementadas navegan; las futuras no tienen enlace. Si la persona también es profesional, aparece el selector de zona.
- **Responsive:** Mobile: lista vertical de ancho completo; md: dos columnas si hay suficientes; lg: barra lateral más contenido; xl: ancho de panel.
- **Caché:** Sin caché; `private, no-store`.

### Inicio del profesional

- **Ruta y grupo:** `/profesional`, grupo `(profesional)`
- **Propósito:** orientar al profesional matriculado hacia su legajo, credencial y funciones posteriores.
- **Quién:** `profesional`.
- **Componentes:** lista de accesos de producto, selector de zona si corresponde.
- **Datos:** `GET /v1/auth/me` (`getMe`, DTO objetivo `Sesion` con `profesionalId`); si falta el vínculo, `403 PROFESIONAL_NO_VINCULADO` se traduce a «Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría.».
- **Estados:**
  - Cargando: skeleton con la forma de los accesos del área profesional con sus descripciones; no un spinner solo.
  - Vacío: No hay secciones del área profesional habilitadas para esta cuenta.
  - Error: «No pudimos cargar las secciones del área profesional. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se ven solo las secciones implementadas y habilitadas.
- **Acciones y feedback:** Accesos grandes; las etapas futuras aparecen como «Disponible más adelante» sin enlace.
- **Responsive:** Mobile-first con barra inferior de hasta cinco destinos si conviene; desde lg la navegación pasa al costado.
- **Caché:** Sin caché; `private, no-store`.

### Lista de legajos

- **Ruta y grupo:** `/panel/legajos`, grupo `(panel)`
- **Propósito:** encontrar un legajo por nombre o matrícula y revisar su habilitación.
- **Quién:** `presidencia`, `secretaria`, `tesoreria`.
- **Componentes:** `Input` de búsqueda, `Select` o `ToggleGroup` de estado, `Command` si el volumen lo justifica, `Table` desde md, tarjetas compactas en mobile, `Empty`, `Skeleton`.
- **Datos:** `GET /v1/profesionales?q&estadoHabilitacion&limite=100&cursor` (`listProfesionales`, DTO objetivo `Pagina<Profesional>`; filtros en la URL, cursor no; propuesto en la spec del backend, etapa 1; hoy v1.yaml: lista sin esquema de paginación completo).
- **Estados:**
  - Cargando: skeleton con la forma de buscador, el filtro de estado y filas con nombre, matrícula y habilitación; no un spinner solo.
  - Vacío: Todavía no hay legajos. Cree el primero con «Nuevo legajo» o ajuste la búsqueda.
  - Error: «No pudimos cargar la lista de legajos. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: cada fila muestra nombre, matrícula y «Habilitado», «No habilitado» o «Pendiente de revisión» en texto.
- **Acciones y feedback:** Búsqueda en servidor con `q` en la URL y contador `aria-live`; filtro por estado; cada fila enlaza a la ficha.
- **Responsive:** Mobile: buscador arriba y tarjetas; md: tabla con columnas esenciales; lg: tabla completa; xl: ancho de panel.
- **Actualización 2026-12-10 (rediseño de la fase 2):** tarjetas con los totales del registro (total, habilitados, no habilitados, pendientes), pestañas de estado con conteo en lugar del desplegable, buscador HeroUI, fila con avatar (foto del contexto `profesionales/foto` o iniciales) y «Exportar CSV» del listado filtrado (`/api/legajos/csv`, separador `;`, protegido contra fórmulas).
- **Caché:** Sin caché compartida; lectura privada con `no-store`.

### Alta de legajo

- **Ruta y grupo:** `/panel/legajos/nuevo`, grupo `(panel)`
- **Propósito:** crear un legajo mínimo sin inventar campos que el Colegio todavía no definió.
- **Quién:** `presidencia` y `secretaria`; `tesoreria` lee legajos pero no los crea; celdas abiertas no se cierran.
- **Componentes:** `Field`, `Input`, `Select` para estado inicial opcional, `Button`, resumen de errores.
- **Datos:** `POST /v1/profesionales` (`createProfesional`, DTO `ProfesionalAlta { nombreCompleto 2–200, matricula 1–30 ^[A-Za-z0-9./-]+$, estadoHabilitacion?, datos? }`; `409 MATRICULA_DUPLICADA`) en Server Action.
- **Estados:**
  - Cargando: skeleton con la forma de los campos nombre y matrícula, el estado inicial y el botón guardar; no un spinner solo.
  - Vacío: No aplica: esta pantalla es un formulario de alta, no un listado.
  - Error: «No pudimos guardar el legajo. Conserve lo escrito, revise su conexión y vuelva a enviarlo.»
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: redirige a la ficha con «Legajo creado».
- **Acciones y feedback:** «Guardar legajo»; matrícula duplicada se traduce a «Ya existe un legajo con esa matrícula».
- **Responsive:** Una columna en mobile; desde md dos columnas solo si no rompe el orden de lectura; resumen de errores siempre arriba.
- **Caché:** Invalida la lista de legajos si existe tag privado de navegación; nunca cachea la escritura.

### Ficha de legajo

- **Ruta y grupo:** `/panel/legajos/[profesionalId]`, grupo `(panel)`
- **Propósito:** reunir datos entregados, habilitación, documentación y acceso a credencial de una persona.
- **Quién:** `presidencia`, `secretaria`, `tesoreria`.
- **Componentes:** `Tabs` o secciones ancladas, `Badge` con texto, `AlertDialog` para habilitación, `Table`, `Breadcrumb`.
- **Datos:** `GET /v1/profesionales/{profesionalId}` (`getProfesional`, DTO objetivo `ProfesionalDetalle` con `documentacion.presentados/faltantes`); `PATCH /v1/profesionales/{profesionalId}` (`updateProfesional`, DTO `ProfesionalCambios`, `409 MATRICULA_DUPLICADA`); `GET /v1/documentos?profesionalId=<uuid>` (`listDocumentos`, DTO objetivo `Pagina<Documento>` con `tipoDocumento {id,codigo,nombre}`).
- **Estados:**
  - Cargando: skeleton con la forma de encabezado con nombre y matrícula, el estado de habilitación y las filas de documentación; no un spinner solo.
  - Vacío: Todavía no hay documentación registrada para este legajo. Registre la primera pieza.
  - Error: «No pudimos cargar la ficha del legajo. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: muestra nombre, matrícula, estado y documentación agrupada por año.
- **Acciones y feedback:** Cambiar habilitación solo aparece para presidencia y secretaría; exige confirmación y explica el efecto en padrón y QR. El feedback es «Habilitación actualizada».
- **Responsive:** Mobile: secciones apiladas; md: datos principales arriba y documentación debajo; lg: dos columnas con credencial al costado; xl: mismo patrón con más aire.
- **Caché:** Sin caché; los parámetros son promesas y su lectura va dentro de `Suspense`.
- **Actualización 2026-12-10 (fase 3):** cabecera de perfil con foto (contexto `profesionales/foto`, subida desde «Cambiar foto»), título principal, datos con íconos y datos personales solo con permiso; formación como línea de tiempo; columna con tarjeta de credencial, tarjeta destacada de documentación con avance, habilitación y actividad reciente (documentos, credencial y archivos).

### Documentación

- **Ruta y grupo:** `/panel/legajos?vista=documentacion`, grupo `(panel)`. **Actualización 2026-12-11:** por pedido del usuario la documentación pendiente se abre desde Legajos (tarjeta «Documentación pendiente» con el conteo del año junto a las pestañas de estado) y deja de ser un ítem del menú; `/panel/documentacion` redirige conservando año, tipo y estado. La ficha del legajo suma un índice por anclas y la sección «Archivos del legajo» (ver y subir documentos del profesional con contexto fijo `documentos/legajo`), y `/panel/archivos` redirige a Legajos.
- **Propósito:** ver faltantes por año, listar quienes no presentaron y registrar presentados.
- **Quién:** `presidencia`, `secretaria`, `tesoreria`.
- **Componentes:** `Select` de año, `ToggleGroup` presentado/faltante, `Table` desde md, tarjetas en mobile, `Alert`, `Button`.
- **Datos:** `GET /v1/tipos-documento` (`listTiposDocumento`, propuesto en la spec del backend, etapa 1; hoy v1.yaml: no existe), `POST /v1/tipos-documento` (`createTipoDocumento`, DTO `TipoDocumentoAlta`, `409 CODIGO_DUPLICADO`) y `PATCH /v1/tipos-documento/{tipoDocumentoId}` (`updateTipoDocumento`, DTO `TipoDocumentoCambios`) para presidencia y secretaría; `GET /v1/documentos` (`listDocumentos`, DTO `Pagina<Documento>`, filtros `profesionalId`, `tipoDocumentoId`, `estado`, `anio`); `POST /v1/documentos` (`createDocumento`, DTO `DocumentoAlta`, `409 DOCUMENTO_DUPLICADO`, `422 REFERENCIA_INVALIDA`); `PATCH /v1/documentos/{documentoId}` (`updateDocumento`, DTO `DocumentoCambios`); `GET /v1/documentos/faltantes` (`listDocumentosFaltantes`, DTO `FaltanteProfesional[]`, filtros `anio`, `tipoDocumentoId`, `estadoHabilitacion`).
- **Estados:**
  - Cargando: skeleton con la forma de los filtros de año y estado, y filas con persona, pieza, año y estado; no un spinner solo.
  - Vacío: No hay piezas de documentación para los filtros elegidos. Cambie el año o registre un presentado.
  - Error: «No pudimos cargar la documentación. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: lista persona, pieza, año y estado en texto.
- **Acciones y feedback:** «Marcar presentado» puede ser optimista porque revertir es barato; si falla vuelve a faltante y muestra «No pudimos registrar el documento».
- **Responsive:** Mobile: filtros arriba en `Sheet` si no entran y lista de tarjetas; md: tabla; lg: filtros persistentes al costado.
- **Caché:** Sin caché; las actualizaciones revalidan la vista de la sesión.

### Credenciales del panel

- **Ruta y grupo:** `/panel/credenciales`, grupo `(panel)`
- **Propósito:** revisar la pieza de credencial, el QR y preparar impresión.
- **Quién:** `presidencia` y `secretaria`; `tesoreria` no accede según la decisión del backend.
- **Componentes:** bloque compartido Credencial, `Tabs` frente/dorso, `Button` de impresión, `AlertDialog` para emitir/revocar, `Skeleton`.
- **Datos:** `GET /v1/profesionales/{profesionalId}/credencial` (`getCredencial`, DTO `CredencialDetalle { id, nombreCompleto, matricula, emitidaEn, urlVerificacion, fotoUrl|null }`, `404 NO_ENCONTRADO`, `422 CONFIGURACION_INCOMPLETA`); `POST` misma ruta (`issueCredencial`, `Idempotency-Key` opcional) y `POST /v1/profesionales/{profesionalId}/credencial/revocar` (`revokeCredencial`, 204). Los dos POST son propuestos en la spec del backend, etapa 1; hoy v1.yaml: no existen.
- **Estados:**
  - Cargando: skeleton con la forma de la tarjeta de credencial, el código QR y los botones de emitir, imprimir o revocar; no un spinner solo.
  - Vacío: Todavía no hay credencial vigente para este legajo; puede emitirla si tiene permiso.
  - Error: «No pudimos cargar la credencial. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se ve la misma pieza que la verificación: encabezado verde oscuro, filete oro, nombre, matrícula destacada y QR.
- **Acciones y feedback:** «Imprimir credencial» abre la hoja de impresión. Emitir usa confirmación y `Idempotency-Key` opcional; revocar es destructiva y exige `AlertDialog` que avisa que el QR impreso deja de verificar.
- **Responsive:** Mobile: frente y dorso apilados; md: vista previa centrada; lg: frente y dorso lado a lado; la impresión usa una página por cara.
- **Caché:** Sin caché. El QR es SVG generado en servidor.
- **Actualización 2026-12-10 (fase 3):** lista de habilitados con totales (habilitados, con credencial, sin credencial), estado de cada credencial, emisión en lote de las faltantes con confirmación y resultado accesible, e impresión en lote en A4 (10 por hoja, marcas de corte, dorsos espejados para doble faz por el borde largo) en `/panel/credenciales/imprimir`.

### Mi legajo

- **Ruta y grupo:** `/profesional/mi-legajo`, grupo `(profesional)`
- **Propósito:** permitir al profesional revisar su legajo y su documentación en solo lectura, según permiso.
- **Quién:** `profesional`, según permiso fino de [P-4](../preguntas-abiertas.md); la operación es propuesta del backend y falta publicarla ([P-25](../preguntas-abiertas.md)).
- **Componentes:** `Card`, `Table` o lista de documentos, `Alert`, `Empty`.
- **Datos:** `GET /v1/profesionales/yo` (`getMiLegajo`, DTO `LegajoPropio { id, nombreCompleto, matricula, estadoHabilitacion, documentacionFaltante[{codigo,nombre}] }`, `403 PROFESIONAL_NO_VINCULADO`; propuesto en la spec del backend, etapa 1; hoy v1.yaml: no existe).
- **Estados:**
  - Cargando: skeleton con la forma de los datos principales del legajo y las filas de documentación propia; no un spinner solo.
  - Vacío: Su cuenta todavía no está vinculada a un legajo o no hay documentación registrada. Avísele a secretaría.
  - Error: «No pudimos cargar su legajo. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: muestra los mismos datos autorizados en solo lectura, sin acciones de edición no acordadas.
- **Acciones y feedback:** Sin edición en esta etapa. Presentar documentación propia queda detrás de [P-26](../preguntas-abiertas.md).
- **Responsive:** Mobile: bloques apilados; md: tabla de documentación; lg: dos columnas.
- **Caché:** Sin caché; `private, no-store`.
- **Actualización 2026-12-10 (fase 3):** misma cabecera de perfil con sus propios datos y «Cambiar mi foto», formación en línea de tiempo, tarjeta de documentación pendiente, tarjeta de credencial y actividad reciente.

### Mi credencial

- **Ruta y grupo:** `/profesional/mi-credencial`, grupo `(profesional)`
- **Propósito:** mostrar al profesional su credencial vigente y explicar cómo se verifica.
- **Quién:** `profesional`, con operación propuesta del backend pendiente de publicación ([P-25](../preguntas-abiertas.md)).
- **Componentes:** bloque compartido Credencial, `Button` para imprimir la pieza generada por el frontend.
- **Datos:** `GET /v1/profesionales/yo/credencial` (`getMiCredencial`, DTO `CredencialDetalle`, `404` si no hay vigente, `422 CONFIGURACION_INCOMPLETA`; propuesto en la spec del backend, etapa 1; hoy v1.yaml: no existe).
- **Estados:**
  - Cargando: skeleton con la forma de la tarjeta de credencial propia, la matrícula y el código QR; no un spinner solo.
  - Vacío: Todavía no tiene credencial vigente. Si corresponde, pídala a presidencia o secretaría.
  - Error: «No pudimos cargar su credencial. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a presidencia o secretaría.»
  - Éxito: se ve la credencial con matrícula destacada y la explicación de verificación por QR.
- **Acciones y feedback:** «Imprimir credencial» usa los datos de la API; [P-23](../preguntas-abiertas.md) solo queda para título profesional y generador offline.
- **Responsive:** Mobile: credencial proporcional al ancho; md y lg: vista previa centrada; impresión igual que panel.
- **Caché:** Sin caché.
- **Actualización 2026-12-10 (fase 3):** pieza de frente y dorso con el logo oficial (RN-1.4 y RN-1.5 sin cambios: sin DNI, vencimiento ni «Activo»; con emisión, matrícula destacada, tres afirmaciones, QR, firma de la presidencia y contacto oficial). En pantalla chica se elige la cara con dos botones; al imprimir sale una página de 85 × 55 mm por cara.

### Verificar sin token

- **Ruta y grupo:** `/verificar`, grupo `(publico)`
- **Propósito:** explicar cómo escanear el QR y orientar al padrón.
- **Quién:** Público.
- **Componentes:** `Empty`, `Button` como enlace, ilustración simple del QR si existe asset propio.
- **Datos:** No consume API. La búsqueda por matrícula queda fuera hasta [P-22](../preguntas-abiertas.md).
- **Estados:**
  - Cargando: skeleton con la forma de título de ayuda, el párrafo de instrucciones y el enlace al padrón; no un spinner solo.
  - Vacío: No aplica: esta pantalla solo orienta cuando falta el token del QR.
  - Error: No aplica: no consulta la API para mostrar sus instrucciones.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: se lee cómo escanear con la cámara del teléfono y el enlace al padrón.
- **Acciones y feedback:** «Ver profesionales habilitados» navega a `/padron`.
- **Responsive:** Texto de lectura en `max-w-prose`; botón ancho completo en mobile.
- **Caché:** Página estática cacheable; `noindex` si se decide mantenerla fuera de buscadores.

### Verificación pública del QR

- **Ruta y grupo:** `/verificar/[token]`, grupo `(publico)`; la entrada manual por matrícula del esqueleto ya no aplica
- **Propósito:** responder si la credencial corresponde a una persona habilitada, sin mostrar el legajo.
- **Quién:** Público.
- **Componentes:** bloque Credencial compartido, sello de resultado, `cifra` para matrícula, `Alert` para inválido.
- **Datos:** `GET /v1/verificacion/{token}` (`verifyCredencial`, DTO `Verificacion { nombreCompleto, matricula, habilitado, tenantNombre }`, `404 NO_ENCONTRADO` uniforme, `429 DEMASIADAS_SOLICITUDES`). La decisión transversal por P-42 la implementa desde el navegador directo a la API, sin token ni credenciales; el marco sale del servidor y el resultado del cliente con skeleton.
- **Estados:**
  - Cargando: skeleton con la forma de la pieza de credencial y el sello de resultado de la verificación; no un spinner solo.
  - Vacío: No aplica: un token inexistente se informa como credencial no válida, no como listado vacío.
  - Error: «No pudimos verificar la credencial. Espere un momento e intente de nuevo; no vuelva a escanear varias veces seguidas.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: para `habilitado: true` se ve «Habilitado»; para `false`, «No habilitado»; en ambos casos nombre, matrícula, Colegio y fecha de consulta.
- **Acciones y feedback:** No tiene botón de compartir ni acciones de contacto. La lectura es inmediata y queda dentro del bloque credencial.
- **Responsive:** Mobile: pieza al ancho con matrícula destacada; sm y md mantienen proporción; lg centra la pieza sin estirarla; foco visible en el enlace de ayuda.
- **Caché:** Nunca se cachea. `noindex`; `Referrer-Policy: no-referrer`; sin analítica de terceros.

## 7. Flujos y formularios

### Ingreso y salida

1. La persona abre `/ingresar`.
2. Completa correo y contraseña. El formulario permite pegar y no bloquea gestores de contraseñas.
3. La Server Action valida formato mínimo, autentica con Supabase Auth y guarda cookie httpOnly.
4. El servidor consulta `GET /v1/auth/me` y elige zona según roles.
5. Si existe `volver`, solo se acepta una ruta interna de la misma zona permitida.
6. Al cerrar sesión se borra la cookie, se ejecuta `router.refresh()` y se redirige a la portada o a ingresar.

### Alta de legajo

Campos del contrato: `nombreCompleto`, `matricula` y `estadoHabilitacion` opcional. Validación zod: nombre obligatorio con espacios razonables, matrícula obligatoria sin normalizar inventivamente, estado dentro del enum. Errores concretos: «Ingrese el nombre completo», «Ingrese la matrícula», «Ya existe un legajo con esa matrícula».

### Cambio de habilitación

El `AlertDialog` dice el estado actual, el estado destino y la consecuencia: «Al pasar a No habilitado, esta persona deja de aparecer en el padrón y el QR deja de mostrarla como habilitada.» Confirmar ejecuta el PATCH. Cancelar devuelve foco al botón sin cambios.

### Registrar documentación

El listado distingue `presentado` y `faltante`. Si ya existe el renglón, «Marcar presentado» usa `PATCH /v1/documentos/{documentoId}` (`updateDocumento`); si no existe, usa `POST /v1/documentos` (`createDocumento`, DTO `DocumentoAlta`). La UI optimista se revierte si hay error. La pantalla también administra tipos con `listTiposDocumento`, `createTipoDocumento` y `updateTipoDocumento` para presidencia y secretaría; tesorería solo lee. No hay subida de archivos hasta [P-26](../preguntas-abiertas.md).

### Verificación pública

El token llega solo por la ruta. El servidor renderiza el marco `noindex`; el cliente consulta `verifyCredencial` directo a la API por P-42, muestra skeleton, no guarda el token en caché, muestra cuatro campos y agrega «Consultado el …» con fecha y hora en la zona del tenant para que una captura vieja no se presente como actual.

## 8. Experiencia de uso

La pantalla estrella es la verificación: una pieza de credencial reconocible, con encabezado verde oscuro, «Ley 5784/13» en oro, filete oro, resultado en `titulo-1` y matrícula en `cifra`. El resto del panel es sobrio y directo.

Las listas privilegian búsqueda inmediata sobre paginación. La cantidad esperada de matriculados es baja; no se agrega complejidad innecesaria. Las acciones destructivas o de alto efecto usan confirmación. Los cambios de estado se comunican con palabras exactas, no solo con badges.

Los inicios por rol reducen orientación: cada acceso tiene una línea de descripción («Ver documentación presentada y faltante») y las etapas futuras no simulan estar listas.

## 9. Seguridad y privacidad

- Guardias reales en servidor en layouts, páginas sensibles, Server Actions y route handlers. La API igualmente responde 401/403.
- Los IDs de URL son UUID del backend; nunca la matrícula ni el documento.
- La verificación es `noindex`, no cacheable y con `Referrer-Policy: no-referrer` para que el token no salga por referer.
- El token del QR no aparece en analítica ni en logs con datos personales.
- Nada del legajo se expone en la verificación, ni siquiera si la API llegara a devolverlo por error: el frontend selecciona solo los cuatro campos del DTO.
- El título de una ficha puede ser «Legajo» más el nombre del matriculado porque no es dato de salud, pero no incluye documento ni otros identificadores.
- La sesión cerrada limpia el router cache y cualquier estado de navegación privado.
- El ingreso no revela si el correo existe; muestra un error único.

## 10. Requisitos no funcionales

Además de la base de la etapa 0:

- El resultado de verificación es comprensible sin color y sin conocer el sistema.
- El QR impreso tiene zona tranquila suficiente y tamaño mínimo de 2 cm.
- La impresión usa `@page { size: 85mm 55mm; margin: 0 }`, una página por cara y `print-color-adjust: exact`.
- Las páginas privadas no se indexan. `/ingresar` también es `noindex`.
- LCP de la verificación tiene que ser el bloque de resultado; no se agregan imágenes pesadas.
- La lista de legajos usa búsqueda en servidor con `?q=` en la URL y `limite=100` por la cantidad esperada; no usa números de página.

## 11. Estrategia de tests

- Un e2e por historia, con nombres exactos citados en la sección 4.
- axe en todas las pantallas de la etapa: ingreso, inicios, lista, alta, ficha, documentación, credenciales, mi legajo, mi credencial, verificar y verificación por token.
- Visual en tres viewports para verificación habilitada, no habilitada e inválida, y para credencial frente/dorso.
- Test de impresión emulando `media: 'print'`: página 85 × 55 mm, ausencia de «DNI», «Vence» y «Activo» porque ya no aplica, presencia de fecha de emisión y matrícula.
- Tests unitarios de esquemas zod del alta y del formato de errores de matrícula duplicada.
- La API simulada cubre `getMe`, profesionales, tipos de documento, documentos, faltantes, credencial, emisión/revocación y verificación con datos ficticios en formato objetivo.

## 12. Dependencias

Depende de la etapa 0 del frontend. Del backend dependen etapa 0 (sesión y guard) y etapa 1: `getMe`, profesionales propios y de panel, tipos de documento, documentos y faltantes, credenciales de panel y propias, emisión/revocación y `verifyCredencial`.

La etapa 3 lee el estado de habilitación que esta etapa mantiene. La etapa 2 usa las cuentas y los profesionales ya cargados. El roadmap del backend enlazado ya está publicado.

## 13. Riesgos y mitigaciones

| Riesgo                                                           | Mitigación                                                                                                                                      |
| ---------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| El YAML publicado todavía no incluye las operaciones propuestas. | Implementar contra el contrato objetivo solo cuando el backend confirme/publica el cambio; mientras tanto los mocks siguen la spec del backend. |
| El título profesional no está en `CredencialDetalle`.            | No inventarlo; P-23 queda reducida a título y generador offline.                                                                                |
| La cuenta profesional no está vinculada a un legajo.             | `PROFESIONAL_NO_VINCULADO` muestra el mensaje para avisar a secretaría.                                                                         |
| Las planillas traen contradicciones y datos reales sensibles.    | La carga y revisión ocurren fuera de git; `matriculados.csv` nunca entra al repo.                                                               |
| Una captura vieja de verificación se usa como prueba actual.     | Mostrar fecha y hora de consulta y no cachear.                                                                                                  |
| Personas autorizadas comparten contraseña.                       | Cuentas individuales y pregunta [P-27](../preguntas-abiertas.md) sobre alta y recuperación.                                                     |

## 14. Preguntas abiertas

- [P-2](../preguntas-abiertas.md): plazo de la primera carga.
- [P-4](../preguntas-abiertas.md): permisos de la comisión directiva y de los matriculados.
- [P-19](../preguntas-abiertas.md): cantidad final de matriculados y reconciliación.
- [P-22](../preguntas-abiertas.md): verificación sin QR.
- [P-23](../preguntas-abiertas.md): título profesional y generador offline; la fecha y URL ya tienen propuesta del backend.
- [P-24](../preguntas-abiertas.md): confirmación final de permisos de emisión y revocación.
- [P-25](../preguntas-abiertas.md): publicación en v1.yaml del legajo propio propuesto por el backend.
- [P-26](../preguntas-abiertas.md): documentación propia y archivos.
- [P-27](../preguntas-abiertas.md): recuperación de contraseña y primer ingreso.
- PA-1.5: alta manual de cuentas con runbook del backend.
- [P-41](../preguntas-abiertas.md): credencial vertical.
- [P-42](../preguntas-abiertas.md): resuelta el 2026-12-08; la verificación sale del navegador (PA-0.10 del backend).
- PA-1.3: confirmar en el backend los cuatro campos de verificación decididos por el frontend.
- PA-1.6: si quien deja de estar habilitado conserva la credencial vigente.

## 15. Desglose de tareas

| Tarea  | Qué incluye                                                                                                                                                                                      | Terminado cuando                                                                        |
| ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------- |
| T-1.01 | Crear `/ingresar` con correo y contraseña, pegado permitido, gestores de contraseñas y redirección segura por `volver`.                                                                          | `e2e/etapa-1/ingresar.spec.ts › «ingresa con cuenta y llega al panel»` pasa.            |
| T-1.02 | Implementar cierre de sesión y limpieza del router cache con redirección.                                                                                                                        | Después de cerrar sesión, una URL privada vuelve a pedir ingreso.                       |
| T-1.03 | Reemplazar `AvisoGuardia` por guardias reales en layouts, páginas y actions; redactar ADR que reemplace 0004.                                                                                    | Los e2e de guardias pasan y el aviso de modo pendiente desaparece.                      |
| T-1.04 | Construir `/panel` y `/profesional` como inicios por rol desde `src/config/navegacion.ts`.                                                                                                       | `e2e/etapa-1/inicio.spec.ts › «muestra accesos según el rol después de ingresar»` pasa. |
| T-1.05 | Construir lista de legajos con búsqueda en servidor `q`, filtro por estado en URL y `limite=100`.                                                                                                | Test de lista, búsqueda y filtro verde en celular y escritorio.                         |
| T-1.06 | Construir alta de legajo con zod, Server Action y traducción de matrícula duplicada.                                                                                                             | Test de creación y de duplicado verde.                                                  |
| T-1.07 | Construir ficha de legajo con datos mínimos y documentación por año.                                                                                                                             | Test de ficha y documentación verde; axe sin violaciones serias.                        |
| T-1.08 | Implementar cambio de habilitación con confirmación y explicación del efecto.                                                                                                                    | Test de confirmación verde; cancelar no cambia el estado.                               |
| T-1.09 | Construir `/panel/documentacion` con filtro anual y listado de no presentados.                                                                                                                   | Test de faltantes verde.                                                                |
| T-1.10 | Implementar marcar documento presentado con optimismo controlado y reversión.                                                                                                                    | Test de éxito y de fallo de API verde.                                                  |
| T-1.11 | Renombrar la ruta de verificación del esqueleto a `/verificar/[token]` y consumir `verifyCredencial`.                                                                                            | Los tres estados de verificación pasan en e2e.                                          |
| T-1.12 | Completar `/verificar` informativa sin búsqueda hasta P-22.                                                                                                                                      | Revisión de contenido y test de enlace al padrón.                                       |
| T-1.13 | Crear bloque Credencial compartido para verificación, panel y profesional.                                                                                                                       | Capturas visuales de habilitado, no habilitado e inválido en tres viewports.            |
| T-1.14 | Implementar vista e impresión de credencial 85 × 55 mm con fecha de emisión y sin DNI ni vencimiento; «Activo» ya no aplica.                                                                     | Test con `media: print` comprueba tamaño y textos prohibidos ausentes.                  |
| T-1.15 | Construir `mi-legajo` y `mi-credencial` contra `getMiLegajo`/`getMiCredencial`, con estado de cuenta no vinculada.                                                                               | Test profesional verde con API simulada; sin invención de `profesionalId`.              |
| T-1.16 | Actualizar `AGENT.md`, `backlog.md`, `sistema-de-diseno.md`, `wireframes.md`, `integracion-api.md` y `mapa-del-sitio.md` con verificación de cuatro campos, credencial corregida y rutas nuevas. | No quedan instrucciones vigentes que contradigan la spec.                               |
| T-1.17 | Prueba de aceptación y capacitación breve con el Colegio, con lista de revisión fuera de git.                                                                                                    | Checklist completo y observaciones registradas como preguntas o tareas.                 |
| T-1.18 | Construir administración de tipos de documento dentro de `/panel/documentacion`.                                                                                                                 | `e2e/etapa-1/tipos-documento.spec.ts › «gestiona tipos de documento»` pasa.             |
| T-1.19 | Implementar emisión y revocación de credencial con confirmaciones y `Idempotency-Key` opcional en emisión.                                                                                       | Tests de emisión y revocación verdes.                                                   |
| T-1.20 | Cambiar la verificación a marco SSR + consulta desde el navegador directo a la API por P-42.                                                                                                     | Skeleton visible, CSP permite la API y los tres estados e2e siguen verdes.              |

## 16. Actualización 2026-12-14 — documentación con circuito de revisión, validación de formación, panel de inicio y exportación

Salida de la [reunión con el Colegio del 2026-12-13](../referencias/reunion-2026-12-13.md) (requerimientos 6 y 7, y decisión de entrega). **Esta sección manda sobre cualquier sección anterior que difiera.** Mandan el contrato y las reglas del backend: [spec de la etapa 1 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/docs/specs-etapas/docs/specs/etapa-1-legajos-y-credencial.md) (sección 16: RN-1.15 a RN-1.25 y HU-1.16 a HU-1.21). El ingreso deja de ser con correo y contraseña: pasa a cuenta de Google según la sección 16 de la [spec de etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md) y el [ADR 0007](../adr/0007-ingreso-con-cuenta-de-google.md); las historias H-1.1 y la pantalla «Ingreso» de la sección 6 quedan actualizadas por esa sección. El aviso de credenciales de prueba se rige por el [ADR 0008](../adr/0008-credenciales-de-prueba-hasta-el-dominio-propio.md).

Permisos nuevos que la interfaz consume tal como llegan en `/v1/auth/me`: `documento.revisar`, `documento.presentar`, `formacion.validar`, `panel.leer` y `profesional.exportar`. Los valores «A definir» de la matriz del backend se comportan como denegado: la interfaz no muestra la acción y, si alguien fuerza la URL, el estado «Sin permiso» es la cara visible del 403.

### 16.1 Historias de usuario agregadas

#### H-1.20 — presentar un documento con respaldo digital

**Dado** un profesional con legajo vinculado en `/profesional/mi-documentacion` y el tipo «DNI» cargado como obligatorio sin presentar.
**Cuando** elige el tipo, adjunta el archivo y confirma.
**Entonces** el documento aparece con estado «Presentado, en revisión» y un aviso de que el personal del Colegio lo va a revisar.
**Y cuando** intenta presentar de nuevo el mismo tipo y año, **entonces** el formulario no se lo ofrece: el tipo ya figura con su estado.
**Y cuando** la API responde `422 REFERENCIA_INVALIDA` por un archivo que no corresponde, **entonces** ve «El archivo no se puede usar para este documento. Subilo de nuevo.»

#### H-1.21 — corregir un documento observado

**Dado** un documento del profesional en estado «Observado» con el motivo «La imagen está borrosa».
**Cuando** entra a `/profesional/mi-documentacion`.
**Entonces** ve el motivo completo en texto, la fecha de la revisión y la acción «Volver a presentar».
**Y cuando** adjunta un archivo nuevo y confirma, **entonces** el documento vuelve a «Presentado, en revisión» sobre la misma fila.
**Y dado** un documento «Aprobado» o «Rechazado», **cuando** mira la fila, **entonces** no hay acción de edición: el aprobado está cerrado y el rechazado explica que tiene que presentarlo de nuevo como una presentación nueva.

#### H-1.22 — revisar documentación como secretaría

**Dado** secretaría en la ficha del legajo, pestaña «Documentación», con un documento «Presentado, en revisión».
**Cuando** elige «Aprobar» y confirma.
**Entonces** el documento pasa a «Aprobado» sin motivo.
**Y cuando** elige «Observar» y escribe el motivo «Falta la firma», **entonces** el documento pasa a «Observado» con ese motivo visible para el profesional.
**Y cuando** intenta observar o rechazar con el motivo vacío, **entonces** el formulario no se envía y marca el campo como obligatorio.
**Y cuando** la API responde `409 TRANSICION_INVALIDA` porque otro usuario ya revisó el documento, **entonces** ve «Este documento ya fue revisado. Se actualizó el estado.» y la fila se refresca.

#### H-1.23 — tesorería no revisa

**Dado** tesorería con permiso de lectura de documentos en la ficha del legajo.
**Cuando** mira la pestaña «Documentación».
**Entonces** ve los estados de cada documento pero no las acciones «Aprobar», «Observar» ni «Rechazar», porque `documento.revisar` no está habilitado para ese rol.

#### H-1.24 — emisión bloqueada por documentación incompleta

**Dado** secretaría en `/panel/legajos/[profesionalId]/credencial` de un legajo con un documento obligatorio sin aprobar.
**Cuando** confirma la emisión.
**Entonces** la API responde `409 DOCUMENTACION_INCOMPLETA` y la pantalla muestra «No se puede emitir la credencial: falta aprobar documentación obligatoria.» seguido de la lista de los tipos faltantes con su situación («Sin presentar», «En revisión», «Observado»), cada uno enlazando a la pestaña «Documentación» del legajo.
**Y dado** el legajo completo, **cuando** emite, **entonces** la credencial se emite igual que antes.

#### H-1.25 — validar una especialización contra su respaldo

**Dado** presidencia en la ficha del legajo, sección «Formación», con una especialización en estado «Pendiente de validación» que tiene un documento aprobado vinculado.
**Cuando** elige «Validar» y confirma.
**Entonces** el ítem pasa a «Validada» con la fecha, y en el perfil público esa formación empieza a mostrarse.
**Y cuando** elige «Revocar validación» sobre una validada y escribe el motivo, **entonces** vuelve a «Pendiente de validación» y desaparece del perfil público.
**Y cuando** el respaldo vinculado no está aprobado, **entonces** la acción «Validar» no se ofrece y una nota explica: «Primero tiene que estar aprobado el documento de respaldo.»

#### H-1.26 — orden de exhibición de la formación

**Dado** un legajo con especializaciones, diplomas, cursos y otros ítems.
**Cuando** alguien mira el perfil público, el legajo propio o la ficha interna.
**Entonces** la formación se muestra primero especializaciones, después diplomas, cursos y por último otros; dentro de cada tipo, de la más reciente a la más vieja.
**Y cuando** mira el perfil público, **entonces** solo ve los ítems validados: lo pendiente de validación no se publica.

#### H-1.27 — panel de inicio de presidencia y secretaría

**Dado** secretaría que entra a `/panel` con legajos en estados variados.
**Cuando** carga la página.
**Entonces** ve tarjetas con los conteos de registrados, habilitados y pendientes; el conteo de matriculados con documentación incompleta y el de presentaciones en revisión; y una lista «Actividad reciente» de hasta 10 entradas que solo muestra qué pasó, cuándo y sobre qué legajo, nunca actor, IP ni detalle técnico.
**Y cuando** entra a la bandeja «Documentación faltante», **entonces** ve los legajos con obligatorios sin aprobar, ordenados de más incompleto a menos, con el desglose por situación de cada tipo y enlace a la ficha.
**Y dado** tesorería, **cuando** entra a `/panel`, **entonces** no ve estas tarjetas ni la bandeja hasta que PA-1.15 se cierre, porque `panel.leer` está «A definir» para ese rol.

#### H-1.28 — exportar legajos a CSV

**Dado** presidencia en `/panel/legajos`.
**Cuando** elige «Exportar CSV» y confirma en el diálogo que avisa que la descarga incluye datos personales según sus permisos y que queda registrada.
**Entonces** se descarga el archivo `legajos-AAAAMMDD.csv`, se muestra el aviso «Exportación registrada» y la acción queda auditada.
**Y dado** un rol sin `profesional.exportar`, **cuando** mira la lista, **entonces** no existe la acción «Exportar CSV».
**Y dado** tesorería, **cuando** fuerza la descarga por URL, **entonces** el backend responde 403 y la interfaz muestra el estado «Sin permiso».

### 16.2 Reglas visibles agregadas

- **RN-1.15.** Estados del documento en texto: «Presentado, en revisión», «Aprobado», «Observado» y «Rechazado», siempre con ícono y texto, nunca solo color. «Sin presentar» no es una fila: es la ausencia del documento y se muestra como tal en la lista de requeridos. Toda presentación entra «en revisión», la suba el profesional o la registre el personal por la documentación física recibida en secretaría.
- **RN-1.16.** Observar y rechazar exigen motivo visible de 2 a 500 caracteres; aprobar no admite motivo. El motivo se muestra completo al profesional, sin recortes ni tooltips.
- **RN-1.17.** El circuito es una máquina de estados: las acciones que no aplican al estado actual no se renderizan. Si el estado cambió en el servidor, la interfaz se refresca y explica, nunca muestra una acción vieja como disponible.
- **RN-1.18.** «Documentación incompleta» significa al menos un documento obligatorio sin aprobar. La emisión de credencial se ofrece siempre, pero el `409 DOCUMENTACION_INCOMPLETA` muestra la lista de faltantes con sus situaciones y enlaces; no se esconde el botón, porque la explicación es más útil que la ausencia.
- **RN-1.19.** La subida de respaldos usa el subidor de archivos de la etapa 0 con contexto `documentos/legajo`; los estados de carga, error y archivo demasiado grande (`413 CUERPO_DEMASIADO_GRANDE` → «El archivo supera el tamaño permitido.») son los de la sección 16 de la etapa 0. El profesional solo puede adjuntar archivos que subió él mismo.
- **RN-1.20.** Validar formación exige un documento de respaldo aprobado del mismo profesional; sin respaldo aprobado la acción no se ofrece y la nota lo explica. Revocar exige motivo. Toda edición del contenido del ítem lo devuelve a «Pendiente de validación» y la interfaz lo avisa antes de guardar: «Al cambiar estos datos, la validación se pierde y hay que validarla de nuevo.»
- **RN-1.21.** El orden de exhibición de la formación es especializaciones, diplomas, cursos y otros; dentro de cada tipo, de más reciente a más viejo. El perfil público solo muestra ítems validados. Las etiquetas visibles son «Especialización», «Diploma», «Curso» y «Otro».
- **RN-1.22.** El panel de inicio es una vista operativa, no la auditoría: «Actividad reciente» muestra solo tipo de evento en texto claro («Se presentó documentación», «Se aprobó un documento», «Se emitió una credencial»), cuándo y el legajo afectado con enlace. Nunca actor, IP, dispositivo ni diff. Las tarjetas de conteo enlazan a la vista filtrada correspondiente.
- **RN-1.23.** La exportación CSV se anuncia como acción con consecuencias: el diálogo de confirmación dice que el archivo puede incluir datos personales, que la descarga queda registrada y que hay que guardarlo en un lugar seguro. La interfaz no muestra el contenido del CSV ni lo previsualiza.
- **RN-1.24.** La entrega de la etapa 1 quedó fijada por la presidencia para el 2026-12-19. Hasta que el Colegio tenga dominio propio, las credenciales impresas y emitidas son de prueba y el aviso del [ADR 0008](../adr/0008-credenciales-de-prueba-hasta-el-dominio-propio.md) se muestra en `/panel/credenciales`, en la confirmación de emisión y en `/profesional/mi-credencial`.
- **RN-1.25.** Los conteos del panel y la bandeja no inventan datos: si `GET /v1/panel/resumen` falla, la tarjeta muestra el estado de error con reintento; nunca un cero que pueda leerse como dato real.
- **RN-1.26.** En el detalle interno del legajo, la documentación se agrupa por tipo con la situación de cada uno; el año corriente se destaca. El DNI y los datos personales solo aparecen para roles con `datos_personales.leer`, como antes.

### 16.3 Pantallas y rutas agregadas o modificadas

#### `/profesional/mi-documentacion` (nueva, grupo profesional)

- Propósito: que el profesional presente sus documentos requeridos y siga el estado de cada uno.
- Guardia: rol `profesional` con legajo vinculado; sin legajo, el estado «Cuenta no vinculada» de siempre.
- Datos: `GET /v1/profesionales/yo/documentos` y los tipos de documento; mutaciones `POST /v1/profesionales/yo/documentos` y `PATCH /v1/profesionales/yo/documentos/{documentoId}`.
- Componentes: lista de los tipos requeridos del año con su situación («Sin presentar», «En revisión», «Aprobado», «Observado», «Rechazado»), `SubidorArchivos` de contexto `documentos/legajo`, diálogo de presentación con selector de tipo (solo los que no tienen fila activa), aviso de motivo en observados y rechazados.
- Estados: carga con esqueleto de filas; vacío («Todavía no presentaste documentación.») con la lista de lo requerido; error con reintento; sin permiso estándar.
- Textos clave: «El personal del Colegio revisa cada documento. Si algo no está bien, te va a llegar la observación acá mismo.»
- En móvil, una tarjeta por tipo, con la acción principal de 48px.

#### Ficha de legajo — pestaña «Documentación» (modificada)

- Suma el circuito de revisión: cada documento «En revisión» ofrece «Aprobar», «Observar» y «Rechazar» a roles con `documento.revisar` (presidencia y secretaría hoy). Observar y rechazar abren diálogo con campo de motivo obligatorio y contador de caracteres; aprobar pide confirmación simple. Los errores `409 TRANSICION_INVALIDA` refrescan la fila con el aviso de H-1.22.
- El personal también registra documentación recibida en papel con el alta existente, que entra directamente «en revisión».
- Muestra el archivo de respaldo con enlace de descarga autorizada cuando existe.

#### Ficha de legajo — sección «Formación» (modificada)

- Cada ítem muestra su tipo con la etiqueta nueva, su estado de validación («Pendiente de validación» o «Validada» con fecha) y, para roles con `formacion.validar`, las acciones «Validar» y «Revocar validación» según corresponda. Validar exige respaldo aprobado; revocar exige motivo.
- El orden de exhibición es el de RN-1.21 y el aviso de pérdida de validación al editar es el de RN-1.20.

#### `/panel` — inicio (modificada)

- Para roles con `panel.leer` (presidencia y secretaría hoy), el inicio muestra las tarjetas de conteo de H-1.27, la bandeja «Documentación faltante» (o enlace directo si hay pocos casos) y «Actividad reciente». Para tesorería y administración de la institución, el inicio queda como estaba hasta PA-1.15: no se muestra una sección vacía ni un «sin permiso» embarrado en la página; simplemente no está.
- La bandeja vive en `/panel/legajos?vista=documentacion` como vista filtrada enriquecida con el desglose por situación, en vez de crear una ruta nueva: reutiliza la convención vigente.

#### `/panel/legajos` — exportación (modificada)

- La acción «Exportar CSV» aparece para roles con `profesional.exportar` en la barra de la lista, con el diálogo de confirmación de RN-1.23. Respeta el filtro de habilitación activo en la URL y lo anuncia: «Se exportan los legajos con el filtro actual: <estado>.»

#### Confirmación de emisión y `/panel/credenciales` (modificada)

- El `409 DOCUMENTACION_INCOMPLETA` se muestra como en H-1.24, con la lista de faltantes enlazada.
- El aviso de credenciales de prueba del ADR 0008 aparece en la confirmación de emisión («Esta credencial es de prueba hasta que el Colegio tenga su dominio propio.») y como banda informativa en `/panel/credenciales` y `/profesional/mi-credencial`, sin bloquear la operación.

### 16.4 Navegación, accesibilidad y estados

- «Mi documentación» entra al menú del profesional, después de «Mi legajo», visible solo con el permiso `documento.presentar` o el legajo vinculado según `/me`.
- Los estados de documento usan los cuatro íconos de línea del sistema con texto; el contraste del amarillo de «Observado» se verifica sobre fondo claro (el oro nunca es texto sobre blanco, regla vigente).
- Los diálogos de revisión atrapan el foco y lo devuelven a la fila; el motivo tiene `aria-describedby` con la explicación de que lo verá el profesional.
- La descarga del CSV no abre pestaña nueva: es un enlace de descarga directo del servidor de Next que reenvía el archivo, con el token del lado del servidor.
- Toda acción de escritura usa el patrón de envío no optimista con `Idempotency-Key` cuando el endpoint lo admite; la interfaz deshabilita el botón mientras hay una mutación en vuelo.

### 16.5 Estrategia de tests agregada

- E2E contra la API simulada de cada historia H-1.20 a H-1.28, en celular y escritorio: presentación, corrección de observado, revisión con los tres resultados, bloqueo de emisión con la lista de faltantes, validación y revocación de formación, orden de exhibición, panel con conteos correctos y bandeja ordenada, exportación con confirmación.
- E2E de permisos: tesorería sin acciones de revisión ni validación; rol sin `profesional.exportar` sin la acción; `/profesional/mi-documentacion` inaccesible para roles del panel.
- Unit: máquina de estados visible (qué acciones se ofrecen por estado y rol), orden de exhibición de formación, textos exactos de los errores del contrato.
- Accesibilidad: axe sin violaciones serias en las pantallas nuevas; foco visible en los diálogos.
- La API simulada incorpora los endpoints nuevos con el estado necesario; los tests aislan datos por tenant ficticio como hoy.

### 16.6 Dependencias, riesgos y preguntas abiertas agregadas

- Depende del almacén de archivos (hoy filesystem del backend; el definitivo en la nube es PA-0.15) y del ingreso con Google (etapa 0, sección 16).
- Riesgo: la lista exacta de los 15 documentos y cuáles son obligatorios no está confirmada (PA-1.13). Mitigación: el circuito se implementa genérico por tipo; los tipos se cargan como datos cuando el Colegio confirme.
- Riesgo: credenciales impresas antes de fin de año (PA-1.12) con dominio de prueba. Mitigación: el aviso del ADR 0008 y la puerta del backend que impide credenciales reales sin dominio propio.
- PA-1.15: si tesorería ve el panel de inicio y la exportación. Hasta cerrarse, no los ve.
- PA-1.14: contenido exacto de la credencial. El formato visual no cambia con esta actualización.

### 16.7 Tareas agregadas

| Tarea  | Qué incluye                                                                                                                    | Terminado cuando                                          |
| ------ | ------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------- |
| T-1.21 | Construir `/profesional/mi-documentacion` con presentación, estados y corrección de observados.                                | H-1.20 y H-1.21 verdes.                                   |
| T-1.22 | Sumar el circuito de revisión a la pestaña «Documentación» de la ficha, con motivos y confirmaciones.                          | H-1.22 y H-1.23 verdes.                                   |
| T-1.23 | Implementar el bloqueo de emisión `DOCUMENTACION_INCOMPLETA` con la lista enlazada de faltantes.                               | H-1.24 verde.                                             |
| T-1.24 | Sumar validación y revocación de formación con respaldo aprobado, orden de exhibición y aviso de pérdida.                      | H-1.25 y H-1.26 verdes.                                   |
| T-1.25 | Construir el panel de inicio para `panel.leer` con conteos, bandeja de documentación faltante y actividad reciente minimizada. | H-1.27 verde; tesorería sin tarjetas.                     |
| T-1.26 | Implementar «Exportar CSV» con confirmación, descarga por el servidor y aviso de registro.                                     | H-1.28 verde.                                             |
| T-1.27 | Integrar el aviso de credenciales de prueba del ADR 0008 en emisión, credenciales del panel y mi credencial.                   | Texto visible en las tres superficies; test de contenido. |
| T-1.28 | Extender la API simulada con los endpoints de documentos propios, revisión, validación de formación, panel y exportación.      | Los e2e nuevos corren sin tocar el backend real.          |
| T-1.29 | Actualizar matriz de rutas y mapa del sitio al implementar cada ruta, en el mismo cambio que `e2e/matriz-rutas-roles.ts`.      | Matriz operativa y documento alineados.                   |
