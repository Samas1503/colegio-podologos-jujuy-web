# Etapa 6 — Comisión por uso del sistema

> **Planificada — no implementar hasta su aprobación (~1 año).**

Estado: planificada, sin implementar. Fecha: 2026-12-08.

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

Siguen abiertas PA-6.6 (cómo se identifica el administrador de plataforma) y PA-6.8 (auditoría de plataforma). En este repositorio, P-45 agrupa las preguntas de la etapa 6 y queda resuelta en parte (ver sección 9).

## 3. Alcance funcional previsto

### 3.1 Usuario activo

- Un usuario activo es cada usuario que tiene acceso al sistema y está validado por la institución a la que pertenece.
- Cómo se muestra o se registra esa validación en el sistema, y si cuentan usuarios de la institución que no son asociados, se define al aprobar la etapa.

### 3.2 Contrato de plataforma

- El responsable firma con cada institución un contrato semestral o anual.
- El contrato deja muy claro y de manera detallada el monto mensual por cada asociado. En las pantallas, ese monto es un dato configurable que llega desde la API. Este repositorio no guarda ni muestra ningún valor.
- Solo el administrador de la plataforma crea y edita contratos. La institución los ve en solo lectura.

### 3.3 Facturación mensual

- Bajo el contrato vigente, cada mes se emite una factura de plataforma por institución.
- Cada factura tiene una línea por cada asociado activo del mes: una foto de qué asociados estaban activos ese mes. Si después cambia el acceso o la validación de un asociado, la factura ya emitida no cambia.
- Solo el administrador de la plataforma crea y edita facturas. La institución las ve en solo lectura.

### 3.4 Diferencia con las cuotas del Colegio (etapa 5)

| Tema             | Cuotas del Colegio (etapa 5)                | Comisión por uso (etapa 6, planificada)                                              |
| ---------------- | ------------------------------------------- | ------------------------------------------------------------------------------------ |
| Quién paga       | El asociado, al Colegio                     | El tenant (por ejemplo, el Colegio), al desarrollador de la plataforma               |
| Por qué concepto | La cuota social o profesional del Colegio   | El derecho a usar el sistema, por asociado activo                                    |
| Instrumento      | Registro de cuota por matriculado y período | Contrato semestral o anual y facturas mensuales de plataforma                        |
| Quién registra   | Tesorería del tenant                        | Solo el administrador de la plataforma                                               |
| Quién ve         | Tesorería del tenant                        | El administrador de la plataforma; tesorería del tenant, solo lo suyo (solo lectura) |

Las dos cosas usan la palabra «cuota» en el lenguaje cotidiano. Para evitar confusión, la etapa 6 se llama «comisión por uso». Registrar una no crea ni modifica la otra. Las pantallas de cuotas de la etapa 5 no cambian.

### 3.5 Encaje en el modelo multi-tenant

- Cada institución es un tenant y firma su propio contrato con el responsable. La comisión se aplica igual al Colegio de Podólogos y a cualquier otra institución que use la plataforma.
- Cada institución solo ve sus propios contratos y facturas.

## 4. Acceso

- **Reporte entre instituciones:** solo el administrador de la plataforma. El frontend del Colegio no muestra enlaces, menús ni rutas hacia ese reporte. Hoy no existe un rol de administrador de plataforma; el backend propone `administrador_plataforma`, fuera de las membresías de tenant y de la RLS por tenant. Si ese reporte usa esta interfaz o una propia de la plataforma se decide al aprobar la etapa.
- **Contratos y facturas de la propia institución:** la institución los ve. **Rol elegido: `tesoreria`.** Es el rol que lleva fondos, recaudación, gastos y, en la etapa 5, el estado de cuotas; no hay un rol «administrador del Colegio» y la guardia de finanzas de la etapa 5 ya exige `tesoreria`. Coincide con lo propuesto en la [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-6-comision-por-uso.md). Si presidencia también debe verlos, se decide al aprobar la etapa.
- Tesorería solo lee: no crea, edita, anula ni paga desde estas pantallas mientras no se configure Mercado Pago.
- Presidencia, secretaría, comisión, profesional, paciente y el público no ven estas pantallas. Si intentan abrirlas, reciben el aviso de sin permiso. La respuesta no revela si el recurso existe.
- Cada consulta queda registrada en el backend, sin valores de arancel.

## 5. Pantallas de la institución (planificadas)

Todas las pantallas son de solo lectura, para `tesoreria`, y muestran solo datos de su institución. Siguen el [sistema de diseño](../sistema-de-diseno.md): paleta del Colegio (verde `#0B5D3B`, verde oscuro `#06402A`, oro `#C9A24A` solo en filetes y detalles), Atkinson Hyperlegible, cuerpo de 18px, objetivos táctiles de 48px y WCAG 2.2 AA. Los estados nunca se comunican solo con color: siempre hay texto.

Ninguna pantalla se construye ahora. Las rutas son propuestas.

### Contratos — lista

- **Ruta y grupo:** `/panel/uso-del-sistema/contratos`, grupo `(panel)` (propuesta)
- **Propósito:** ver los contratos de plataforma de la institución con el responsable.
- **Quién:** `tesoreria`, solo lectura. Los demás roles del tenant no acceden.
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
- **Propósito:** ver el detalle de un contrato: vigencia, tipo, monto mensual por asociado y las facturas mensuales emitidas bajo ese contrato.
- **Quién:** `tesoreria`, solo lectura.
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
- **Quién:** `tesoreria`, solo lectura.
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
- **Quién:** `tesoreria`, solo lectura.
- **Componentes:** `Card` de resumen (mes, contrato, vigencia, cantidad de asociados, total, estado de pago), `Table` de líneas desde md, tarjetas en mobile, búsqueda local por nombre o matrícula, `Badge` textual.
- **Datos:** factura de plataforma con sus líneas (planificadas en el backend). Cada línea: asociado activo (nombre y, si corresponde, matrícula) y monto mensual por asociado del contrato (tal como lo devuelve la API). Las líneas son la foto de los asociados activos del mes.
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

- PA-6.1 a PA-6.5 y PA-6.7: resueltas (ver sección 2).
- P-45: resuelta en parte el 2026-12-08 (asociado activo, período, medio de cobro y visibilidad del tenant). Quedan abiertas la identificación del administrador de plataforma (PA-6.6) y la auditoría de plataforma (PA-6.8). Ver [preguntas abiertas](../preguntas-abiertas.md).
