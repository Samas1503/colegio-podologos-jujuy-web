# Etapa 1 — Legajos digitales y credencial con QR

Estado: especificada, sin implementar.

## Objetivo

Tener los legajos de todos los matriculados en un sistema de acceso restringido, y poder verificar en público si una matrícula está habilitada, mediante el QR de la credencial.

## Alcance

- Ingreso con cuenta y contraseña para tesorería, autoridades y secretaría.
- Legajo digital por matriculado, con estado de habilitación.
- Control de documentación presentada y faltante. El prontuario se pide una vez por año.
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
- Cada matriculado tiene su legajo con los datos entregados por el Colegio.
- Se puede ver, para cada matriculado, qué documentación presentó y cuál falta, y obtener el listado de quienes no presentaron.
- Al escanear el QR se muestra si el profesional está matriculado y habilitado en el Colegio.
- Los datos contradictorios detectados en la carga fueron revisados con el Colegio.

## Pantallas

| Ruta                                | Quién           | Qué muestra cuando exista                                                   |
| ----------------------------------- | --------------- | --------------------------------------------------------------------------- |
| `/panel/legajos`                    | Roles del panel | Lista de legajos y estado de habilitación.                                  |
| `/panel/documentacion`              | Roles del panel | Pendientes y el listado de quienes no presentaron.                          |
| `/panel/credenciales`               | Roles del panel | Credencial y QR por matriculado.                                            |
| `/profesional/mi-legajo`            | Matriculado     | Su propio legajo. Qué puede editar está abierto.                            |
| `/profesional/mi-credencial`        | Matriculado     | Su credencial.                                                              |
| `/verificar` y `/verificar/[token]` | Público         | Muestra nombre, matrícula, habilitación y Colegio. Sin el resto del legajo. |

El frente, el dorso y la credencial vertical ya tienen diseño. La paleta está en [el sistema de diseño](../sistema-de-diseno.md). Esas muestras no se versionan si identifican a una persona o traen un teléfono o un correo.

## Wireframe

Ver [legajo y credencial](../wireframes.md#legajo-y-credencial).
