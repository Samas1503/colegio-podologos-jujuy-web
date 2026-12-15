# Matriz de rutas × roles (etapas 0, 1 y 3)

Qué resultado espera cada ruta para cada tipo de usuario. La misma tabla vive como datos en
[`e2e/matriz-rutas-roles.ts`](../e2e/matriz-rutas-roles.ts) y el test
[`e2e/permisos.spec.ts`](../e2e/permisos.spec.ts) la recorre entera: este documento se actualiza
a mano **en el mismo cambio** que el `.ts`, para que no se desincronicen.

Valores:

- **Sí**: la ruta se muestra.
- **Sin permiso**: hay sesión pero falta el rol o el permiso; se muestra el estado «Sin permiso».
- **Ingreso**: sin sesión, la zona privada redirige a `/ingresar` con `volver`.

## Roles finales

`presidencia`, `secretaria`, `tesoreria`, `administrador_institucion`, `profesional`, `paciente`,
`administrador_plataforma` y el público sin sesión.

> Decisión del 2026-12-09: se elimina el rol `comision` por decisión del responsable.
> «Matriculado» es solo palabra de interfaz: el código es `profesional`. `paciente` y
> `administrador_plataforma` no tienen zona propia en estas etapas.

La interfaz solo **oculta** lo que no corresponde (menús filtrados por permiso, estados
«Sin permiso»): quien decide siempre es el backend, que responde 401 sin sesión válida y 403
sin permiso, aunque alguien fuerce la URL.

## Rutas públicas

Todo el mundo entra, con o sin sesión.

| Ruta                  | Sin sesión | Presidencia | Secretaría | Tesorería | Admin. institución | Profesional | Profesional sin legajo | Paciente |
| --------------------- | ---------- | ----------- | ---------- | --------- | ------------------ | ----------- | ---------------------- | -------- |
| `/`                   | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/padron`             | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/verificar`          | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/verificar/<token>`  | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/cursos`             | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/eventos`            | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/autoridades`        | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/legislacion`        | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/ingresar`           | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/matricularme`       | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |
| `/profesionales/<id>` | Sí         | Sí          | Sí         | Sí        | Sí                 | Sí          | Sí                     | Sí       |

## Panel del Colegio

Zona para presidencia, secretaría, tesorería y administración de la institución; cada página
vuelve a validar su permiso específico.

| Ruta                                 | Guardia                          | Sin sesión | Presidencia | Secretaría  | Tesorería   | Admin. institución | Profesional | Profesional sin legajo | Paciente    |
| ------------------------------------ | -------------------------------- | ---------- | ----------- | ----------- | ----------- | ------------------ | ----------- | ---------------------- | ----------- |
| `/panel`                             | roles de zona                    | Ingreso    | Sí          | Sí          | Sí          | Sí                 | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/legajos`                     | roles lectura legajos            | Ingreso    | Sí          | Sí          | Sí          | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/legajos/<id>`                | `profesionales.leer`             | Ingreso    | Sí          | Sí          | Sí          | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/legajos/<id>/credencial`     | roles gestión legajos            | Ingreso    | Sí          | Sí          | Sin permiso | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/legajos?vista=documentacion` | `panel.leer`                     | Ingreso    | Sí          | Sí          | Sin permiso | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/credenciales`                | roles gestión legajos            | Ingreso    | Sí          | Sí          | Sin permiso | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/sitio-publico`               | `contenidos.gestionar`           | Ingreso    | Sí          | Sí          | Sin permiso | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/usuarios`                    | `usuarios.validar`               | Ingreso    | Sin permiso | Sí          | Sin permiso | Sí                 | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/solicitudes-matriculacion`   | `solicitudes_matriculacion.leer` | Ingreso    | Sí          | Sí          | Sin permiso | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |
| `/panel/sugerencias`                 | `sugerencias.leer`               | Ingreso    | Sí          | Sin permiso | Sin permiso | Sin permiso        | Sin permiso | Sin permiso            | Sin permiso |

Las direcciones viejas siguen funcionando como redirección permanente y después aplican la
guardia de la ruta de destino (la tabla muestra la misma columna para cada una):

| Dirección vieja        | Destino                               | Guardia que queda aplicada |
| ---------------------- | ------------------------------------- | -------------------------- |
| `/panel/documentacion` | `/panel/legajos?vista=documentacion`  | `panel.leer`               |
| `/panel/archivos`      | `/panel/legajos`                      | `profesionales.leer`       |
| `/panel/cursos`        | `/panel/sitio-publico?tipo=curso`     | `contenidos.gestionar`     |
| `/panel/cursos/nuevo`  | `/panel/sitio-publico/nuevo`          | `contenidos.gestionar`     |
| `/panel/cursos/<id>`   | `/panel/sitio-publico/<id>`           | `contenidos.gestionar`     |
| `/panel/portal`        | `/panel/sitio-publico?tipo=autoridad` | `contenidos.gestionar`     |
| `/panel/portal/nuevo`  | `/panel/sitio-publico/nuevo`          | `contenidos.gestionar`     |
| `/panel/portal/<id>`   | `/panel/sitio-publico/<id>`           | `contenidos.gestionar`     |

Notas:

- `/panel/usuarios`: en el fallback por rol (`PERMISOS_POR_ROL`), `usuarios.validar` lo tienen
  secretaría y administración de la institución; presidencia no (la spec marca «A definir» y
  eso significa denegar). Si el backend asigna el permiso a presidencia en `/me`, manda la API.
- Los roles de gestión de legajos son presidencia y secretaría; tesorería lee legajos y
  documentación pero no credenciales ni contenidos.
- «Documentación pendiente» ya no es sección del menú: vive como vista de `/panel/legajos`
  (`?vista=documentacion`) y los archivos sueltos como sección de cada ficha
  (`/panel/legajos/<id>#archivos`). «Sitio público» unifica lo que era «Cursos y eventos» y
  «Portal» con pestañas por `?tipo=` (`curso`, `evento`, `autoridad`, `legislacion`).
