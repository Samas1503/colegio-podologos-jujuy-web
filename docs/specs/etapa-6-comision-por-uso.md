# Etapa 6 — Comisión por uso del sistema

> **Planificada — no implementar hasta su aprobación (~1 año).**

Estado: planificada, sin implementar. Fecha: 2026-12-08.

Etapa resumida: [etapa resumida](../etapas/06-comision-por-uso.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-6-comision-por-uso.md).

## 1. Qué es esta etapa

Decisión del responsable (2026-12-08): lo que queda para unos 12 meses después de la puesta en marcha es el cobro al que tiene derecho el desarrollador por el uso del sistema, es decir, la comisión comercial por el servicio. Las cuotas que pagan los asociados se siguen registrando en la [etapa 5](etapa-5-gestion-economica.md).

Este documento es solo un plan. No hay pantallas, rutas, fixtures, mocks, tests ni tareas de implementación.

## 2. Respuestas del responsable (2026-12-08)

- **PA-6.1 resuelta.** «Uso» es el cobro de una cuota por asociado para poder usar el sistema: una suscripción de plataforma por asociado activo. Se replica a los usuarios de otras instituciones que usen el sistema, es decir, a los asociados de cada tenant.
- **PA-6.2 resuelta.** El reporte lo consulta solo el responsable, como administrador de la plataforma. Nunca lo ven los usuarios de un tenant (presidencia, tesorería, secretaría, profesionales).

## 3. Alcance funcional previsto

### 3.1 Conteo de asociados activos facturables

- Por cada tenant y por cada período se cuenta la cantidad de asociados activos facturables.
- El resultado es un conteo agregado. No es un listado de personas ni lleva datos personales.
- Qué significa «activo» y qué es un «período» siguen abiertos (PA-6.3 y PA-6.4 del backend).

### 3.2 Concepto de arancel configurable por tenant

- Cada tenant puede tener configurado un concepto de arancel por asociado activo. Es un dato de configuración, no un valor escrito en el código ni en la documentación.
- Este repositorio no guarda ni muestra ningún valor de ese arancel.

### 3.3 Diferencia con las cuotas del Colegio (etapa 5)

| Tema                | Cuotas del Colegio (etapa 5)              | Comisión por uso (etapa 6, planificada)                                |
| ------------------- | ----------------------------------------- | ---------------------------------------------------------------------- |
| Quién paga          | El asociado, al Colegio                   | El tenant (por ejemplo, el Colegio), al desarrollador de la plataforma |
| Por qué concepto    | La cuota social o profesional del Colegio | El derecho a usar el sistema, por asociado activo                      |
| Quién registra y ve | Tesorería del tenant                      | Solo el administrador de la plataforma                                 |

Las dos cosas usan la palabra «cuota» en el lenguaje cotidiano. Para evitar confusión, la etapa 6 se llama «comisión por uso». Registrar una no crea ni modifica la otra.

### 3.4 Encaje en el modelo multi-tenant

- Cada institución es un tenant. El conteo es por tenant, así que la comisión se aplica igual al Colegio de Podólogos y a cualquier otra institución que use la plataforma.

## 4. Pantallas y acceso

- No hay pantalla para los usuarios de un tenant. El frontend del Colegio no muestra enlaces, menús ni rutas hacia el reporte.
- Si el administrador de la plataforma necesita una pantalla, sería una zona aparte, fuera del panel de cada tenant. Hoy no existe un rol de administrador de plataforma; el backend propone `administrador_plataforma`, fuera de las membresías de tenant y de la RLS por tenant. Si se usa esta interfaz o una propia de la plataforma se decide al aprobar la etapa.
- Cualquier usuario de un tenant que intente abrir el reporte recibe el aviso de sin permiso. La respuesta no revela si el reporte existe.
- Cada consulta al reporte y cada intento rechazado quedan registrados en el backend (quién, cuándo, qué tenant o período, resultado), sin valores de arancel.

## 5. Condiciones para empezar

1. Aprobación explícita del responsable y del Colegio.
2. La [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-6-comision-por-uso.md) aprobada.
3. Una spec completa con historias, criterios y pantallas, escrita en ese momento.
