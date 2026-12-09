# Etapa 6 — Comisión por uso del sistema

> **Planificada — no implementar hasta su aprobación (~1 año).**

Estado: planificada, sin implementar. Fecha: 2026-12-08.
2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.

Etapa resumida: [etapa resumida](../etapas/06-comision-por-uso.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-6-comision-por-uso.md).

## 1. Qué es esta etapa

Decisión del responsable (2026-12-08): lo que queda para unos 12 meses después de la puesta en marcha es el cobro al que tiene derecho el desarrollador por el uso del sistema, es decir, la comisión comercial por el servicio. Las cuotas que pagan los asociados se siguen registrando en la [etapa 5](etapa-5-gestion-economica.md).

Este documento es solo un plan. No hay pantallas, rutas, fixtures, mocks, tests ni tareas de implementación.

## 2. Respuestas del responsable (2026-12-08)

- **PA-6.1 resuelta (P-43).** «Uso» es el cobro de una cuota por asociado para poder usar el sistema: una suscripción de plataforma por asociado activo. Se replica a los usuarios de otras instituciones que usen el sistema, es decir, a los asociados de cada tenant.
- **PA-6.2 resuelta (P-44).** El reporte entre instituciones lo consulta solo el responsable, como administrador de la plataforma. Nunca lo ven los usuarios de un tenant (presidencia, tesorería, secretaría, profesionales).
- **PA-6.3 resuelta.** Un usuario activo es cada usuario que tiene acceso al sistema y está validado por la institución a la que pertenece.
- **PA-6.4 resuelta.** El período de facturación se fija en un contrato semestral o anual entre el responsable y cada institución. El contrato deja muy claro y de manera detallada el monto que se pagará mensualmente por cada asociado de la institución. La facturación es mensual, bajo ese contrato.
- **PA-6.5 resuelta.** El medio de cobro es Mercado Pago, con destino a la cuenta del responsable. La integración se configura más adelante.
- **PA-6.7 resuelta.** La institución tiene que poder ver los contratos y las facturas que va a pagar mes a mes, con el detalle de cada asociado por el que paga.
- **PA-6.6 resuelta.** Al administrador de la plataforma se lo identifica con roles en la base de datos: una tabla de roles de plataforma sin tenant, fuera de las membresías de tenant (backend, sección 3.1).
- **PA-6.8 resuelta.** Las acciones del administrador de la plataforma se auditan igual que las de todos los roles, en una tabla de auditoría de plataforma aparte, con la misma estructura que `auditoria` (backend, sección 3.3).
- **Validación del registro (2026-12-08).** La validación del registro de un usuario la hace un administrador o un secretario/encargado de la institución. Solo los usuarios validados así cuentan como activos (sección 3.1).
- **Momento del conteo (2026-12-08).** Los asociados activos se cuentan siempre dentro de la primera semana de cada mes, con el estado en el momento del conteo (sección 3.3).
- **Visibilidad (2026-12-08).** Presidencia y secretaría también ven los contratos y las facturas de su institución, en solo lectura, además de tesorería. Toda consulta queda auditada (sección 4).

- **Visibilidad del administrador de la institución (2026-12-08).** El responsable confirmó que `administrador_institucion` (planificado) también ve los contratos y las facturas de su institución, en solo lectura y auditado igual que los demás roles (sección 4).
- **Solicitudes de alta de socios (2026-12-08).** `administrador_institucion` pide agregar nuevos socios al sistema o al contrato, y `administrador_plataforma` aprueba o rechaza, siempre respetando las fechas acordadas. La institución valida la cuenta, y solo cuentan como activos los socios con una solicitud de alta aprobada, una validación vigente y acceso (sección 3.1).
- **Altas fuera de fecha y día de corte (2026-12-08).** Una solicitud de alta se puede enviar en cualquier momento, y el socio obtiene acceso apenas el administrador de la plataforma la aprueba. Si la aprobación es hasta el día 15 del mes inclusive, se cobra un mes completo como línea extra «Alta extraordinaria» en la factura siguiente; si es después del día 15, la facturación empieza recién con el conteo mensual siguiente. Esta regla tiene que figurar en el contrato: campo configurable del backend `dia_corte_altas`, por defecto 15.

- **Personal administrativo (2026-12-08).** El personal administrativo no es necesariamente un socio activo; `administrador_institucion` lo designa directamente, sin solicitud de alta ni aprobación de plataforma. No cuenta ni se factura, salvo que la persona también sea socia (sección 3.1).

