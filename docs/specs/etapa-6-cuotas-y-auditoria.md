# Etapa 6 — Cuotas y auditoría de pagos

> **Planificada — no implementar hasta su aprobación (~1 año).**

Estado: planificada, sin implementar. Fecha: 2026-12-08.

Etapa resumida: [etapa resumida](../etapas/06-cuotas-y-auditoria.md). Spec equivalente del backend: [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-6-cuotas-y-auditoria.md). Base transversal: [etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md).

## 1. Qué es esta etapa

Decisión del responsable (2026-12-08): el registro de los pagos de cuotas de cada asociado y su auditoría salen de la [etapa 5](etapa-5-gestion-economica.md) y quedan para una sexta etapa, unos 12 meses después de la puesta en marcha. Este documento es solo un plan. No hay pantallas, rutas, fixtures, mocks, tests ni tareas de implementación, y no se cargan registros de pagos de cuotas.

## 2. Lo que se retiró de la etapa 5

| Antes (etapa 5)                                        | Ahora                                                      |
| ------------------------------------------------------ | ---------------------------------------------------------- |
| Sección «Cuotas» en `/panel/finanzas`                  | No existe. `/panel/finanzas` tiene Resumen y Movimientos.  |
| H-5.5, H-5.8 y H-5.9 (ver, registrar y marcar pagada)  | Retiradas. Si se aprueba la etapa 6 se vuelven a escribir. |
| CA-5.2 (consultar el estado de las cuotas)             | Pasa a CA-6.1, planificado.                                |
| `listCuotas`, `createCuota`, `updateCuota`             | No están en `v1` del backend ni se usan desde el frontend. |
| Error `CUOTA_EXISTENTE` y filtros `periodo` y `estado` | No se traducen ni se implementan.                          |

## 3. Alcance previsto (a confirmar al aprobarla)

- Pantalla de tesorería para consultar el estado de la cuota de cada matriculado por período.
- Registrar y cambiar el estado de una cuota.
- Mostrar qué cambió, quién y cuándo, según lo que decida el backend (PA-6.2 del backend).
- Sin cobro en línea y sin aranceles ni importes en este repositorio.

## 4. Condiciones para empezar

1. Aprobación explícita del responsable y del Colegio.
2. La [spec del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-6-cuotas-y-auditoria.md) aprobada y sus rutas publicadas en `v1.yaml`.
3. Decisiones de PA-6.1 a PA-6.3 del backend cerradas.
4. Un nuevo conjunto de historias, criterios y pantallas en esta spec, con las 15 secciones habituales.

## 5. Reglas que valen desde ya

- No se crean registros de cuotas: ni en e2e, ni en fixtures, ni en mocks, ni en el panel.
- Ninguna ruta de cuotas se llama desde el frontend.
- Ningún importe va en este repositorio.
