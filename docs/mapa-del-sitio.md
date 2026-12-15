# Mapa del sitio

Los grupos `(publico)`, `(panel)` y `(profesional)` organizan el código y no aparecen en la dirección. Para que no choquen dos páginas con el mismo nombre, el panel vive bajo `/panel` y el espacio del profesional matriculado bajo `/profesional`.

El paciente no tiene cuenta con contraseña: reserva con el DNI y, cuando se implemente la etapa 2, se valida con un código único de acceso y un código de un solo uso (OTP). El público entra sin sesión. `/ingresar` es pública, `noindex` y solo empieza la sesión de quienes trabajan en el sistema, con cuenta de Google (reunión 2026-12-13).

Actualización 2026-12-14: la [reunión del 2026-12-13](referencias/reunion-2026-12-13.md) sumó las rutas `/matricularse`, `/panel/solicitudes`, `/panel/sugerencias`, `/profesional/sugerencias`, `/profesional/mi-documentacion`, `/profesional/mi-agenda/tipos` y `/panel/plantillas`. Están especificadas y sin implementar.

```mermaid
flowchart TD
  publico["Público y paciente, sin cuenta"]
  colegio["Presidencia, secretaría, tesorería"]
  matriculado["Profesional matriculado (rol profesional)"]

  publico --> inicio["/ Inicio"]
  publico --> padron["/padron Habilitados"]
  publico --> verificar["/verificar y /verificar/[token]"]
  publico --> cursos["/cursos y /cursos/[id]"]
  publico --> eventos["/eventos y /eventos/[id]"]
  publico --> autoridades["/autoridades"]
  publico --> legislacion["/legislacion"]
  publico --> reservar["/reservar Turno con DNI"]
  publico --> matricularse["/matricularse Solicitud de matriculación (recién egresados)"]
  publico --> ingresar["/ingresar"]

  colegio --> panel["/panel"]
  panel --> legajos["/panel/legajos"]
  panel --> legajoNuevo["/panel/legajos/nuevo"]
  panel --> legajoDetalle["/panel/legajos/[profesionalId]"]
  legajos --> documentacion["/panel/legajos?vista=documentacion"]
  panel --> credenciales["/panel/credenciales"]
  panel --> agenda["/panel/agenda"]
  panel --> sitioPublico["/panel/sitio-publico Cursos, eventos, autoridades y legislación"]
  panel --> historia["/panel/historia-clinica"]
  panel --> finanzas["/panel/finanzas"]
  panel --> solicitudes["/panel/solicitudes Solicitudes de matriculación"]
  panel --> sugerenciasPanel["/panel/sugerencias Quejas y sugerencias (directivos)"]
  panel --> plantillas["/panel/plantillas Plantillas de historia clínica"]

  matriculado --> pro["/profesional"]
  pro --> miLegajo["/profesional/mi-legajo"]
  pro --> miCredencial["/profesional/mi-credencial"]
  pro --> miAgenda["/profesional/mi-agenda"]
  pro --> pacientes["/profesional/mis-pacientes"]
  pro --> pacienteNuevo["/profesional/mis-pacientes/nueva"]
  pro --> pacienteDetalle["/profesional/mis-pacientes/[historiaId]"]
  pro --> miDocumentacion["/profesional/mi-documentacion"]
  pro --> tiposTurno["/profesional/mi-agenda/tipos"]
  pro --> sugerenciasPro["/profesional/sugerencias"]
```

## Qué ve cada rol

| Rol                          | Dónde entra             | Qué hace, según la propuesta                                                                                                                                      |
| ---------------------------- | ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Público                      | Sitio abierto           | Verifica una credencial por token, consulta habilitados, autoridades, legislación y capacitaciones.                                                               |
| Paciente                     | `/reservar`, sin cuenta | Pide un turno con el DNI, elige entre horarios libres y recibe el recordatorio. Con la validación de la etapa 2 (código único y OTP) también gestiona sus turnos. |
| `presidencia` y `secretaria` | `/panel`                | Legajos, contenido del portal, cursos y eventos, panel de inicio, exportación de legajos, revisión de documentación y solicitudes de matriculación.               |
| `tesoreria`                  | `/panel`                | Legajos, documentación y, en la etapa 5, fondos, ingresos, gastos y cuotas.                                                                                       |
| `profesional`                | `/profesional`          | Su documentación con estado de revisión, su agenda y sus tipos de turno, las historias de sus pacientes, las capacitaciones y el envío de quejas y sugerencias.   |

La guardia de cada zona sigue sin estar activa hasta la etapa 1, cuando su tarea de guardias reemplace la decisión provisional del [ADR 0004](adr/0004-guardias-sin-autenticar.md). El ADR no se reescribe: queda como decisión histórica.

## Navegación

- En el sitio público, el encabezado muestra tres acciones: padrón, verificar matrícula y reservar turno. Cursos, eventos, autoridades y legislación están en el pie, con el mismo tamaño de toque.
- En el panel y en el espacio del profesional, la lista de secciones va arriba en el teléfono y al costado en el escritorio. No se esconden detrás de un ícono chico.
- No hay un cuarto grupo para el paciente. Identificarse con DNI no abre una sesión.
