# Etapa 5 — Gestión económica: ingresos, gastos y fondos

Estado: especificada, sin implementar.

El estado de las cuotas de cada matriculado y su auditoría pasaron a la [etapa 6](06-cuotas-y-auditoria.md), planificada (decisión del 2026-12-08).

Este documento no fija aranceles ni ningún importe. Qué conceptos se controlan es una pregunta abierta.

## Objetivo

Llevar un control ordenado de los fondos y los ingresos y gastos del Colegio.

## Alcance

- Registro de ingresos y de gastos.
- Control de fondos.
- Pruebas y una capacitación breve.

No entra el cobro en línea ni una pasarela de pago: la propuesta no los menciona.

## Historias

- Como tesorería, quiero registrar un ingreso o un gasto y consultar el estado de los fondos.
- Como tesorería, quiero validar la pantalla con datos reales cargados en la prueba de aceptación.

## Criterios de aceptación

- Tesorería puede registrar ingresos y gastos y consultar el estado de los fondos.
- Tesorería valida la información con datos reales cargados.

Esos datos reales no se commitean. La prueba se hace en el entorno del Colegio.

## Pantallas

| Ruta              | Quién                                     | Qué muestra cuando exista  |
| ----------------- | ----------------------------------------- | -------------------------- |
| `/panel/finanzas` | Tesorería, salvo que se acuerde otra cosa | Ingresos, gastos y fondos. |

Si la comisión ve esta pantalla, y con qué detalle, no está definido. La guardia actual del panel no distingue tesorería del resto.