- Desde la reunión 2026-12-13 la bandeja de documentación es parte del panel operativo y exige
  `panel.leer` (presidencia y secretaría en el fallback): tesorería la recupera solo si PA-1.15
  se cierra a favor. `/panel/sugerencias` es hoy solo de presidencia (PA-3.15 abierta).

## Espacio del profesional

Zona exclusiva del rol `profesional`.

| Ruta                            | Guardia                 | Sin sesión | Presidencia | Secretaría  | Tesorería   | Admin. institución | Profesional | Profesional sin legajo | Paciente    |
| ------------------------------- | ----------------------- | ---------- | ----------- | ----------- | ----------- | ------------------ | ----------- | ---------------------- | ----------- |
| `/profesional`                  | roles de zona           | Ingreso    | Sin permiso | Sin permiso | Sin permiso | Sin permiso        | Sí          | Sí                     | Sin permiso |
| `/profesional/mi-legajo`        | `legajo_propio.leer`    | Ingreso    | Sin permiso | Sin permiso | Sin permiso | Sin permiso        | Sí          | Sí                     | Sin permiso |
| `/profesional/mi-credencial`    | roles de zona           | Ingreso    | Sin permiso | Sin permiso | Sin permiso | Sin permiso        | Sí          | Sí                     | Sin permiso |
| `/profesional/mi-documentacion` | `documentos.presentar`  | Ingreso    | Sin permiso | Sin permiso | Sin permiso | Sin permiso        | Sí          | Sí                     | Sin permiso |
| `/profesional/sugerencias`      | `sugerencias.registrar` | Ingreso    | Sin permiso | Sin permiso | Sin permiso | Sin permiso        | Sí          | Sí                     | Sin permiso |

Notas:

- El profesional **sin legajo vinculado** tiene acceso por rol: «Sí» significa que la página se
  muestra, pero en `mi-legajo` verá el estado «Cuenta no vinculada» y en `mi-credencial` el
  estado vacío correspondiente, no los datos.

## Mantenimiento

1. Cambiar la tabla de datos en `e2e/matriz-rutas-roles.ts` cuando cambie una guardia o un rol.
2. Actualizar este documento en el mismo cambio.
3. `npx playwright test e2e/permisos.spec.ts` (lo corre el integrador) recorre cada combinación
   ruta × usuario y falla si la aplicación no coincide con la matriz.
