# Etapa 0 — Anexo de seguridad: sesión, permisos, auditoría y borrado lógico

Estado: spec, sin implementar. Fecha: 2026-12-09. Anexo de [etapa 0 — Fundación UX](etapa-0-fundacion-ux-y-sistema-de-diseno.md). Decisión de arquitectura: [ADR 0005](../adr/0005-sesion-y-guardias-por-permiso.md) (reemplaza parcialmente al [ADR 0004](../adr/0004-guardias-sin-autenticar.md)). Origen: órdenes de auditoría, borrado lógico, usuarios y roles, y eliminación del rol `comision` (fase 1).

## 1. Objetivo

Definir cómo el frontend construye la sesión, protege rutas y menús por permiso, propaga el correlation id y expone las pantallas de seguridad transversales: consulta de auditoría, administración de usuarios y la experiencia de eliminar/restaurar. Todo lo demás (qué hace cada permiso en cada recurso) lo decide el backend: **el 403 del backend siempre gana**.

## 2. Contrato asumido del backend

Lo especifican los work items paralelos del backend (S1, S2, S3) en su propia rama; este anexo lo nombra así y no lo redefine:

- `GET /v1/auth/me` devuelve usuario, tenant actual, `roles[]` y `permisos[]` efectivos con códigos `recurso.accion` (`profesional.leer`, `auditoria.leer`, `usuario.validar`, `rol.asignar`, `contenido.eliminar`, `contenido.restaurar`, …) y alcance `total` o `propio`.
- `GET /v1/auditoria` exige `auditoria.leer`; filtros `usuario`, `accion`, `recurso`, `desde`, `hasta`, `ip`, `resultado`; paginación por cursor `Pagina<T>`.
- `DELETE` es borrado lógico (204). `POST /v1/<recurso>/{id}/restaurar`. El query `incluirEliminados=true` solo funciona con permiso de restauración/lectura de eliminados.
- Usuarios: registro, `POST /v1/usuarios/{id}/validacion`, `POST` y `DELETE /v1/usuarios/{id}/roles`, designación de personal administrativo. Asignar un rol fuera del conjunto asignable responde 403 con código `ROL_NO_ASIGNABLE`.
- Errores `problem+json` con `requestId`. El backend acepta y devuelve el encabezado `X-Request-Id`.
- Roles finales: `presidencia`, `secretaria`, `tesoreria`, `administrador_institucion`, `profesional`, `paciente`, `administrador_plataforma` y público. **No existe el rol `comision`.**

## 3. Requisitos

1. La sesión se arma en el servidor de Next desde `/v1/auth/me`; nunca de `user_metadata` ni del navegador. `React.cache` la memoriza por request.
2. Guardias y menús **por permiso**, deny by default. El rol solo etiqueta.
3. `src/proxy.ts` (Next.js 16: no `middleware.ts`) hace solo la comprobación gruesa de sesión; cada página y route handler del servidor verifica el permiso fino.
4. `X-Request-Id`: el servidor de Next genera un UUID por llamada a la API o propaga el entrante. Todo mensaje de error visible muestra «Código para soporte: <requestId>».
5. Pantalla `/panel/auditoria` con filtros por usuario, acción, fecha (zona `America/Argentina/Jujuy`) e IP. Si no entra en el plazo del viernes 12/12, queda planificada para el próximo entregable y se anota.
6. Eliminar: `AlertDialog` que explica que se puede restaurar, con motivo opcional. Ver/restaurar eliminados solo con permiso; si no entra, próximo entregable.
7. `/panel/usuarios`: validar registros y asignar roles dentro del conjunto asignable; ante `ROL_NO_ASIGNABLE` se explica en español claro. Si no entra, próximo entregable.
8. Accesibilidad según [docs/AGENT.md](../AGENT.md): 18px, controles de 48px, WCAG AA, foco de 3px, mobile-first, español claro, trato de usted.

## 4. Historias de usuario

### H-0.S.1 — entrar al panel solo con permiso

