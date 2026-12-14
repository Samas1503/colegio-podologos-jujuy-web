# Etapa 1 — Legajos digitales y credencial con QR

Estado: especificada. Implementada en `dev` dentro del alcance de la fase 1; la reunión del 2026-12-13 la aprobó, fijó su entrega para el 2026-12-19 y sumó funciones (detalle en la [spec](../specs/etapa-1-legajos-y-credencial.md) y en la [referencia de la reunión](../referencias/reunion-2026-12-13.md)).

## Objetivo

Tener los legajos de todos los matriculados en un sistema de acceso restringido, y poder verificar en público si una matrícula está habilitada, mediante el QR de la credencial.

## Alcance

- Ingreso con cuenta de Google para tesorería, autoridades y secretaría; el usuario del matriculado se genera automáticamente cuando se aprueba su legajo (reunión 2026-12-13).
- Legajo digital por matriculado, con estado de habilitación.
- Circuito de los 15 documentos requeridos: el profesional los presenta con respaldo digital y presidencia o secretaría los aprueba, observa o rechaza con motivo. La lista exacta la confirma el Colegio. La credencial no se emite si falta aprobar un documento obligatorio.
- Validación de cursos y especializaciones contra su respaldo digital.
- Panel de inicio de presidencia y secretaría con registrados, habilitados, pendientes y la documentación faltante.
- Exportación de legajos a CSV, auditada.
- Las credenciales con datos reales se emiten recién cuando el Colegio tenga dominio propio; antes son de prueba.
- Carga de los datos de las planillas y registros que entregue el Colegio, con revisión de lo que se contradiga.
- Código QR en la credencial y página pública de verificación.
- Pruebas y una capacitación breve a quienes la usen.

No entra en esta etapa la agenda, el portal completo, la historia clínica ni las finanzas.

## Historias

- Como tesorería, quiero entrar con mi cuenta y ver el legajo de cada matriculado, para dejar de buscar en papeles y planillas.
- Como secretaría, quiero ver qué documentación presentó cada persona y cuál falta, para no pedir dos veces lo mismo.
- Como tesorería, quiero un listado de quienes no presentaron, para el pedido anual.
- Como público, quiero escanear el QR y saber si esa persona está matriculada y habilitada en el Colegio.
- Como Colegio, quiero que nadie fuera de las personas autorizadas abra un legajo.

## Criterios de aceptación

- Solo las personas autorizadas ingresan al sistema y acceden a los legajos.
- El profesional presenta su documentación con respaldo digital, ve el estado de cada documento y corrige lo observado o rechazado.
- Presidencia o secretaría revisa cada documento: aprobado, observado o rechazado, siempre con motivo cuando no se aprueba.
- La emisión de la credencial avisa y se bloquea cuando falta aprobar un documento obligatorio.
- Presidencia y secretaría ven el panel de inicio y exportan legajos a CSV.
- Cada matriculado tiene su legajo con los datos entregados por el Colegio.
- Se puede ver, para cada matriculado, qué documentación presentó y cuál falta, y obtener el listado de quienes no presentaron.
- Al escanear el QR se muestra si el profesional está matriculado y habilitado en el Colegio.
- Los datos contradictorios detectados en la carga fueron revisados con el Colegio.

## Pantallas

| Ruta                                | Quién                    | Qué muestra cuando exista                                                   |
| ----------------------------------- | ------------------------ | --------------------------------------------------------------------------- |
| `/panel/legajos`                    | Roles del panel          | Lista de legajos y estado de habilitación.                                  |
| `/panel/documentacion`              | Roles del panel          | Pendientes y el listado de quienes no presentaron.                          |
| `/panel/credenciales`               | Roles del panel          | Credencial y QR por matriculado.                                            |
| `/profesional/mi-legajo`            | Matriculado              | Su propio legajo. Qué puede editar está abierto.                            |
| `/profesional/mi-credencial`        | Matriculado              | Su credencial.                                                              |
| `/profesional/mi-documentacion`     | Matriculado              | Presenta sus documentos y ve el estado de cada uno.                         |
| `/panel` (inicio)                   | Presidencia y secretaría | Registrados, habilitados, pendientes y documentación faltante.              |
| `/verificar` y `/verificar/[token]` | Público                  | Muestra nombre, matrícula, habilitación y Colegio. Sin el resto del legajo. |

El frente, el dorso y la credencial vertical ya tienen diseño. La paleta está en [el sistema de diseño](../sistema-de-diseno.md). Esas muestras no se versionan si identifican a una persona o traen un teléfono o un correo.

## Wireframe

Ver [legajo y credencial](../wireframes.md#legajo-y-credencial).