Con esto quedan resueltas PA-6.1 a PA-6.8. En este repositorio, P-45 agrupa las preguntas de la etapa 6 y queda resuelta (ver sección 9).

## 3. Alcance funcional previsto

### 3.1 Usuario activo

- Un usuario activo es cada usuario que tiene acceso al sistema y está validado por la institución a la que pertenece.
- **Quién valida (2026-12-08):** un administrador o un secretario/encargado de la institución.
  - **Secretario/encargado:** es el rol `secretaria`, que ya existe.
  - **Administrador de la institución:** no hay un rol de administrador dentro del tenant. El backend lo agrega como rol planificado `administrador_institucion`, distinto de `administrador_plataforma`.
- **Registro de la validación:** el backend guarda quién validó, con qué rol y cuándo, con historial. Es un registro separado de la habilitación del legajo de la etapa 1, porque la habilitación es del ejercicio profesional y del padrón, y la validación es del uso del sistema por una cuenta, que puede no tener legajo.
- **Quién cuenta (decidido el 2026-12-08):** la institución valida la cuenta, y solo cuentan como activos los socios que tienen una solicitud de alta aprobada y una validación vigente, además de acceso al sistema. La unidad de conteo es el usuario.
- **Solicitudes de alta de socios:** `administrador_institucion` las envía, en cualquier momento, y `administrador_plataforma` las aprueba o rechaza. Son un control distinto de la validación: la solicitud decide si el socio se incorpora a la plataforma; la validación decide si su cuenta está habilitada para usarla.
- **Altas fuera de fecha:** si la aprobación es hasta el día de corte del contrato inclusive (`dia_corte_altas`, por defecto 15), se cobra un mes completo como línea «Alta extraordinaria» en la factura siguiente; si es después, el socio se factura desde el conteo mensual siguiente. Si la aprobación ocurre entre el día 1 y el día 7, antes de la corrida de ese mes, se confirma al aprobar la etapa que no se agregue la línea extra, para no cobrar dos veces.
- **Personal administrativo (resuelto el 2026-12-08):** el personal administrativo de una institución no es necesariamente un socio activo. `administrador_institucion` lo designa directamente: asignar un rol de personal, como `secretaria` o `tesoreria`, no requiere solicitud de alta ni aprobación del administrador de la plataforma. Las cuentas de personal no cuentan como socios activos y no se facturan. Si una persona del personal también es socia, pasa por la solicitud de alta normal y se factura como cualquier socio.
- **Socio activo:** socio de la institución con acceso al sistema, validación vigente y solicitud de alta aprobada. Es lo que se cuenta y se factura.

### 3.2 Contrato de plataforma

- El responsable firma con cada institución un contrato semestral o anual.
- El contrato deja muy claro y de manera detallada el monto mensual por cada asociado. En las pantallas, ese monto es un dato configurable que llega desde la API. Este repositorio no guarda ni muestra ningún valor.
- **Cláusula de altas fuera de fecha (2026-12-08):** el contrato tiene que dejar escrita la regla de corte de las altas (día de corte configurable en el backend, por defecto 15). El detalle del contrato la muestra como texto.
- Solo el administrador de la plataforma crea y edita contratos. La institución los ve en solo lectura.

### 3.3 Facturación mensual

- Bajo el contrato vigente, cada mes se emite una factura de plataforma por institución.
- Cada factura tiene una línea por cada asociado activo del mes: una foto de qué asociados estaban activos ese mes. Si después cambia el acceso o la validación de un asociado, la factura ya emitida no cambia.
- Solo el administrador de la plataforma crea y edita facturas. La institución las ve en solo lectura.
- **Momento de la foto (decidido el 2026-12-08):** los asociados activos se cuentan siempre dentro de la primera semana de cada mes. Hay una corrida de conteo entre el día 1 y el día 7, en la zona horaria de la institución, y cuenta el estado en el momento de la corrida.
  - Un usuario que obtiene acceso o es validado después de la corrida entra en la factura del mes siguiente, si sigue activo.
  - Un usuario que pierde el acceso o cuya validación se revoca después de la corrida sigue en la factura de ese mes.
  - En el detalle de la factura, la institución ve la fecha del conteo.

### 3.4 Diferencia con las cuotas del Colegio (etapa 5)