- **Dado** una persona autenticada cuyo `/v1/auth/me` incluye `legajo.leer` pero no `auditoria.leer`
- **Cuando** abre `/panel/legajos`
- **Entonces** el servidor verifica el permiso con la sesión y ve la pantalla. Si abre `/panel/auditoria`, ve «No tiene permiso para ver esto» sin ningún dato privado en el HTML, y el menú nunca mostró el enlace «Auditoría».

### H-0.S.2 — el backend deniega aunque el menú ofreció

- **Dado** los permisos de una persona cambiaron entre la carga del menú y el clic
- **Cuando** la API simulada responde 403 `problem+json` con `requestId` `<uuid>`
- **Entonces** la pantalla muestra «No tiene permiso para ver esto. Código para soporte: <requestId>» y no expone datos.

### H-0.S.3 — consultar la auditoría

- **Dado** una sesión con `auditoria.leer`
- **Cuando** abre `/panel/auditoria` y filtra por acción «eliminar» entre dos fechas
- **Entonces** la lista muestra fecha y hora en zona `America/Argentina/Jujuy`, usuario, acción, recurso, resultado e IP (ficticia en pruebas: `203.0.113.10`), con «Cargar más» según `siguienteCursor`; los filtros quedan en la URL y el cursor no.

### H-0.S.4 — eliminar con confirmación clara

- **Dado** una persona con `contenido.eliminar` ve un contenido
- **Cuando** elige «Eliminar»
- **Entonces** un `AlertDialog` dice qué se elimina, explica «Puede restaurarse más adelante desde la vista de eliminados» y ofrece un campo opcional de motivo; al confirmar, la API responde 204 y la lista se actualiza.

### H-0.S.5 — ver y restaurar eliminados solo con permiso

- **Dado** una sesión con `contenido.restaurar`
- **Cuando** activa «Ver eliminados» (la lista pide `incluirEliminados=true`)
- **Entonces** ve los eliminados marcados con texto (no solo color), fecha y motivo, y «Restaurar» llama a `POST /v1/contenidos/{id}/restaurar`. Sin ese permiso, el interruptor ni siquiera aparece.

### H-0.S.6 — validar un registro y asignar roles sin escalar

- **Dado** una sesión con `usuario.validar` y `rol.asignar`
- **Cuando** valida un registro pendiente (ficticio: Ana Ejemplo, `persona@ejemplo.invalid`) e intenta asignar un rol fuera de su conjunto asignable
- **Entonces** la validación muestra éxito y la asignación inválida recibe 403 `ROL_NO_ASIGNABLE` con el mensaje «No puede asignar este rol. Código para soporte: <requestId>».

### H-0.S.7 — sesión vencida en una llamada de seguridad

- **Dado** la sesión venció
- **Cuando** cualquier verificación recibe 401 `NO_AUTENTICADO`
- **Entonces** se redirige a `/ingresar?volver=<ruta>` y tras el ingreso la persona vuelve a la ruta original.

## 5. Pantallas y rutas

| Ruta               | Permiso de entrada                | Contenido                                                                                                                              |
| ------------------ | --------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| `/panel/auditoria` | `auditoria.leer`                  | Filtros (usuario, acción, recurso, desde/hasta, IP, resultado) y lista con «Cargar más».                                               |
| `/panel/usuarios`  | `usuario.validar` o `rol.asignar` | Registros pendientes de validación; asignación y quita de roles dentro del conjunto asignable; designación de personal administrativo. |
| «Ver eliminados»   | `<recurso>.restaurar`             | Interruptor dentro de cada lista del recurso, no una ruta nueva.                                                                       |

Actualización del [mapa del sitio](../mapa-del-sitio.md) a nivel spec — **pedido al integrador**: agregar `/panel/auditoria` y `/panel/usuarios` bajo `/panel`; actualizar la tabla «Qué ve cada rol» quitando `comision` y sumando `administrador_institucion`, y cambiar la frase de guardias por rol a guardias por permiso según ADR 0005.

## 6. Tabla permiso → ruta/menú

Los permisos concretos por recurso los define la matriz del backend (work item S3); esta tabla fija solo los transversales de este anexo. Cualquier ruta privada sin fila en la política queda **denegada por defecto**.

