# Etapa 5 — Gestión económica

Estado: spec, sin implementar. Fecha: 2026-12-08.

Etapa resumida: [etapa resumida](../etapas/05-gestion-economica.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-5-gestion-economica.md). Roadmap del backend: [roadmap del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/roadmap/etapa-5-gestion-economica.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Objetivo y alcance

Permitir a tesorería registrar ingresos y gastos, consultar el estado de fondos y revisar el estado de cuotas de cada matriculado, sin que este repositorio defina aranceles ni importes.

CA-5.3 se cumple con validación en el entorno del Colegio y una prueba de aceptación fuera de git. Los e2e del repo usan solo datos ficticios.

**Contrato objetivo de la etapa.** Es `openapi/v1.yaml` más los cambios propuestos en la spec del backend, etapa 5. Toda la operación es solo de `tesoreria`. Los movimientos usan `Idempotency-Key` requerida; el resumen exige `desde` y `hasta`; las cuotas ya traen `profesional { id, nombreCompleto, matricula }`, por lo que el frontend no cruza con legajos.

## 2. Dentro y fuera de alcance

**Dentro.** `/panel/finanzas` con secciones Resumen, Movimientos y Cuotas controladas por `?seccion=`; registro de ingreso/gasto; consulta de estado de fondos; consulta, alta y cambio de estado/monto de cuotas.

**Fuera.** Cobro en línea y pasarela de pago; definición de aranceles, cuotas o importes; editar o borrar movimientos; vista del profesional sobre su cuota; exportar a planilla; gráficos por período mientras no existan agregados en contrato. La corrección por contra-asiento es pregunta del backend.

## 3. Roles

| Rol                  | Movimientos y fondos | Cuotas                                 |
| -------------------- | -------------------- | -------------------------------------- |
| `tesoreria`          | Sí                   | Sí                                     |
| `presidencia`        | No                   | No                                     |
| `secretaria`         | No                   | No                                     |
| `profesional`        | No en esta etapa     | Propia: pregunta del backend, sin ruta |
| Público / `paciente` | No                   | No                                     |

La guardia actual del esqueleto no distingue tesorería del resto.
2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.
En esta etapa la página exige `requerirRol(['tesoreria'])` en servidor porque las políticas objetivo del backend son restrictivas para ese solo rol.

## 4. Historias de usuario

### H-5.1 — registrar un ingreso

Trazabilidad: CA-5.1. Pantalla o pieza: /panel/finanzas — movimientos.

- **Dado** tesorería ingresó a finanzas
- **Cuando** elige ingreso, completa concepto, importe ficticio y fecha, y confirma usando el locator accesible `getByRole('button', { name: 'Registrar ingreso' })`.
- **Y** la API simulada responde 201 en `POST /v1/finanzas/movimientos` (`createMovimiento`, DTO `MovimientoAlta`, `Idempotency-Key` requerida) con `{ id: '<uuid>', tipo: 'ingreso', concepto: '<concepto>', monto: '<importe canonico>', fecha: '<fecha>', registradoEn: '<fecha>' }`; si falta la clave responde `428 IDEMPOTENCIA_REQUERIDA`.
- **Entonces** antes se ve el resumen «Va a registrar un ingreso» y después el ingreso aparece en la lista con «Movimiento registrado».
- Test e2e: `e2e/etapa-5/movimientos.spec.ts › «registra un ingreso con confirmación»`.

### H-5.2 — registrar un gasto

Trazabilidad: CA-5.1. Pantalla o pieza: /panel/finanzas — movimientos.

- **Dado** tesorería ingresó a finanzas
- **Cuando** elige gasto y confirma el resumen usando el locator accesible `getByRole('button', { name: 'Registrar gasto' })`.
- **Y** la API simulada responde 201 en `createMovimiento` con `{ id: '<uuid>', tipo: 'gasto', concepto: '<concepto>', monto: '<importe canonico>', fecha: '<fecha>', registradoEn: '<fecha>' }` ficticio.
- **Entonces** se muestra el gasto en la lista con signo visual acompañado de texto y no se puede editar ni borrar; las correcciones quedan detrás de PA-5.1 como contra-asiento.
- Test e2e: `e2e/etapa-5/movimientos.spec.ts › «registra un gasto con confirmación»`.

### H-5.3 — ver el estado de los fondos

Trazabilidad: CA-5.1. Pantalla o pieza: /panel/finanzas — resumen.

- **Dado** la API tiene movimientos ficticios
- **Cuando** tesorería abre la sección resumen usando el locator accesible `getByRole('tab', { name: 'Resumen' })`.
- **Y** la API simulada responde 200 en `GET /v1/finanzas/resumen?desde=<fecha>&hasta=<fecha>` (`getResumenFondos`) con `{ desde: '<fecha>', hasta: '<fecha>', totalIngresos: '<importe canonico>', totalGastos: '<importe canonico>', saldo: '<importe con signo>', saldoAcumulado: '<importe con signo>' }`.
- **Entonces** el selector de período usa «Este mes» por defecto y las cifras muestran signo y palabra — «saldo positivo» o «saldo negativo» — no solo color.
- Test e2e: `e2e/etapa-5/resumen.spec.ts › «muestra ingresos gastos y diferencia»`.

### H-5.4 — consultar movimientos con filtros

Trazabilidad: CA-5.1. Pantalla o pieza: /panel/finanzas — movimientos.

- **Dado** existen movimientos ficticios
- **Cuando** tesorería aplica tipo y fecha usando el locator accesible `getByRole('button', { name: 'Aplicar filtros' })`.
- **Y** la API simulada responde 200 en `GET /v1/finanzas/movimientos` (`listMovimientos`) con `{ datos: [{ id: '<uuid>', tipo: 'ingreso', concepto: '<concepto>', monto: '<importe canonico>', fecha: '<fecha>', registradoEn: '<fecha>' }], siguienteCursor: null }`.
- **Entonces** los filtros quedan en la URL, el cursor no, y «Cargar más» aparece solo si hay `siguienteCursor`.
- Test e2e: `e2e/etapa-5/movimientos.spec.ts › «filtra movimientos por tipo y fecha»`.

### H-5.5 — ver la cuota de cada matriculado

Trazabilidad: CA-5.2. Pantalla o pieza: /panel/finanzas — cuotas.

- **Dado** tesorería abre cuotas
- **Cuando** consulta la lista de matriculados usando el locator accesible `getByRole('tab', { name: 'Cuotas' })`.
- **Y** la API simulada responde 200 en `GET /v1/finanzas/cuotas` (`listCuotas`) con `{ datos: [{ id: '<uuid>', profesional: { id: '<uuid>', nombreCompleto: 'Ana Ejemplo', matricula: 'MP-0000' }, periodo: '<periodo>', estado: 'pendiente', monto: null, actualizadaEn: '<fecha>' }], siguienteCursor: null }`.
- **Entonces** cada fila muestra matriculado y estado en texto: «Pagada», «Pendiente» o «Sin importe cargado» cuando `monto` es null; no se usa «al día», «con deuda» ni «sin dato».
- Test e2e: `e2e/etapa-5/cuotas.spec.ts › «muestra cuotas pagadas pendientes o sin importe»`.

### H-5.6 — bloquear finanzas a roles sin permiso

Trazabilidad: CA-5.1. Pantalla o pieza: /panel/finanzas.

- **Dado** una persona autenticada no tiene rol `tesoreria`
- **Cuando** abre `/panel/finanzas`.
- **Y** la API simulada responde 403 en `GET /v1/finanzas/resumen` con problem+json `codigo: 'SIN_PERMISO'`.
- **Entonces** se ve la pantalla de sin permiso y ningún movimiento ni cifra en el HTML. La aserción accesible principal es `getByRole('heading', { name: 'No tiene permiso para ver esto' })`.
- Test e2e: `e2e/etapa-5/guardias.spec.ts › «rol sin permiso no ve finanzas»`.

### H-5.7 — validar con datos reales en el entorno del Colegio

Trazabilidad: CA-5.3. Pantalla o pieza: aceptación fuera del repositorio.

- **Dado** la etapa está lista para aceptación
- **Cuando** se revisa el checklist fuera de git y se corre el e2e del repo.
- **Y** la API simulada responde 200/201 con cuerpos ficticios que usan importes de relleno sin significado; nunca valores reales ni cuotas concretas del Colegio.
- **Entonces** ningún fixture del repo contiene datos reales; la validación con datos reales queda documentada en la prueba de aceptación fuera de git. La aserción accesible principal es `getByRole('heading', { name: 'Finanzas' })`.
- Test e2e: `e2e/etapa-5/aceptacion.spec.ts › «usa solo datos ficticios en el repositorio»`.

### H-5.8 — registrar la cuota de un período

Trazabilidad: CA-5.2. Pantalla o pieza: /panel/finanzas — cuotas.

- **Dado** tesorería necesita cargar una cuota ficticia para un profesional y período
- **Cuando** completa profesional, período e importe ficticio usando el locator accesible `getByRole('button', { name: 'Registrar cuota' })`.
- **Y** la API simulada responde 201 en `POST /v1/finanzas/cuotas` (`createCuota`, DTO `CuotaAlta`, `Idempotency-Key` opcional) con `Cuota` ficticia; si ya existe responde `409 CUOTA_EXISTENTE`.
- **Entonces** la cuota aparece como «Pendiente» o «Pagada» según lo enviado, y el conflicto se traduce a «Ya existe una cuota para ese profesional y período».
- Test e2e: `e2e/etapa-5/cuotas.spec.ts › «registra una cuota de un período»`.

### H-5.9 — marcar una cuota como pagada

Trazabilidad: CA-5.2. Pantalla o pieza: /panel/finanzas — cuotas.

- **Dado** existe una cuota ficticia pendiente
- **Cuando** tesorería confirma el pago usando el locator accesible `getByRole('button', { name: 'Marcar pagada' })`.
- **Y** la API simulada responde 200 en `PATCH /v1/finanzas/cuotas/{cuotaId}` (`updateCuota`, DTO `CuotaCambios`, `Idempotency-Key` opcional) con `estado: 'pagada'` y el mismo importe.
- **Entonces** la fila cambia a «Pagada» en texto y queda `actualizadaEn` visible en formato de fecha.
- Test e2e: `e2e/etapa-5/cuotas.spec.ts › «marca una cuota como pagada»`.

## 5. Reglas de negocio visibles en la UI

- **RN-5.1.** `monto` es texto decimal. Se valida con la regex `^\d+([.,]\d{1,2})?$`, se normaliza la coma a punto antes de enviar y se muestra con `Intl.NumberFormat('es-AR', { minimumFractionDigits: 2 })` más la moneda que indique la API.
- **RN-5.2.** El frontend no suma ni resta montos: el estado de fondos viene de `/v1/finanzas/resumen`.
- **RN-5.3.** Un movimiento registrado no se edita ni se borra desde la UI.
- **RN-5.4.** Registrar pide confirmación con un resumen: «Va a registrar un gasto de <monto> por <concepto> con fecha …», porque no se puede deshacer.
- **RN-5.5.** Una cuota con `monto` nulo se muestra «Sin importe cargado», nunca «0». Los estados visibles son «Pagada» y «Pendiente».
- **RN-5.6.** No se escriben importes reales en documentación, fixtures ni capturas. Los fixtures usan valores decimales textuales de relleno, marcados como sin significado y sin correspondencia con una cuota o arancel.
- **RN-5.7.** La moneda viene de la API cuando se defina; mientras tanto no se imprime un símbolo inventado.
- **RN-5.8.** El alta de movimiento exige `Idempotency-Key`; alta y cambio de cuota la admiten como opcional y el frontend la envía cuando el formulario nace en el cliente.

## 6. Pantallas y rutas

### Finanzas — resumen

- **Ruta y grupo:** `/panel/finanzas?seccion=resumen`, grupo `(panel)`
- **Propósito:** consultar el estado de fondos calculado por la API.
- **Quién:** `tesoreria`; `presidencia` y `secretaria` no acceden mientras no exista una decisión distinta.
- **Componentes:** `Tabs`, tres cifras de producto si el esquema las trae, `Card` sobrio, `Skeleton`, `Empty`.
- **Datos:** `GET /v1/finanzas/resumen?desde=<fecha>&hasta=<fecha>` (`getResumenFondos`, DTO `ResumenFondos { desde, hasta, totalIngresos, totalGastos, saldo, saldoAcumulado }`; ambos filtros requeridos; propuesto en la spec del backend, etapa 5; hoy v1.yaml: endpoint sin esquema). Selector de período con «Este mes» por defecto.
- **Estados:**
  - Cargando: skeleton con la forma de selector de período y las cifras de ingresos, gastos, saldo y saldo acumulado; no un spinner solo.
  - Vacío: Todavía no hay movimientos para calcular el resumen del período elegido. Cambie el período o registre un movimiento.
  - Error: «No pudimos cargar el resumen de fondos del período. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a tesorería.»
  - Éxito: muestra ingresos, gastos, saldo y saldo acumulado devueltos por la API, sin calcularlos en el frontend.
- **Acciones y feedback:** Navegar a movimientos o cuotas por tabs con estado en URL.
- **Responsive:** Mobile: cifras apiladas; md: tres columnas; lg/xl: panel amplio.
- **Caché:** Sin caché; `private, no-store`.

### Finanzas — movimientos

- **Ruta y grupo:** `/panel/finanzas?seccion=movimientos`, grupo `(panel)`
- **Propósito:** listar y registrar ingresos y gastos.
- **Quién:** `tesoreria` para registrar; los demás roles no acceden.
- **Componentes:** `Table` desde md, tarjetas compactas en mobile, `ToggleGroup` Ingreso/Gasto, `Input` de concepto e importe, `Input` de fecha, `AlertDialog` de resumen, `Button`.
- **Datos:** `GET /v1/finanzas/movimientos?desde&hasta&tipo&limite&cursor` (`listMovimientos`, DTO `Pagina<Movimiento>`, orden fecha descendente) y `POST /v1/finanzas/movimientos` (`createMovimiento`, DTO `MovimientoAlta`, `Idempotency-Key` requerida, `428 IDEMPOTENCIA_REQUERIDA` si falta).
- **Estados:**
  - Cargando: skeleton con la forma de los filtros, las filas de fecha, concepto, tipo e importe, y el formulario de alta; no un spinner solo.
  - Vacío: Todavía no hay movimientos en el período elegido. Registre el primero o cambie el filtro.
  - Error: «No pudimos cargar los movimientos del período. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a tesorería.»
  - Éxito: lista tipo, concepto, fecha e importe formateado; números alineados a la derecha con `tabular-nums`.
- **Acciones y feedback:** Registrar pide confirmación porque no se puede deshacer. Doble envío evitado deshabilitando el botón durante el pedido y usando `Idempotency-Key` requerida.
- **Responsive:** Mobile: tarjetas compactas y formulario de una columna; md: tabla; lg: formulario al costado o en diálogo según espacio.
- **Caché:** Sin caché; escritura invalida solo la vista privada de la sesión.

### Finanzas — cuotas

- **Ruta y grupo:** `/panel/finanzas?seccion=cuotas`, grupo `(panel)`
- **Propósito:** consultar el estado de cuota de cada matriculado.
- **Quién:** `tesoreria`; los demás roles no acceden.
- **Componentes:** `Table`, búsqueda local por nombre o matrícula, `Badge` textual, `Empty`.
- **Datos:** `GET /v1/finanzas/cuotas?periodo&estado&profesionalId&limite&cursor` (`listCuotas`, DTO `Pagina<Cuota>` con `profesional{id,nombreCompleto,matricula}`), `POST /v1/finanzas/cuotas` (`createCuota`, `409 CUOTA_EXISTENTE`, `Idempotency-Key` opcional) y `PATCH /v1/finanzas/cuotas/{cuotaId}` (`updateCuota`, estado y monto, `Idempotency-Key` opcional). Los POST/PATCH son propuestos en la spec del backend, etapa 5; hoy v1.yaml: no existen.
- **Estados:**
  - Cargando: skeleton con la forma de los filtros de período y estado, y las filas con matriculado, período, estado e importe; no un spinner solo.
  - Vacío: Todavía no hay cuotas cargadas para ese período. Registre una cuota o cambie el filtro.
  - Error: «No pudimos cargar las cuotas del período. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: «No tiene permiso para ver esta sección. Si cree que corresponde, pida acceso a tesorería.»
  - Éxito: muestra matriculado, período si existe, estado en texto e importe solo como lo devuelve la API; nulo se lee «Sin importe cargado».
- **Acciones y feedback:** Registrar cuota y marcar pagada usan confirmación; no hay cobro en línea. `PATCH` solo cambia estado y monto permitidos.
- **Responsive:** Mobile: tarjetas; md: tabla; lg: filtros visibles.
- **Caché:** Sin caché.

### Aceptación con datos reales

- **Ruta y grupo:** no es una ruta del producto; checklist fuera de git
- **Propósito:** validar la información con datos reales en el entorno del Colegio sin versionarlos.
- **Quién:** `tesoreria` y quien valide por el Colegio.
- **Componentes:** checklist externo, captura si se acuerda sin datos personales ni importes reales visibles, observaciones en preguntas/tareas.
- **Datos:** Entorno del Colegio. `matriculados.csv` y planillas reales nunca entran al repo.
- **Estados:**
  - Cargando: skeleton con la forma de checklist externo de aceptación; no un spinner solo.
  - Vacío: No aplica: la aceptación usa el entorno y datos reales controlados fuera del repositorio.
  - Error: «No pudimos completar la verificación de aceptación. Repita la prueba y registre el resultado fuera de git.»
  - Sin permiso: No aplica: es una actividad operativa, no una pantalla de acceso por rol.
  - Éxito: la validación queda registrada fuera de git y el repo solo contiene fixtures ficticios.
- **Acciones y feedback:** Comparar resumen, movimientos y cuotas con la información real autorizada.
- **Responsive:** No aplica.
- **Caché:** No aplica.

## 7. Flujos y formularios

### Registrar movimiento

1. Tesorería abre Movimientos.
2. Elige Ingreso o Gasto con `ToggleGroup`.
3. Completa concepto, importe con `inputmode="decimal"` y fecha con hoy por defecto.
4. La validación acepta coma o punto y normaliza a punto antes de enviar.
5. Se muestra una confirmación con tipo, concepto, importe y fecha.
6. Confirmar llama `createMovimiento`. El cliente genera una `Idempotency-Key` UUID v4 al empezar ese intento y la reutiliza solo si la persona reintenta el mismo envío; el botón queda deshabilitado durante el pedido para evitar doble envío.
7. El feedback es «Movimiento registrado» y la lista se actualiza.

Errores concretos: «Ingrese un concepto», «Ingrese un importe válido», «Ingrese una fecha válida». Un error de servidor no borra lo escrito.

### Consultar cuotas

La lista usa `listCuotas`. La respuesta `Cuota` ya incluye `profesional{id,nombreCompleto,matricula}`; no se cruza con legajos. Si `monto` es null se muestra «Sin importe cargado»; nunca se completa con cero ni suposiciones.

## 8. Experiencia de uso

La pantalla es de trabajo frecuente: formulario corto, pocos campos y números legibles. Los importes usan `tabular-nums` y se alinean a la derecha en tablas. En mobile se usan tarjetas compactas para evitar scroll horizontal; desde md aparece tabla.

Las tres cifras del resumen solo existen si la API las devuelve. No se construye una falsa sensación de precisión sumando en el cliente. Como registrar no se puede deshacer, la confirmación es deliberada y no un toast fugaz.

## 9. Seguridad y privacidad

- Finanzas nunca se cachea: `no-store`.
- Los datos financieros no van a logs, analítica ni títulos de pestaña.
- Solo tesorería entra inicialmente; cualquier permiso adicional se agrega después de la decisión de roles.
- Doble envío evitado con botón deshabilitado durante el pedido y `Idempotency-Key` requerida.
- No se exponen importes reales en fixtures, capturas, documentación ni datos de prueba.
- Los datos reales de aceptación permanecen fuera de git.

## 10. Requisitos no funcionales

- Tablas con encabezados reales y asociación correcta para lectores de pantalla.
- Números con `tabular-nums` y suficiente contraste.
- Formulario operable con teclado y sin depender de gestos.
- Rendimiento: no se agregan librerías de gráficos; el resumen es texto y cifras.
- SEO no aplica: ruta privada y excluida de robots.

## 11. Estrategia de tests

- e2e por historia con API simulada.
- Unitarios de validación decimal, normalización coma/punto y formato `es-AR`.
- axe en las tres secciones.
- Visual en tres viewports de resumen, movimientos y cuotas.
- Verificación `rg` de que no haya importes reales ni datos personales en fixtures.
- CA-5.3 no se simula con datos reales en el repo: la matriz apunta a la prueba de aceptación externa.

## 12. Dependencias

Depende de la etapa 0. Depende del backend etapa 5: `listMovimientos`, `createMovimiento`, `getResumenFondos`, `listCuotas`, `createCuota` y `updateCuota`. La moneda sigue abierta en P-36; los demás esquemas ya tienen propuesta del backend.

## 13. Riesgos y mitigaciones

| Riesgo                                            | Mitigación                                                               |
| ------------------------------------------------- | ------------------------------------------------------------------------ |
| El YAML publicado todavía no incluye los cambios. | Mocks alineados a la spec del backend y publicación pendiente.           |
| Error al registrar y no poder deshacer.           | Confirmación con resumen y bloqueo de doble envío.                       |
| Datos reales terminan en git.                     | Checklist externo, fixtures ficticios y control `rg`.                    |
| Se espera edición de movimientos.                 | No implementarla; corrección por contra-asiento es pregunta del backend. |
| Moneda o período no definidos.                    | Mostrar solo lo que devuelve la API y mantener la pregunta abierta.      |

## 14. Preguntas abiertas

- [P-5](../preguntas-abiertas.md): qué cuotas, fondos y gastos se controlan.
- [P-36](../preguntas-abiertas.md): moneda; los esquemas, filtros y paginación ya tienen propuesta del backend.
- PA-5.1: corrección de movimientos por contra-asiento.
- PA-5.2: conceptos o categorías de movimiento.
- PA-5.4: fecha futura de movimientos.

## 15. Desglose de tareas

| Tarea  | Qué incluye                                                                                                             | Terminado cuando                                                        |
| ------ | ----------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------- |
| T-5.01 | Construir `/panel/finanzas` con tabs y estado en `?seccion=`; aplicar `requerirRol(["tesoreria"])` inicial en servidor. | Test de acceso y sin permiso verde.                                     |
| T-5.02 | Construir resumen según `getResumenFondos` con selector de período y «Este mes» por defecto.                            | Test de cifras ficticias y signos verde.                                |
| T-5.03 | Construir lista de movimientos en tarjetas mobile y tabla desde md.                                                     | Visual y test de listado verdes.                                        |
| T-5.04 | Implementar formulario de movimiento con validación decimal textual y normalización de coma a punto.                    | Unitarios de regex y formato pasan; no hay aritmética flotante.         |
| T-5.05 | Agregar confirmación con resumen antes de registrar y bloqueo de doble envío.                                           | Tests de ingreso y gasto verdes.                                        |
| T-5.06 | Implementar cuotas usando el nombre y matrícula que ya trae `Cuota`.                                                    | Test de estados y `monto` nulo verde.                                   |
| T-5.07 | Implementar filtros `desde`, `hasta`, `tipo`, `periodo`, `estado` y `profesionalId` en la URL.                          | Test de filtros y «Cargar más» verde.                                   |
| T-5.08 | Revisar que fixtures usen importes de relleno sin significado y nunca valores reales.                                   | `rg` de control sin importes reales ni datos personales.                |
| T-5.09 | Actualizar `mapa-del-sitio.md`, `integracion-api.md` y `backlog.md` si cambian rutas o contrato.                        | Documentos alineados.                                                   |
| T-5.10 | Prueba de aceptación y capacitación breve con el Colegio, con datos reales fuera de git.                                | Checklist externo completo y observaciones registradas.                 |
| T-5.11 | Implementar alta de cuota con `createCuota` y traducción de `CUOTA_EXISTENTE`.                                          | `e2e/etapa-5/cuotas.spec.ts › «registra una cuota de un período»` pasa. |
| T-5.12 | Implementar marcar cuota pagada con `updateCuota`.                                                                      | `e2e/etapa-5/cuotas.spec.ts › «marca una cuota como pagada»` pasa.      |
| T-5.13 | Generar y reutilizar `Idempotency-Key` en alta de movimiento.                                                           | Reintentar el mismo envío no crea duplicados en el mock.                |