| Tema             | Cuotas del Colegio (etapa 5)                | Comisión por uso (etapa 6, planificada)                                                                                                         |
| ---------------- | ------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Quién paga       | El asociado, al Colegio                     | El tenant (por ejemplo, el Colegio), al desarrollador de la plataforma                                                                          |
| Por qué concepto | La cuota social o profesional del Colegio   | El derecho a usar el sistema, por asociado activo                                                                                               |
| Instrumento      | Registro de cuota por matriculado y período | Contrato semestral o anual y facturas mensuales de plataforma                                                                                   |
| Quién registra   | Tesorería del tenant                        | Solo el administrador de la plataforma                                                                                                          |
| Quién ve         | Tesorería del tenant                        | El administrador de la plataforma; presidencia, secretaría, tesorería y administrador de la institución del tenant, solo lo suyo (solo lectura) |

Las dos cosas usan la palabra «cuota» en el lenguaje cotidiano. Para evitar confusión, la etapa 6 se llama «comisión por uso». Registrar una no crea ni modifica la otra. Las pantallas de cuotas de la etapa 5 no cambian.

### 3.5 Encaje en el modelo multi-tenant

- Cada institución es un tenant y firma su propio contrato con el responsable. La comisión se aplica igual al Colegio de Podólogos y a cualquier otra institución que use la plataforma.
- Cada institución solo ve sus propios contratos y facturas.

## 4. Acceso

- **Reporte entre instituciones:** solo el administrador de la plataforma. El frontend del Colegio no muestra enlaces, menús ni rutas hacia ese reporte. El administrador de la plataforma se identifica con roles en la base de datos (PA-6.6): tabla de roles de plataforma, fuera de las membresías de tenant. Si ese reporte usa esta interfaz o una propia de la plataforma se decide al aprobar la etapa.
- **Contratos y facturas de la propia institución (decidido el 2026-12-08):** los ven `presidencia`, `secretaria` y `tesoreria`, en solo lectura. Antes se proponía solo `tesoreria`.
- **Ampliado el 2026-12-08:** el responsable confirmó que `administrador_institucion` (planificado) también los ve, en solo lectura y auditado igual que los demás roles. Las páginas exigen `requerirRol(["presidencia", "secretaria", "tesoreria", "administrador_institucion"])` en el servidor.
- **Validación del registro de usuarios:** `secretaria` y el rol planificado `administrador_institucion`.
- Los roles que ven contratos y facturas solo leen: no crean, editan, anulan ni pagan desde estas pantallas mientras no se configure Mercado Pago.
- `profesional`, `paciente` y el público no ven estas pantallas. Si intentan abrirlas, reciben el aviso de sin permiso. La respuesta no revela si el recurso existe.
- **Auditoría:** toda consulta a contratos y facturas queda registrada en el backend, también las de solo lectura, sin valores de arancel. Las lecturas de los roles de la institución van a la auditoría de su institución; las acciones del administrador de la plataforma, a la auditoría de plataforma (PA-6.8).

| Acción                                                                      | `administrador_plataforma` | `administrador_institucion` (planificado) | `presidencia` | `secretaria` | `tesoreria` | `profesional`, `paciente` | Público |
| --------------------------------------------------------------------------- | -------------------------- | ----------------------------------------- | ------------- | ------------ | ----------- | ------------------------- | ------- |
| Crear y editar contratos y facturas de plataforma                           | Sí                         | No                                        | No            | No           | No          | No                        | No      |
| Ver el reporte entre instituciones                                          | Sí                         | No                                        | No            | No           | No          | No                        | No      |
| Ver contratos de su institución (solo lectura)                              | Sí                         | Sí                                        | Sí            | Sí           | Sí          | No                        | No      |
| Ver facturas mensuales de su institución y sus líneas                       | Sí                         | Sí                                        | Sí            | Sí           | Sí          | No                        | No      |
| Crear o anular una solicitud de alta de socio                               | No                         | Sí                                        | No            | No           | No          | No                        | No      |
| Aprobar o rechazar una solicitud de alta de socio                           | Sí                         | No                                        | No            | No           | No          | No                        | No      |
| Designar o quitar roles de personal (por ejemplo `secretaria`, `tesoreria`) | No                         | Sí                                        | No            | No           | No          | No                        | No      |

## 5. Pantallas de la institución (planificadas)