| Permiso               | Ruta o elemento de menú                      | Alcance visible en la UI                                                         |
| --------------------- | -------------------------------------------- | -------------------------------------------------------------------------------- |
| `auditoria.leer`      | `/panel/auditoria` y enlace «Auditoría»      | Solo lectura; sin exportación en este anexo.                                     |
| `usuario.validar`     | `/panel/usuarios`, acción «Validar registro» | Lista de pendientes.                                                             |
| `rol.asignar`         | `/panel/usuarios`, acciones de roles         | El selector ofrece solo el conjunto asignable; el backend valida igual.          |
| `<recurso>.eliminar`  | Botón «Eliminar» en el recurso               | Con alcance `propio`, el backend decide fila por fila; ante 403 se explica.      |
| `<recurso>.restaurar` | «Ver eliminados» y acción «Restaurar»        | Sin permiso no se renderiza el interruptor ni se envía `incluirEliminados=true`. |

## 7. Flujos

### 7.1 Sesión desde `/me`

```mermaid
sequenceDiagram
  participant N as Navegador
  participant P as proxy.ts
  participant S as Servidor Next (página)
  participant A as API /v1

  N->>P: GET /panel/auditoria (cookie httpOnly)
  P->>P: ¿hay cookie de sesión?
  alt no hay cookie
    P-->>N: redirect /ingresar?volver=/panel/auditoria
  else hay cookie
    P->>S: continúa
    S->>A: GET /v1/auth/me (Bearer + X-Request-Id)
    alt 401
      A-->>S: problem+json NO_AUTENTICADO
      S-->>N: redirect /ingresar?volver=…
    else 200 sin auditoria.leer
      A-->>S: { roles, permisos: […] }
      S-->>N: «No tiene permiso para ver esto» (sin datos)
    else 200 con auditoria.leer
      A-->>S: sesión con permisos
      S->>A: GET /v1/auditoria?…
      A-->>S: 200 Pagina<Auditoria> | 403 (gana el backend)
      S-->>N: pantalla o mensaje de sin permiso
    end
  end
```

### 7.2 Correlation id

```mermaid
sequenceDiagram
  participant C as Componente servidor
  participant X as Cliente API (servidor)
  participant A as API /v1

  C->>X: llamada con request entrante
  alt la request trae X-Request-Id
    X->>A: propaga el mismo UUID
  else no trae
    X->>X: genera UUID v4
    X->>A: X-Request-Id: <uuid>
  end
  A-->>X: problem+json con requestId (o 2xx con encabezado)
  X-->>C: error tipado con requestId
  C-->>C: renderiza «Código para soporte: <requestId>»
```

## 8. Estados de error

| Estado | Código típico        | Qué ve la persona                                                                                                                                  |
| ------ | -------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 401    | `NO_AUTENTICADO`     | Redirección a `/ingresar?volver=<ruta>`; sin mensaje de error intermedio.                                                                          |
| 403    | `SIN_PERMISO`        | «No tiene permiso para ver esto. Código para soporte: <requestId>» con acción de volver.                                                           |
| 403    | `ROL_NO_ASIGNABLE`   | «No puede asignar este rol. Código para soporte: <requestId>» junto al selector, sin cerrar el diálogo.                                            |
| 404    | `NO_ENCONTRADO`      | «No encontramos lo que busca. Pudo haberse eliminado. Código para soporte: <requestId>».                                                           |
| 409    | conflicto de negocio | Mensaje específico del flujo más el código para soporte; nunca el cuerpo crudo.                                                                    |
| 5xx    | `ERROR_INTERNO`      | «No pudimos conectar con el sistema del Colegio. Intente de nuevo en unos minutos. Código para soporte: <requestId>» y botón «Reintentar» de 48px. |

## 9. Seguridad

- El token vive solo en cookie httpOnly y sale del servidor; nunca se expone al navegador ni al repo.
- `/panel` y `/profesional` responden `Cache-Control: private, no-store`; nada de datos con sesión en caché compartida ni `"use cache"`. Las IP se muestran solo a quien tiene `auditoria.leer`.
- El interruptor «Ver eliminados» no se renderiza sin permiso: ocultar en cliente no alcanza, la verificación es del servidor.
- Ningún ejemplo usa datos reales: Ana Ejemplo, MP-0000, `persona@ejemplo.invalid`, IP `203.0.113.10`.
- El proxy no es barrera de autorización: una ruta saltada por el proxy igual cae en la verificación de la página y, última instancia, en el 403 del backend.

