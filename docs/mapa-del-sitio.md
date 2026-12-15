# Mapa del sitio

Los grupos `(publico)`, `(panel)` y `(profesional)` organizan el código y no aparecen en la dirección. Para que no choquen dos páginas con el mismo nombre, el panel vive bajo `/panel` y el espacio del profesional matriculado bajo `/profesional`.

El paciente no tiene cuenta: reserva con el DNI. El público entra sin sesión. `/ingresar` es pública, `noindex` y solo empieza la sesión de quienes trabajan en el sistema.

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
  publico --> matricularme["/matricularme Solicitud de matriculación"]
  publico --> ingresar["/ingresar"]

  colegio --> panel["/panel"]
  panel --> legajos["/panel/legajos"]
  panel --> legajoNuevo["/panel/legajos/nuevo"]
  panel --> legajoDetalle["/panel/legajos/[profesionalId]"]
  legajos --> documentacion["/panel/legajos?vista=documentacion"]
  panel --> credenciales["/panel/credenciales"]
  panel --> agenda["/panel/agenda"]
  panel --> sitioPublico["/panel/sitio-publico Cursos, eventos, autoridades y legislación"]
  panel --> solicitudes["/panel/solicitudes-matriculacion"]
  panel --> sugerenciasPanel["/panel/sugerencias Quejas y sugerencias"]
  panel --> historia["/panel/historia-clinica"]
  panel --> finanzas["/panel/finanzas"]

  matriculado --> pro["/profesional"]
  pro --> miLegajo["/profesional/mi-legajo"]
  pro --> miCredencial["/profesional/mi-credencial"]
  pro --> miDocumentacion["/profesional/mi-documentacion"]
  pro --> sugerenciasPro["/profesional/sugerencias Enviar queja o sugerencia"]
  pro --> miAgenda["/profesional/mi-agenda"]
  pro --> pacientes["/profesional/mis-pacientes"]
  pro --> pacienteNuevo["/profesional/mis-pacientes/nueva"]
  pro --> pacienteDetalle["/profesional/mis-pacientes/[historiaId]"]
```

## Qué ve cada rol

| Rol                          | Dónde entra             | Qué hace, según la propuesta                                                                                        |
| ---------------------------- | ----------------------- | ------------------------------------------------------------------------------------------------------------------- |
| Público                      | Sitio abierto           | Verifica una credencial por token, consulta habilitados, autoridades, legislación y capacitaciones.                 |
| Paciente                     | `/reservar`, sin cuenta | Pide un turno con el DNI, elige entre horarios libres y recibe el recordatorio.                                     |
| `presidencia` y `secretaria` | `/panel`                | Legajos, contenido del portal, cursos y eventos, solicitudes de matriculación.                                      |
| `tesoreria`                  | `/panel`                | Legajos, documentación y, en la etapa 5, fondos, ingresos, gastos y cuotas.                                         |
| `profesional`                | `/profesional`          | Su documentación, su agenda, las historias de sus pacientes, las capacitaciones y el buzón de quejas y sugerencias. |

La guardia de cada zona está activa por permiso desde la etapa 1 ([ADR 0005](adr/0005-sesion-y-guardias-por-permiso.md)); el ADR 0004 queda como decisión histórica. Las rutas de la reunión 2026-12-13 (`/matricularme`, `/panel/solicitudes-matriculacion`, `/panel/sugerencias`, `/profesional/mi-documentacion` y `/profesional/sugerencias`) se rigen por la misma política.

## Navegación

- En el sitio público, el encabezado muestra tres acciones: padrón, verificar matrícula y reservar turno. Cursos, eventos, autoridades y legislación están en el pie, con el mismo tamaño de toque.
- En el panel y en el espacio del profesional, la lista de secciones va arriba en el teléfono y al costado en el escritorio. No se esconden detrás de un ícono chico.
- No hay un cuarto grupo para el paciente. Identificarse con DNI no abre una sesión.