Las pantallas de contratos y facturas son de solo lectura, para `presidencia`, `secretaria`, `tesoreria` y `administrador_institucion` (`requerirRol(["presidencia", "secretaria", "tesoreria", "administrador_institucion"])` en el servidor), y muestran solo datos de su institución. Siguen el [sistema de diseño](../sistema-de-diseno.md): paleta del Colegio (verde `#0B5D3B`, verde oscuro `#06402A`, oro `#C9A24A` solo en filetes y detalles), Atkinson Hyperlegible, cuerpo de 18px, objetivos táctiles de 48px y WCAG 2.2 AA. Los estados nunca se comunican solo con color: siempre hay texto.

Ninguna pantalla se construye ahora. Las rutas son propuestas.

### Contratos — lista

- **Ruta y grupo:** `/panel/uso-del-sistema/contratos`, grupo `(panel)` (propuesta)
- **Propósito:** ver los contratos de plataforma de la institución con el responsable.
- **Quién:** `presidencia`, `secretaria`, `tesoreria` y `administrador_institucion`, solo lectura. `profesional` y `paciente` no acceden.
- **Auditoría:** cada vista queda registrada en el backend.
- **Componentes:** `Table` desde md, tarjetas en mobile, `Badge` textual para vigencia y estado, `Empty`, `Skeleton`.
- **Datos:** contratos de plataforma del tenant (planificados en el backend): tipo de vigencia (semestral o anual), fecha de inicio, fecha de fin, monto mensual por asociado (tal como lo devuelve la API) y estado.
- **Estados:**
  - Cargando: skeleton con la forma de las filas de contrato; no un spinner solo.
  - Vacío: «Todavía no hay contratos de uso del sistema cargados.»
  - Error: «No pudimos cargar los contratos. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: vigencia, fechas y estado en texto; el monto mensual por asociado se muestra solo como lo devuelve la API.
- **Responsive:** Mobile: tarjetas apiladas; md: tabla; lg: tabla amplia.
- **Caché:** Sin caché; `private, no-store`.

### Contratos — detalle

- **Ruta y grupo:** `/panel/uso-del-sistema/contratos/[contratoId]`, grupo `(panel)` (propuesta)
- **Propósito:** ver el detalle de un contrato: vigencia, tipo, monto mensual por asociado, regla de corte de las altas fuera de fecha (día de corte configurable en el backend, por defecto 15) y las facturas mensuales emitidas bajo ese contrato.
- **Quién:** `presidencia`, `secretaria`, `tesoreria` y `administrador_institucion`, solo lectura.
- **Auditoría:** cada vista queda registrada en el backend.
- **Componentes:** `Card` con los datos del contrato, encabezado verde oscuro con filete oro, lista de facturas del contrato con enlace a cada una, `Badge` textual.
- **Datos:** contrato de plataforma y sus facturas mensuales (planificados en el backend).
- **Estados:**
  - Cargando: skeleton con la forma de la tarjeta del contrato y de la lista de facturas.
  - Vacío: «Este contrato todavía no tiene facturas mensuales.»
  - Error: «No pudimos cargar el contrato. Revise su conexión e intente de nuevo.» con botón «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: datos del contrato y facturas ordenadas del mes más reciente al más antiguo.
- **Acciones y feedback:** enlace «Ver factura» por cada mes; volver a la lista con un enlace visible.
- **Responsive:** Mobile: una columna; lg: datos del contrato al costado de la lista de facturas.
- **Caché:** Sin caché; `private, no-store`.

### Facturas mensuales — lista

- **Ruta y grupo:** `/panel/uso-del-sistema/facturas`, grupo `(panel)` (propuesta)
- **Propósito:** ver las facturas mensuales que la institución va a pagar.
- **Quién:** `presidencia`, `secretaria`, `tesoreria` y `administrador_institucion`, solo lectura.
- **Auditoría:** cada vista queda registrada en el backend.
- **Componentes:** `Table` desde md, tarjetas en mobile, filtro por año o contrato, `Badge` textual para el estado de pago, `Empty`.
- **Datos:** facturas de plataforma del tenant (planificadas en el backend): mes, contrato, cantidad de asociados activos, total (tal como lo devuelve la API) y estado de pago.
- **Estados:**
  - Cargando: skeleton con la forma del filtro y de las filas de factura.
  - Vacío: «Todavía no hay facturas mensuales para el período elegido.»
  - Error: «No pudimos cargar las facturas. Revise su conexión e intente de nuevo.» con botón «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: mes, cantidad de asociados activos, total y estado de pago en texto (por ejemplo «Pendiente», «Pagada»).
- **Responsive:** Mobile: tarjetas; md: tabla.
- **Caché:** Sin caché; `private, no-store`.