## 10. Tests

**Vitest — política de rutas por permiso** (`src/lib/auth/politica-rutas.test.ts`):

- ruta con permiso declarado y permiso presente → permitida;
- permiso ausente → denegada;
- ruta privada sin declarar → denegada (deny by default);
- ruta pública → permitida sin sesión;
- `comision` no aparece en ninguna tabla de la política.

**Playwright con API simulada** (`e2e/etapa-0/`):

- `seguridad-auditoria.spec.ts`: H-0.S.3 con respuestas ficticias (usuario «Ana Ejemplo», IP `203.0.113.10`), verifica formato de fecha en zona Jujuy, filtros en la URL y «Cargar más».
- `seguridad-borrado.spec.ts`: H-0.S.4 y H-0.S.5; el diálogo menciona la restauración, el motivo es opcional, sin permiso no existe el interruptor en el DOM.
- `seguridad-403.spec.ts`: H-0.S.2 y H-0.S.6; se muestra el `requestId` como código para soporte y no hay datos privados en el HTML.

## 11. Riesgos

- **Permisos que cambian en caliente**: el menú puede quedar desactualizado; se acepta porque el 403 final es del backend y la historia H-0.S.2 lo cubre.
- **Doble verificación (proxy + página) con costo de latencia**: se mitiga con `React.cache` por request; el proxy no llama a la API, solo mira la cookie.
- **Pantallas de seguridad fuera de plazo**: se planifican para el próximo entregable sin bloquear el resto (ver tabla de entrega).
- **Filtros de auditoría en la URL**: pueden revelar criterios de búsqueda si se comparte el enlace; se mitiga porque solo quien tiene `auditoria.leer` puede abrirlos.

## 12. Preguntas abiertas

- **PA-0.S.1** — ¿`administrador_plataforma` entra a `/panel/auditoria` del tenant o tiene una vista propia por fuera del panel del Colegio?
- **PA-0.S.2** — ¿El conjunto asignable de roles lo devuelve `/v1/auth/me`, un endpoint aparte, o se infiere del 403? Hoy se asume que el backend responde 403 `ROL_NO_ASIGNABLE` y que la lista de roles ofrecibles viene en la API de usuarios.
- **PA-0.S.3** — ¿La exportación de auditoría (CSV u otro) entra alguna vez en alcance? Este anexo la deja fuera.
- **PA-0.S.4** — ¿El motivo de eliminación tiene largo máximo u obligatoriedad por recurso? Hoy es opcional en todos.
- **PA-0.S.5** — ¿Cuánto tiempo se conserva visible un eliminado para restaurar, o la retención es solo del backend?

## 13. Tareas

- **T-0.S.1** — Reescribir `src/lib/auth/politica-rutas.ts` y su test para declarar permisos por ruta con deny by default.
- **T-0.S.2** — Implementar `obtenerSesion()` en el servidor con `React.cache`, lectura de `/v1/auth/me` y tipos de roles finales sin `comision`.
- **T-0.S.3** — Ajustar `src/proxy.ts` a comprobación gruesa de cookie y redirección con `volver`.
- **T-0.S.4** — Agregar generación/propagación de `X-Request-Id` en el cliente de API del servidor y el texto «Código para soporte» en los patrones de error.
- **T-0.S.5** — Construir `/panel/auditoria` con filtros, zona horaria del tenant y paginación por cursor.
- **T-0.S.6** — Implementar el patrón de eliminar (diálogo con motivo opcional) y el interruptor «Ver eliminados» con restaurar.
- **T-0.S.7** — Construir `/panel/usuarios` con validación de registros y asignación de roles con manejo de `ROL_NO_ASIGNABLE`.
- **T-0.S.8** — Tests Vitest y Playwright de la sección 10.

## 14. Entrega 12/12 vs. próximo entregable

