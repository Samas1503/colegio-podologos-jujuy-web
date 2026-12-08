# Etapa 5 — Gestión económica del Colegio

Estado: especificada, sin implementar.

Este documento no fija cuotas, aranceles ni ningún importe. Qué conceptos se controlan es una pregunta abierta.

## Objetivo

Llevar un control ordenado de los fondos, la recaudación y los gastos del Colegio.

## Alcance

- Registro de recaudación y de gastos.
- Control de fondos, incluido el estado de las cuotas de los matriculados.
- Pruebas y una capacitación breve.

No entra el cobro en línea ni una pasarela de pago: la propuesta no los menciona.

## Historias

- Como tesorería, quiero registrar un ingreso o un gasto y consultar el estado de los fondos.
- Como tesorería, quiero ver si cada matriculado está al día con la cuota, sin necesidad de anotar el monto en este repositorio hasta que el Colegio lo defina en otro documento.
- Como tesorería, quiero validar la pantalla con datos reales cargados en la prueba de aceptación.

## Criterios de aceptación

- Tesorería puede registrar ingresos y gastos y consultar el estado de los fondos.
- Se puede consultar el estado de las cuotas de cada matriculado.
- Tesorería valida la información con datos reales cargados.

Esos datos reales no se commitean. La prueba se hace en el entorno del Colegio.

## Pantallas

| Ruta              | Quién                                     | Qué muestra cuando exista                   |
| ----------------- | ----------------------------------------- | ------------------------------------------- |
| `/panel/finanzas` | Tesorería, salvo que se acuerde otra cosa | Ingresos, gastos, fondos y estado de cuota. |

Si la comisión ve esta pantalla, y con qué detalle, no está definido. La guardia actual del panel no distingue tesorería del resto.