### Facturas mensuales — detalle con líneas por asociado

- **Ruta y grupo:** `/panel/uso-del-sistema/facturas/[facturaId]`, grupo `(panel)` (propuesta)
- **Propósito:** ver el detalle de una factura mensual: contrato, mes, estado de pago y una línea por cada asociado por el que la institución paga ese mes.
- **Quién:** `presidencia`, `secretaria`, `tesoreria` y `administrador_institucion`, solo lectura.
- **Auditoría:** cada vista queda registrada en el backend.
- **Componentes:** `Card` de resumen (mes, contrato, vigencia, fecha del conteo, cantidad de asociados, total, estado de pago), `Table` de líneas desde md, tarjetas en mobile, búsqueda local por nombre o matrícula, `Badge` textual.
- **Datos:** factura de plataforma con sus líneas (planificadas en el backend). Cada línea: asociado activo (nombre y, si corresponde, matrícula) y monto mensual por asociado del contrato (tal como lo devuelve la API). Las líneas son la foto de los asociados activos tomada en la corrida de conteo de los días 1 a 7 del mes. Además puede haber líneas «Alta extraordinaria», por altas aprobadas hasta el día de corte del contrato: se distinguen con una etiqueta de texto «Alta extraordinaria», separadas de las líneas del conteo.
- **Estados:**
  - Cargando: skeleton con la forma del resumen y de las líneas por asociado.
  - Vacío: «Esta factura no tiene asociados activos registrados.»
  - Error: «No pudimos cargar la factura. Revise su conexión e intente de nuevo.» con botón «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: resumen arriba y líneas por asociado abajo, números alineados a la derecha con `tabular-nums`.
- **Acciones y feedback:** solo lectura. Cuando se configure Mercado Pago, se define si hay una acción para pagar; hoy no se especifica.
- **Privacidad:** las líneas muestran nombre y matrícula; nunca DNI, contacto ni datos clínicos. Las pruebas usan datos ficticios.
- **Responsive:** Mobile: tarjetas por asociado; md: tabla; lg: resumen al costado.
- **Caché:** Sin caché; `private, no-store`.

### Solicitudes de alta de socios — lista (administrador de la institución)

- **Ruta y grupo:** `/panel/uso-del-sistema/solicitudes`, grupo `(panel)` (propuesta)
- **Propósito:** ver las solicitudes de alta de socios de la institución y su estado.
- **Quién:** `administrador_institucion` (`requerirRol(["administrador_institucion"])` en el servidor). Los demás roles del tenant no acceden; el administrador de la plataforma las ve desde su panel.
- **Auditoría:** cada vista queda registrada en el backend.
- **Componentes:** `Table` desde md, tarjetas en mobile, filtro por estado, `Badge` textual («Pendiente», «Aprobada», «Rechazada», «Anulada»), `Button` «Nueva solicitud», `Empty`.
- **Datos:** solicitudes de alta de socios del tenant (planificadas en el backend): socio pedido, fecha de la solicitud, estado, fecha de resolución, motivo si fue rechazada y cómo se factura (línea «Alta extraordinaria» o desde el conteo siguiente).
- **Estados:**
  - Cargando: skeleton con la forma del filtro y de las filas de solicitud.
  - Vacío: «Todavía no hay solicitudes de alta de socios.» con el botón «Nueva solicitud».
  - Error: «No pudimos cargar las solicitudes. Revise su conexión e intente de nuevo.» con botón «Reintentar».
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: socio, fecha, estado en texto y, si corresponde, motivo y forma de facturación.
- **Acciones y feedback:** «Nueva solicitud»; «Anular» solo en solicitudes pendientes, con confirmación.
- **Responsive:** Mobile: tarjetas; md: tabla.
- **Caché:** Sin caché; `private, no-store`.

### Solicitudes de alta de socios — formulario