| Pieza                                                         | Viernes 12/12        | Próximo entregable (si no entra) |
| ------------------------------------------------------------- | -------------------- | -------------------------------- |
| Política de rutas por permiso y deny by default (T-0.S.1/2/3) | sí                   | —                                |
| `X-Request-Id` y códigos de soporte (T-0.S.4)                 | sí                   | —                                |
| Diálogo de eliminar con motivo opcional (parte de T-0.S.6)    | sí                   | —                                |
| `/panel/auditoria` (T-0.S.5)                                  | si entra en el plazo | planificada                      |
| Ver/restaurar eliminados (resto de T-0.S.6)                   | si entra en el plazo | planificado                      |
| `/panel/usuarios` (T-0.S.7)                                   | si entra en el plazo | planificada                      |

Lo que no entre queda anotado como planificado para el próximo entregable, sin pantallas a medio hacer visibles: las rutas ausentes simplemente no existen en el menú ni en la política.

## 15. Actualización 2026-12-14 — menú por permisos efectivos y acceso mínimo

Salida de la [reunión con el Colegio del 2026-12-13](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/referencias/reunion-2026-12-13.md): cada rol tiene el acceso mínimo y **secretaría no ve auditoría** (`auditoria.leer` de `secretaria` quedó en «No» en la matriz del backend). Además, el ingreso con cuenta de Google cambia cómo llega la sesión (ver la actualización 2026-12-14 de la [spec de etapa 0](etapa-0-fundacion-ux-y-sistema-de-diseno.md) y el [ADR 0007](../adr/0007-ingreso-con-cuenta-de-google.md)). **Esta sección manda sobre cualquier sección anterior que difiera** y no cambia el modelo: el menú ya era por permiso (ADR 0005); lo que se agrega es la tabla concreta de entradas por rol y la alineación de los códigos con la matriz del backend.

### 15.1 El menú se construye solo con los permisos efectivos de `/v1/auth/me`

#### Reglas del menú y del acceso mínimo

- **RN-0.S.1** El menú de `/panel` y de `/profesional` se construye exclusivamente con el arreglo `permisos` efectivo de `GET /v1/auth/me` (código y alcance), nunca con el rol suelto ni con una tabla local inventada. El rol solo se usa para etiquetas visibles y para elegir la zona de entrada. Una entrada cuyo permiso no está en la respuesta no se renderiza; una ruta sin permiso declarado en la política sigue denegada por defecto.
- **RN-0.S.2** Una persona con varios roles ve la unión de los permisos de todos sus roles en el tenant, que es exactamente lo que devuelve el backend; el frontend no suma ni filtra por su cuenta. Si combina un rol de panel con `profesional`, el selector de zona sigue la regla existente.
- **RN-0.S.3** Los permisos no se cachean entre requests: el menú se reconstruye en cada request con la sesión memorizada por `React.cache`. Si un permiso se retira, desaparece del menú en la próxima navegación; si cambia entre la carga del menú y el clic, gana el 403 del backend (H-0.S.2).
- **RN-0.S.4** Las acciones internas de una pantalla también se deciden por permiso: en `/panel/usuarios`, «Validar registro» exige `usuario.validar` y las acciones de roles exigen el permiso de asignación vigente (PA-0.20); una entrada visible no implica acciones visibles.
- **RN-0.S.5** Las entradas de etapas no implementadas no aparecen como acciones activas aunque el permiso exista en la matriz (la matriz carga permisos de etapas futuras solo como datos). Cuando la etapa se implemente, la entrada aparece sin cambiar la política si el permiso ya estaba declarado.
- **RN-0.S.6** Los códigos de permiso que usa el frontend son los de la matriz generada del backend (`docs/seguridad/matriz-roles-permisos.md`, singular `recurso.accion`: `profesional.leer`, `documento.leer`, `credencial.leer`, `contenido.leer`, `auditoria.leer`, `usuario.leer`, `usuario.validar`, `panel.leer`…). Los códigos plurales del borrador actual (`profesionales.leer`, `roles.asignar`, `usuarios.leer`…) son provisorios y se alinean en las tareas; la divergencia interna del backend sobre el permiso de asignación de roles queda en PA-0.20.

#### H-0.S.8 — el menú muestra exactamente lo que los permisos habilitan

- **Dado** una sesión de secretaría ficticia cuya `/v1/auth/me` responde 200 con `permisos` que incluyen `profesional.leer`, `documento.leer`, `credencial.leer`, `contenido.leer`, `usuario.leer` y `usuario.validar`, sin `auditoria.leer`
- **Cuando** abre `/panel`.
- **Entonces** el menú muestra Legajos, Documentación, Credenciales, Usuarios y el sitio público, y **nunca** muestra el enlace «Auditoría» en ningún punto del HTML. La aserción accesible principal es la ausencia de `getByRole('link', { name: 'Auditoría' })`.
- Test e2e: `e2e/etapa-0/menu-permisos.spec.ts › «secretaría no ve Auditoría en el menú»`.

#### H-0.S.9 — una persona con varios roles ve la unión

- **Dado** una sesión ficticia con roles `secretaria` y `profesional` cuya `/v1/auth/me` responde 200 con la unión de permisos de ambos
- **Cuando** abre `/panel`.
- **Entonces** ve las entradas de secretaría y además el selector de zona hacia `/profesional`, y en `/profesional` ve «Mi legajo» y «Mi credencial» porque `profesional.leer` y `credencial.leer` están con alcance `propio`.
- Test e2e: `e2e/etapa-0/menu-permisos.spec.ts › «muestra la unión de entradas para una persona con dos roles»`.

#### H-0.S.10 — el administrador de la institución entra con su acceso mínimo

- **Dado** una sesión ficticia de `administrador_institucion` cuya `/v1/auth/me` responde 200 con `usuario.leer`, `usuario.validar`, el permiso de asignación de roles, `personal.designar` y `auditoria.leer`, sin `profesional.leer`
- **Cuando** abre `/panel`.
- **Entonces** el menú muestra Usuarios y Auditoría, y no muestra Legajos, Documentación ni Credenciales, porque su acceso es el mínimo de la matriz.
- Test e2e: `e2e/etapa-0/menu-permisos.spec.ts › «administrador de institución ve solo usuarios y auditoría»`.

#### H-0.S.11 — permiso retirado entre la carga y el clic

- **Dado** una persona tenía `contenido.leer` al cargar el menú y lo perdió antes del clic
- **Cuando** abre `/panel/sitio-publico` y la API simulada responde 403 `problem+json` con `requestId` `<uuid>`.
- **Entonces** ve «No tiene permiso para ver esto. Código para soporte: <requestId>» sin datos, igual que H-0.S.2, y en la próxima carga el menú ya no muestra la entrada.
- Test e2e: `e2e/etapa-0/menu-permisos.spec.ts › «el 403 gana aunque el menú haya ofrecido la entrada»`.

#### Tabla de entradas del menú por permiso y rol

Construida desde la [matriz generada del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/seguridad/matriz-roles-permisos.md) más los permisos nuevos de la tanda 2026-12-14 (`panel.leer`, `profesional.exportar`, `documento.revisar`, `formacion.validar`). «A definir» de la matriz se implementa como denegado, así que la entrada no aparece. Roles: P presidencia, S secretaría, T tesorería, AI administrador de la institución, Prof profesional.