- **Ruta y grupo:** `/panel/uso-del-sistema/solicitudes/nueva`, grupo `(panel)` (propuesta)
- **Propósito:** pedir el alta de un socio nuevo en el sistema o el contrato.
- **Quién:** `administrador_institucion`.
- **Componentes:** formulario con `Label` visible, selector del socio (búsqueda por nombre o matrícula entre los usuarios de la institución), campo opcional de observación, `Button` «Enviar solicitud», `AlertDialog` de confirmación.
- **Datos:** envía la solicitud al backend (planificado). No pide montos.
- **Aviso:** texto visible que explica la regla de corte del contrato: «Si la plataforma aprueba la solicitud hasta el día de corte, se cobra un mes completo como alta extraordinaria en la factura siguiente. Si la aprueba después, se factura desde el conteo del mes siguiente.» El día de corte se muestra como lo devuelve la API.
- **Estados:**
  - Cargando: skeleton con la forma del formulario.
  - Error: «No pudimos enviar la solicitud. Revise los datos e intente de nuevo.»
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: «Solicitud enviada. Queda pendiente de aprobación por la plataforma.» y vuelve a la lista.
- **Acciones y feedback:** doble envío evitado deshabilitando el botón durante el pedido.
- **Responsive:** una columna en mobile; formulario acotado en lg.
- **Caché:** Sin caché.

### Personal administrativo — designación (administrador de la institución)

- **Ruta y grupo:** `/panel/uso-del-sistema/personal`, grupo `(panel)` (propuesta)
- **Propósito:** designar o quitar roles de personal de la institución, por ejemplo `secretaria` o `tesoreria`.
- **Quién:** `administrador_institucion` (`requerirRol(["administrador_institucion"])` en el servidor).
- **Auditoría:** cada designación o retiro queda en la auditoría de la institución en el backend.
- **Componentes:** `Table` de usuarios de la institución con sus roles, selector de rol de personal, `Button` «Designar» y «Quitar», `AlertDialog` de confirmación, `Badge` textual si la persona también es socia.
- **Datos:** usuarios y roles del tenant (planificado en el backend). No pide solicitud de alta ni aprobación de plataforma.
- **Aviso:** texto visible: «El personal administrativo no se factura como socio. Si la persona también es socia, pida su alta de socio con una solicitud.»
- **Estados:**
  - Cargando: skeleton con la forma de la tabla de usuarios.
  - Vacío: «Todavía no hay personal designado.»
  - Error: «No pudimos guardar el cambio. Intente de nuevo.»
  - Sin permiso: «No tiene permiso para ver esta sección.»
  - Éxito: «Personal actualizado.»
- **Responsive:** Mobile: tarjetas; md: tabla.
- **Caché:** Sin caché; `private, no-store`.

### Panel de administración de la plataforma — revisión de solicitudes (planificada)

- **Ruta y grupo:** zona aparte del panel de cada tenant (propuesta)
- **Propósito:** que el administrador de la plataforma apruebe o rechace las solicitudes de alta de socios de todas las instituciones.
- **Quién:** solo `administrador_plataforma`.
- **Componentes:** `Table` con institución, socio, fecha de la solicitud y estado; `Button` «Aprobar» y «Rechazar»; motivo obligatorio al rechazar.
- **Datos:** solicitudes de alta de socios (planificadas en el backend). Al aprobar, el backend aplica la regla de corte del contrato.
- **Estados:**
  - Cargando: skeleton con la forma de las filas.
  - Vacío: «No hay solicitudes pendientes.»
  - Error: «No pudimos cargar las solicitudes. Intente de nuevo.»
  - Sin permiso: cualquier usuario de un tenant recibe el aviso de sin permiso.
- **Auditoría:** cada aprobación o rechazo queda en la auditoría de plataforma del backend.
- **Caché:** Sin caché; `private, no-store`.

## 6. Medio de cobro: Mercado Pago (planificado)

- El medio de cobro es Mercado Pago, con destino a la cuenta del responsable. La integración se configura más adelante.
- El frontend no guarda credenciales de Mercado Pago. Si más adelante hay un pago desde estas pantallas, lo inicia el backend; las credenciales viven solo en variables de entorno del backend.
- El estado de pago de cada factura se muestra en texto, tal como lo devuelve la API.

## 7. Condiciones para empezar

1. Aprobación explícita del responsable y del Colegio.
2. La [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-6-comision-por-uso.md) aprobada.
3. Una spec completa con historias, criterios y pantallas, escrita en ese momento.

## 8. Fuera de alcance

- Las cuotas de los asociados: se registran en la etapa 5 y sus pantallas no cambian.
- Cualquier pantalla, ruta o dato nuevo antes de la aprobación.
- Configurar la integración con Mercado Pago.
- Porcentajes, importes, precios y condiciones contractuales.

## 9. Preguntas abiertas

- PA-6.1 a PA-6.8: resueltas (ver sección 2).
- P-45: resuelta el 2026-12-08. Ver [preguntas abiertas](../preguntas-abiertas.md).