| Entrada del menú                       | Permiso que la habilita                        | P                    | S                    | T                             | AI                            | Prof   |
| -------------------------------------- | ---------------------------------------------- | -------------------- | -------------------- | ----------------------------- | ----------------------------- | ------ |
| `/panel` Inicio del panel              | membresía validada (indicadores: `panel.leer`) | sí, con indicadores  | sí, con indicadores  | sí, sin indicadores (PA-1.15) | sí, sin indicadores (PA-0.R2) | no     |
| `/panel/legajos`                       | `profesional.leer`                             | sí                   | sí                   | sí                            | no                            | no     |
| `/panel/documentacion`                 | `documento.leer`                               | sí                   | sí                   | sí                            | no                            | no     |
| `/panel/credenciales`                  | `credencial.leer`                              | sí                   | sí                   | no                            | no                            | no     |
| `/panel/usuarios`                      | `usuario.leer`                                 | sí                   | sí                   | no                            | sí                            | no     |
| `/panel/auditoria`                     | `auditoria.leer`                               | sí                   | **no**               | no                            | sí                            | no     |
| `/panel/sitio-publico`                 | `contenido.leer`                               | sí                   | sí                   | no                            | no                            | no     |
| `/panel/agenda` (etapa 2)              | `turno.leer`                                   | futura, solo lectura | futura, solo lectura | no                            | no                            | no     |
| `/panel/finanzas` (etapa 5)            | `movimiento.leer`                              | no (A definir)       | no (A definir)       | futura                        | no                            | no     |
| `/panel/historia-clinica`              | `historia.leer`                                | no                   | no                   | no                            | no                            | no     |
| `/profesional` inicio                  | membresía validada con rol `profesional`       | —                    | —                    | —                             | —                             | sí     |
| `/profesional/mi-legajo`               | `profesional.leer` (alcance propio)            | —                    | —                    | —                             | —                             | sí     |
| `/profesional/mi-credencial`           | `credencial.leer` (alcance propio)             | —                    | —                    | —                             | —                             | sí     |
| `/profesional/mi-agenda` (etapa 2)     | `turno.leer` (alcance propio)                  | —                    | —                    | —                             | —                             | futura |
| `/profesional/mis-pacientes` (etapa 4) | `historia.leer` (alcance propio)               | —                    | —                    | —                             | —                             | futura |

Notas de la tabla:

- Las celdas «A definir» del inicio del panel son preguntas del backend: PA-1.15 para tesorería y PA-0.R2 (anexo de usuarios) para el administrador de la institución. Hasta cerrarse, los indicadores no se muestran.
- «Auditoría» es el cambio de la reunión: presidencia y administrador de la institución la ven; **secretaría no**; tesorería no.
- `/panel/historia-clinica` no aparece como acción para ningún rol del panel, porque ninguno tiene `historia.leer` (los datos clínicos no llegan a roles administrativos). Si se mantiene la ruta informativa de P-35, es sin entrada de menú activa.
- Las acciones internas siguen la matriz fina: emitir o revocar credencial exige `credencial.emitir`/`credencial.revocar` (P y S); validar registros exige `usuario.validar` (S y AI); revisar documentación exige `documento.revisar` (P y S); la exportación CSV exige `profesional.exportar` (P y S; T y AI denegados hasta PA-1.15); designar personal exige `personal.designar` (solo AI).
- `administrador_plataforma` no entra a ninguna zona de este frontend: la matriz le niega el negocio de los tenants.
- El paciente no inicia sesión; sigue sin entrada en ningún menú.

### 15.2 Preguntas abiertas sumadas por esta actualización

- **PA-0.20** La matriz generada del backend usa `usuario.asignar_rol` y el anexo de usuarios usa `rol.asignar`/`rol.retirar` para el mismo permiso, con valores de matriz que además difieren para presidencia. ¿Qué códigos devuelve `/v1/auth/me` y cuáles declara la política de rutas del frontend? Mientras tanto la política nombra la acción de asignación una sola vez y la tabla de entradas no depende de ese código para mostrar `/panel/usuarios` (basta `usuario.leer`).

### 15.3 Tareas sumadas por esta actualización

- **T-0.S.9** — Alinear el catálogo de códigos de permiso del frontend (`src/lib/auth/permisos.ts`) y la tabla de respaldo `PERMISOS_POR_ROL` con la matriz generada del backend: códigos en singular, secretaría sin `auditoria.leer`, tesorería sin credenciales y administrador de la institución con su acceso mínimo. El respaldo solo aplica mientras `/me` no traiga `permisos` y tiene que coincidir celda por celda con la matriz.
- **T-0.S.10** — Construir el menú del panel y del profesional únicamente desde los permisos efectivos de la sesión según la tabla de la sección 15.1, con la unión para varios roles y sin entradas activas de etapas no implementadas.
- **T-0.S.11** — Declarar en la política de rutas las entradas nuevas o ajustadas (`panel.leer` para los indicadores del inicio cuando exista la pantalla) y resolver la asignación de roles según PA-0.20 cuando el backend la cierre.
- **T-0.S.12** — Tests Vitest de la tabla permiso → entrada (incluida la ausencia de «Auditoría» para secretaría y el acceso mínimo del administrador de la institución) y tests Playwright de H-0.S.8 a H-0.S.11.
