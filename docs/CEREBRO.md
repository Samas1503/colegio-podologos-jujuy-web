# Cerebro

Última actualización: 2026-12-13.

Contexto corto para retomar el trabajo. Las specs largas están enlazadas. No copiarlas acá.

## Qué es

Sitio web del Colegio de Podólogos de la Provincia de Jujuy (Ley 5784/18, confirmada por el listado oficial en la orden del 2026-12-15; configurable en `src/config/sitio.ts`). Legajos, credencial con QR, turnos, portal, historia clínica y finanzas, en cinco etapas más una sexta planificada (comisión por uso del sistema). Mobile-first, para adultos mayores y para el personal con el teléfono en la atención.

## Relación con el backend

La API genérica y multi-tenant es [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api) (NestJS, Supabase/Postgres, `/v1`).

Cerebro del backend: [docs/CEREBRO.md](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/CEREBRO.md).

Este frontend es un tenant (`colegio-podologos-jujuy`). No reimplementa reglas de negocio que correspondan al servidor. El contrato que espera está en [integracion-api.md](integracion-api.md) y es un borrador.

## Etapas

| #   | Etapa                                                         | Estado                                                                                                                           | Spec detallada                                            |
| --- | ------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| 0   | Fundación UX y sistema de diseño, transversal                 | Implementada en `dev` dentro del alcance de la fase 1. Pendiente la validación final contra el backend real.                     | [spec](specs/etapa-0-fundacion-ux-y-sistema-de-diseno.md) |
| 1   | [Legajos y credencial QR](etapas/01-legajos-y-credencial.md)  | Implementada en `dev` dentro del alcance de la fase 1, con la adenda provisional del legajo. Pendiente P-46 y el contrato final. | [spec](specs/etapa-1-legajos-y-credencial.md)             |
| 2   | [Agenda de turnos](etapas/02-agenda-de-turnos.md)             | Spec y UX listas. No implementada; próximo entregable funcional.                                                                 | [spec](specs/etapa-2-agenda-de-turnos.md)                 |
| 3   | [Portal público](etapas/03-portal-publico.md)                 | Implementada en `dev` dentro del alcance de la fase 1. Pendientes indexación, fuentes y validación final del contrato.           | [spec](specs/etapa-3-portal-publico.md)                   |
| 4   | [Historia clínica](etapas/04-historia-clinica.md)             | Spec avanzada. No implementada; zonas del pie, anatomía y contrato sin cerrar.                                                   | [spec](specs/etapa-4-historia-clinica.md)                 |
| 5   | [Gestión económica](etapas/05-gestion-economica.md)           | Spec lista. No implementada; sin importes, moneda ni conceptos cerrados.                                                         | [spec](specs/etapa-5-gestion-economica.md)                |
| 6   | [Comisión por uso del sistema](etapas/06-comision-por-uso.md) | Planificada (~1 año). No implementar hasta su aprobación.                                                                        |

## Decisiones

Índice en [adr/README.md](adr/README.md).

- 0001: App Router, grupos `(publico)`, `(panel)`, `(profesional)`, URLs `/panel` y `/profesional`.
- 0002: Tokens de la credencial, Atkinson Hyperlegible, oro sin texto sobre claro, botones de 48px.
- 0003: Cliente `/v1` borrador, encabezado `X-Tenant-Slug`, respuestas `unknown`.
- 0004: Guardias transitorias que avisaban y no autenticaban; reemplazada en parte por 0005.
- 0005: Sesión y guardias por permiso desde `/v1/auth/me`.
- 0006: Íconos del código interno de afecciones solo para profesionales.

## Convenciones

Español claro en la interfaz, trato de usted. Commits convencionales. Node 22. Vitest 3. Nada de secretos, precios ni datos personales. Detalle en [AGENT.md](AGENT.md) y [CONTRIBUTING.md](../CONTRIBUTING.md).

## Estado del código

`dev` incorpora el merge de `feat/fase-1`: etapas 0, 1 y 3 implementadas en frontend dentro del alcance de la fase 1. La app consume `NEXT_PUBLIC_API_BASE_URL`; sesión en cookie httpOnly con el ingreso dev del backend, guardias por permiso, auditoría por `X-Request-Id` generado fuera del prerender con `await io()` y borrado lógico en contenidos. Plan y work items en [plan-fase-1.md](plan-fase-1.md); matriz de rutas por rol en [matriz-rutas-roles.md](matriz-rutas-roles.md). Tests: Vitest y Playwright contra la API simulada de `e2e/api-simulada/` (datos ficticios); el CI corre también e2e. La validación de punta a punta completa contra el backend real sigue pendiente. No hay despliegue productivo. Specs por etapa en `docs/specs/`; estado consolidado por etapa en [roadmap.md](roadmap.md).

## Registro de decisiones

- **2026-12-15.** Autenticación única por credenciales propias del backend; Supabase descartado como proveedor de Auth porque la infraestructura real es Neon y no existe proyecto de Supabase — decisión del usuario, registrada en [ADR 0007](adr/0007-autenticacion-propia-del-backend.md). El ingreso con Google implementado en la rama de la reunión se excluyó del merge de integración; los estados de cuenta de `evaluarAccesoCuenta` se conservan porque se deciden solo por `/v1/auth/me`, agnósticos del proveedor. El ADR 0023 del backend queda sin piso técnico y corresponde revisarlo en ese repositorio. La compuerta `panel.leer` que deja a tesorería fuera del panel operativo (mientras PA-1.15 esté abierta) queda confirmada por el usuario.
- **2026-12-15.** Rama `feat/reunion-13-12-etapas-1-3` (orden `ORDEN-IMPL-REUNION-13-DIC-ETAPAS-1-3.md`): correcciones de la reunión 2026-12-13 en las etapas 1 y 3, con el rediseño de `dev` mergeado dos veces (footer y encabezado flotante) y las pantallas nuevas adaptadas al lenguaje «Holo». Lo nuevo: circuito completo de documentación del legajo (presentación propia con subida de archivo en `/profesional/mi-documentacion`, revisión con motivo en la ficha, estados siempre con ícono y texto); bloqueo de emisión con la lista de faltantes enlazada — la situación de cada tipo se deriva en la acción porque el `409` del contrato solo trae `{codigo, nombre}` (RN-1.19); validación/revocación de formación contra respaldo aprobado y orden de exhibición especializaciones primero con perfil público solo validado; panel operativo con conteos y actividad reciente minimizada; exportación CSV como proxy autenticado del endpoint auditado con diálogo de confirmación; ingreso con Google (`@supabase/ssr`, estados uniformes sin oráculo) conviviendo con el selector dev; `/matricularme` público con idempotencia en cliente; bandeja interna de solicitudes con resolución; quejas y sugerencias en ambas zonas. Especialidades retiradas de toda superficie (RN-3.22/ADR 0011, la clave inerte se preserva en ediciones) y localidad fuera del padrón y el perfil (RN-3.23). Ley confirmada 5784/18 y deuda editorial saldada en textos (el logo vectorizado es marca oficial y no se retoca). Trampas documentadas: (1) la simulada no reinicia código entre corridas locales porque `reuseExistingServer` recicla el proceso — una instancia vieja en el puerto 3999 sirve código y seeds viejos, hay que matarla al cambiar la simulada; (2) el envío público del navegador necesita preflight CORS con `POST` e `Idempotency-Key` en la simulada, no alcanza con el CORS de la verificación; (3) `leerProblema` copiaba campo por campo y descartaba las extensiones del problem+json — al agregar una extensión nueva hay que copiarla explícitamente; (4) los tests e2e que mutan no pueden usar entidades sembradas porque los proyectos corren en paralelo sobre la misma simulada: crean su propia entidad por proyecto o usan `legajoExclusivo`. Zona gris del contrato anotada para coordinar con el backend: el catálogo `/v1/tipos-documento` lo necesita el profesional para presentar y la simulada lo sirve a todo autenticado, pero la tabla de rutas del backend lo limita al personal — definir si va un alcance propio o catálogo público.
- **2026-12-14.** La portada se rediseña siguiendo la referencia «Holo» de Dribbble en versión de tema claro, aprobada por el usuario con estas decisiones: tarjeta completamente clara (no oscura), navegación dentro del hero fiel a la referencia, giro completo 360° y pie como modelo 3D real. Implementación: la portada se mueve al grupo `(inicio)` con layout propio sin el encabezado global (el resto del sitio público lo conserva); el modelo es «Human Foot Model» de mint.gg con licencia CC0 (dominio público, sin atribución), servido desde `public/modelos/pie-humano.glb` y despojado de texturas con gltf-transform (1,2 MB → 372 KB) porque se pinta con material porcelana de museo. La escena three.js (`escena-pie.tsx`) carga con `next/dynamic` sin SSR, pausa fuera de pantalla/pestaña oculta/prefers-reduced-motion y calcula la escala del frustum visible en cada resize (nunca se recorta en ningún viewport). Las tarjetas de vidrio flotantes muestran las cifras reales de la API (la franja de estadísticas se absorbió en el hero; contadores compartidos en `src/lib/api/contadores-publicos.ts`). Trampa de axe documentada: `label-content-name-mismatch` tokeniza el texto visible y JSX come los espacios entre spans hermanos — el nombre accesible del logo quedó «Colegio de PodólogosLey» pegado hasta insertar `{" "}` explícito. Los timeouts de 20 s en `toHaveURL` del spec de portada siguen el patrón de la suite: en dev, la navegación cliente espera la compilación de la ruta destino y bajo 4 workers supera los 5 s por defecto.
- **2026-12-13.** Despliegue sandbox operativo en `https://colegio-podologos-jujuy.vercel.app` contra la API sandbox (mismo proveedor, proyecto `gestion-profesionales-api`). La función queda en región `gru1` (`vercel.json`): la API y la base Neon están en `sa-east-1` y los usuarios en Argentina; con el default `iad1` la latencia transcontinental amplificada por el patrón de detalle por legajo colgaba el stream de la vista de credenciales (pantalla en blanco, "Error in input stream" en Firefox). Verificado: credenciales renderiza completa en ~2,6 s y la home pública en ~0,6 s. El ingreso al sandbox pide la clave compartida del entorno (el backend la exige en `POST /v1/auth/dev/sesion`). La vista individual de credencial fallaba por configuración del seed del backend (base de verificación en localhost y `generarQrSvg` exige https en producción); se corrigió la configuración del tenant en la base y el seed quedó parametrizable. Degradación conocida del sandbox: las fotos de legajo no existen en el almacenamiento efímero (proxy `/api/archivos/...` 400) y caen en el avatar con iniciales, como está previsto.

- **2026-12-12.** El listado público de cursos y eventos pasa a una «cartelera»: buscador en cliente sobre lo ya cargado (la API pública no tiene `q`), chips por estado, actividad destacada y tarjetas con portada; en escritorio (≥1024px) un panel lateral sticky muestra el resumen elegido y en pantallas chicas la tarjeta navega al detalle — la tarjeta es un `submit` dentro de un `form` GET, así funciona sin JavaScript. `estadoActividad` (en `formato-fechas.ts`) clasifica con un `ahora` fijado por `connection()` para no desajustar la hidratación. El calendario público se retiró del listado (queda solo el del resumen del panel). «Agregar a mi calendario» genera el `.ics` RFC 5545 en el navegador (`src/lib/calendario/ics.ts`); «Compartir» usa `navigator.share` y cae al portapapeles. La portada real sale de `ContenidoPublico.portadaUrl` servida por el proxy `/api/publico/contenidos/[id]/portada`; sin foto se usa `PortadaIlustrada` con el acento del tema por tipo. En el panel, la sección «Portada» vive solo en la edición de cursos y eventos (en el alta el contenido todavía no existe), con `SubidorArchivos` de contexto fijo `contenidos/curso|evento` y permiso `archivos.subir`; el listado del panel muestra miniaturas.
- **2026-12-11.** Nueva tanda visual pedida por el usuario: (1) sistema de temas con seis paletas (Quebrada por defecto, Salinas en pastel, Carnaval, Yungas, Atardecer e Institucional), elegibles desde la barra lateral y el pie y guardadas por navegador; verde y oro siguen como identidad y los acentos son decorativos ([sistema de diseño](sistema-de-diseno.md#temas-de-color)); (2) «Documentación pendiente» y «Archivos» dejan de ser secciones del menú y se acceden desde Legajos, y «Credenciales» queda como acceso directo a las de todos; (3) «Cursos y eventos» y «Portal» se unifican en «Sitio público» con pestañas; (4) el inicio del panel pasa a ser un tablero de estadísticas según permisos; (5) eventos y cursos con el estilo de la referencia «Find Events» y portadas con foto. El usuario aprobó tocar el backend antes de la demo para `GET /v1/estadisticas` y las portadas públicas.
- **2026-12-10.** Plan de rediseño en tres fases, a aplicar de a poco con subagentes en paralelo (máximo dos a la vez): 1) logos SVG vectorizados del logo oficial del Colegio y usuarios de prueba solo de esta institución; 2) listado de legajos y sección de cursos/eventos; 3) perfil del profesional y credencial. Decisiones del usuario: la credencial adopta el diseño frente/dorso de su referencia pero mantiene RN-1.4 (sin DNI, vencimiento ni «Activo», con fecha de emisión); `/panel/credenciales` lista a los habilitados con emisión de faltantes e impresión en lote; el logo se vectoriza del archivo oficial que envió el usuario (la versión redibujada desde la credencial quedó descartada); los datos de contacto del dorso son oficiales y van en `SITIO.contacto`.
- **2026-12-10.** La barra lateral de panel y profesional queda acoplada al borde izquierdo a toda la altura, según la referencia «Side Panel Ui Design» elegida por el usuario: secciones «Menú» y «Otros», íconos de línea, riel contraíble a íconos con tooltip y `Drawer` de HeroUI en móvil. Detalle en la spec de la etapa 0 (navegación del panel).
- **2026-12-10.** En desarrollo se acepta cualquier preview loopback con `127.0.0.*` en `serverActions.allowedOrigins`, porque Orca/Devin proxifía `localhost` con puertos efímeros y Next no ofrece comodín documentado de puerto. La excepción no aplica en producción; el dominio productivo debe declararse explícitamente cuando exista.
- **2026-12-09.** La skill `cerebro` queda instalada en `.devin/skills/cerebro` como versión canónica para Devin; `.devin/config.json` desactiva la importación de Cursor para evitar que la copia legacy compita por `/cerebro`.
- **2026-12-09.** Sesión y guardias por permiso desde `/v1/auth/me` ([ADR 0005](adr/0005-sesion-y-guardias-por-permiso.md)). Historia clínica configurable por plantillas ([anexo B](specs/etapa-4-historia-clinica-podologica.md)). Código interno de afecciones solo para profesionales; el paciente nunca lo ve ([ADR 0006](adr/0006-iconos-del-codigo-interno-de-afecciones.md)).
- **2026-12-09.** Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.
- **2026-12-08.** Se funda el repo como frontend de un solo colegio sobre una API multi-tenant. Las cinco etapas se documentan y no se implementan. Ver ADR 0001 a 0004.
- **2026-12-08.** Specs por etapa en `docs/specs/` con etapa 0 transversal. Endpoints según OpenAPI v1 del backend (`rutas.ts` e `integracion-api.md` se alinean en la etapa 0); rol del matriculado `profesional`; QR con token opaco en `/verificar/[token]` y verificación de nombre, matrícula, habilitación y Colegio; credencial impresa 85 × 55 mm sin DNI, sin vencimiento, sin estado impreso («Activo» ya no aplica) y con fecha de emisión; se mantiene solo modo claro (ADR 0002); `--input` pasa a verde-500 por contraste 3:1; e2e contra API simulada. Contrato objetivo: v1.yaml más los cambios propuestos en las specs del backend; tiempo real por sondeo (Supabase Realtime no aplica con Neon); verificación, disponibilidad y reserva se llaman desde el navegador por el límite por IP (P-42).
- **2026-12-08.** Docs viejos alineados con docs/specs (AGENT, backlog, mapa del sitio, integración API, glosario, sistema de diseño, wireframes, UX de turnos, README, etapa 1). Código de rol `profesional` en ambos repos; “matriculado” solo como palabra de interfaz. Tiempo real: SSE por proxy de Next (afecciones) y sondeo + 409 (turnos); Supabase solo Auth. Código pendiente: T-0.01, T-0.10 y la tarea de Supabase de la etapa 0.

- **2026-12-09.** Fase 1 implementada con subagentes en paralelo y propiedad exclusiva de archivos (plan-fase-1.md). Alcance del entregable de la reunión del domingo 13/12 22:00: etapas 0, 1 y 3; la 2 pasa al próximo. Se elimina el rol `comision`; roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público. Permisos `recurso.accion` en la sesión con fallback por rol. Padrón y contenidos públicos desde el servidor con caché (60 s y 300 s). El código interno de afecciones es solo para profesionales (próximo entregable si no entra).

## Preguntas abiertas

Lista completa en [preguntas-abiertas.md](preguntas-abiertas.md). Las que traban el próximo paso:

- P-46: campos definitivos del legajo, pendientes del padrón oficial.
- Contrato de la adenda, permisos en `/me`, usuarios y restauración: propuestos por el frontend, a alinear con el backend.
- Confirmar con el Colegio el alcance de la primera entrega, hoy implementado como etapas 0, 1 y 3.
- Si el portal reemplaza a Google Sites.
- Permisos del matriculado.
- Contrato real de `/v1`, cuando el otro repo lo publique.
- Publicación en v1.yaml de los cambios propuestos por las specs del backend.
- P-29: el recordatorio necesita teléfono y la UX todavía no lo pide.

## Próximos pasos

1. Prueba de punta a punta contra el backend real y ajustes de contrato.
2. Demo el sábado 12/12; congelamiento el domingo 13/12 a las 18:00; reunión el domingo 13/12 a las 22:00.
3. Después del entregable, planificar la etapa 2 (agenda de turnos), la consulta de auditoría `/panel/auditoria` y los pendientes de contrato `/v1`.

## Bitácora de sesiones

### 2026-12-15 — Puertos de e2e configurables y cierre del PR #7

Rescatado del PR #7 (`feat/login-dni-usuarios-iniciales`, la implementación paralela de login que quedó sin mergear): los puertos de la suite e2e son configurables por entorno — `E2E_PUERTO_WEB` (defecto 3100) y `E2E_PUERTO_API` (defecto 3999) en `playwright.config.ts`, y `URL_API_SIMULADA` de `e2e/ayudantes.ts` lee el mismo `E2E_PUERTO_API` para que el reinicio de la simulada apunte al puerto correcto. Motivo: varias sesiones de desarrollo comparten la máquina y los puertos fijos chocan entre worktrees (los puertos son globales de la máquina aunque los árboles sean distintos). Verificado de punta a punta corrido en puertos personalizados (3210/3211): mock, dev server, reinicio y spec en verde. Resto del PR #7 no rescatado: duplicaba el login ya implementado y mantenía el selector dev visible en producción; el PR queda cerrado sin mergear y su código disponible en la historia.

### 2026-12-15 — Integración de la reunión 13/12 en `dev` sin el ingreso con Google

Merge de `feat/reunion-13-12-etapas-1-3` (PR #8) en `dev` con revisión profunda previa (worktree aislado: 377/377 unitarios de la rama verificados antes de integrar). Solo dos conflictos: `ingresar/page.tsx` y `e2e/api-simulada/servidor.mjs` — el del mock era una unión de handlers donde git había fusionado las llaves de cierre como contexto común y el bloque propio quedó sin cerrar. Decisiones del usuario: excluir el ingreso con Google (Supabase no existe en la infraestructura, la base está en Neon — ADR 0007) y confirmar la compuerta `panel.leer` para tesorería. La página de ingreso quedó compuesta: formulario de credenciales, estados uniformes de cuenta (`evaluarAccesoCuenta`, agnóstico del proveedor), aviso de cierre de sesión y enlace a `/matricularme`; sin selector dev ni botón Google. Se eliminaron `@supabase/ssr` y `@supabase/supabase-js` (esta última remanente sin uso desde el primer commit). Integraciones propias: el proxy CSV reenvía IP y agente con `cabecerasDelUsuario` para que la auditoría de exportación no registre la IP del servidor de Next; las tarjetas de `/panel/solicitudes-matriculacion` solapaban nombre y fecha en móvil y el nombre pasa a `basis-full` en pantallas chicas. Documentación alineada: README, AGENT e integracion-api sin Supabase, ley 5784/18 en README, skill del cerebro actualizada. Trampa crítica reconfirmada (ya anotada por la rama): una simulada filtrada de la sesión de la mañana seguía en el puerto 3999 y `reuseExistingServer` la recicló — la primera corrida de integración probó contra código pre-merge (`/v1/panel/resumen` 404) y hubo que descartarla; antes de correr e2e hay que verificar que no queden procesos viejos en 3100/3999. Verificación con infraestructura fresca: 385/385 unitarios, typecheck/lint/build verdes, suite e2e completa 818 passed / 248 skipped por diseño de matriz / 0 fallos, capturas de `/ingresar`, `/matricularme`, `/panel` operativo, `mi-documentacion` y solicitudes. Pendiente de coordinación con el backend: CORS del envío público de matricularme (preflight POST + Idempotency-Key), la zona gris de `/v1/tipos-documento` para el profesional, y la revisión del ADR 0023. Las specs detalladas todavía describen tareas de la era Supabase (p. ej. T-0.14 con `@supabase/ssr`): pasada editorial pendiente cuando el backend defina.

### 2026-12-15 — Reunión 13/12 en etapas 1 y 3, y merge del rediseño «Holo»

Implementación de la orden `ORDEN-IMPL-REUNION-13-DIC-ETAPAS-1-3.md` en la rama `feat/reunion-13-12-etapas-1-3` (worktree propio). Alcance: circuito de documentación por ítem con revisión y motivo (`/profesional/mi-documentacion` + acciones en la ficha), bloqueo de emisión por obligatorios sin aprobar con faltantes enlazados del 409, validación de formación con especializaciones primero y respaldo aprobado, panel operativo con compuerta `panel.leer` (tesorería sin tarjetas hasta PA-1.15), bandeja «Documentación pendiente» reescrita al criterio «sin importar el año» con desglose por situación, exportación CSV como proxy del endpoint auditado del backend, solicitud pública de matriculación en `/matricularme` (idempotencia conservada en reintento y regenerada al editar, 429 con mensaje exacto, éxito sin id ni seguimiento), bandeja interna `/panel/solicitudes-matriculacion` sin contacto en filas, quejas y sugerencias (envío del profesional sin casilla de lectura, bandeja solo de presidencia mientras PA-3.15 esté abierta), ingreso con Google (ADR 0023 del backend) conviviendo con el driver `dev`: estados decididos solo por `/v1/auth/me` (403 uniforme, membresía pendiente, validada) y callback con intersticio «Terminando el ingreso…». Especialidades retiradas de toda superficie (RN-3.22/ADR 0011) y ley configurable en 5784/18 confirmada por la orden. Merge de `origin/dev` con el rediseño «Holo» en dos tandas (la segunda con el encabezado flotante): el rediseño mandó en lo visual y la lógica de la reunión en lo funcional; pantallas nuevas adaptadas a tarjeta flotante, radios generosos, acentos `-texto` con contraste AA y píldoras. Matriz de rutas (ts + doc) y mapa del sitio actualizados en el mismo cambio. Cierre: suite e2e completa en verde localmente (816 passed, 248 skipped por diseño de matriz solo-escritorio, 0 fallos) y PR #8 abierto a `dev` sin mergear. Lección operativa: un `node e2e/api-simulada/servidor.mjs` viejo en el puerto 3999 es reciclado por `reuseExistingServer` sin el código nuevo y enmascara los cambios — matar el proceso antes de correr e2e tras editar `e2e/api-simulada/`. Otra lección: los tests e2e que mutan seeds compartidas deben ser autocontenidos (alta propia) porque los proyectos corren en paralelo. Sigue sin endpoint la materialización del primer ingreso Google (PA-0.17).

### 2026-12-15 — Sitio público al lenguaje «Holo»

Estandarización visual de todas las páginas públicas `(publico)` y del marco (encabezado + pie) con el brief del lenguaje de la portada. Cambios: el pie `PiePublico` pasa a tarjeta oscura flotante (`rounded-[2rem]/[2.5rem] bg-marca-oscura` con `halo-acento` de oro y verde), navegación secundaria y datos de contacto como píldoras `rounded-full` con chips de ícono dorados, acento `h-1 w-28 bg-oro` interior en lugar de la franja de borde. En el encabezado, los enlaces de navegación pasan a píldoras `rounded-full px-4` y «Ingresar al portal» a píldora dorada `bg-oro text-verde-950` (el `MenuMovil` quedó igual). Las páginas adoptan `tarjeta-flotante` + título `text-3xl md:text-4xl font-bold tracking-tight` con eyebrow en `CLASES_ACENTO[n].texto` mayúsculas: padron (acento-1 «Padrón público»), cursos (acento-1 «Capacitación»), eventos (acento-2 «Agenda»), verificar (acento-1 «Credencial digital» + halos heroicos), verificar/[token] (misma firma, estado de error verificado), autoridades, legislacion, reservar, ingresar y profesionales/[profesionalId]. Componentes: `lista-padron` y `esqueleto-padron` a `rounded-2xl`; `detalle-capacitacion` con encabezado `tarjeta-flotante` (eyebrow Curso/Evento) + segunda tarjeta para el cuerpo `ContenidoMarkdown`; cartelera/filtros/listado/tarjeta de capacitaciones a `rounded-2xl`; `pieza-verificacion` y `cabecera-perfil` con tracking ajustado. Sin cambios de lógica ni contratos. Verificación: typecheck, lint y 354 tests en verde; capturas en `/tmp/holo/publico/` (1440×900 y 390×844) contra la API real. Pendiente: `/verificar/[token]` solo se pudo capturar en estado de error (sin token válido en la API) y `/profesionales/[id]` 404 porque el padrón público no expone ids — revisar cuando haya datos.

### 2026-12-15 — Núcleo del panel al lenguaje «Holo»

Estandarización visual del núcleo del panel (barra lateral, inicio/tablero, legajos, credenciales y agenda) siguiendo el brief del lenguaje de la portada, en versión densa de herramienta de trabajo (sin halos ni tipografía heroica). Cambios: ítems del riel oscuro y botones de la barra en `rounded-full` (el marcador dorado del activo quedó dentro de la píldora); los indicadores del tablero pasan de tarjetas con degradado a tarjetas neutras `rounded-2xl border bg-card shadow-sm` con el ícono en chip `size-11 rounded-2xl bg-acento-N-suave text-acento-N-texto` (rotando 1–4); títulos de página `text-2xl md:text-3xl font-bold tracking-tight`; contenedores ad-hoc y contenedores de tabla a `rounded-2xl` con `overflow-hidden`; pestañas de estado y el conmutador frente/dorso de la credencial a píldoras. Sin cambios de lógica, rutas ni comportamiento. Verificación: typecheck, lint y los 354 tests en verde; se actualizó una aserción de `graficos.test.tsx` (el chip del acento reemplazó al `degradado-acento-N` en `TarjetaIndicador`). Capturas en `/tmp/holo/panel-nucleo/` (escritorio 1440×900 y móvil 390×844) contra la API simulada.

### 2026-12-13 — El VERCEL_TOKEN del autodespliegue expira/rota: fix temporal aplicado

El token del CLI copiado como `VERCEL_TOKEN` dejó de ser válido a las ~30 h («The token provided via the --token option is not valid»): dos pushes seguidos no desplegaron. Causa probable: el token del CLI expira y el CLI lo renueva solo con su `refreshToken` — el workflow no puede. Fix aplicado: `vercel whoami` fuerza la renovación y se re-copió el token vigente de `~/.local/share/com.vercel.cli/auth.json` al secret con `gh secret set VERCEL_TOKEN`; rerun del workflow en verde. **Resuelto el 2026-12-14**: el responsable creó un token dedicado en el dashboard (`vercel.com/account/tokens`) y quedó en el secret `VERCEL_TOKEN`; ya no depende del token rotativo del CLI. Si algún día falla con «token not valid», revisar que el token dedicado no haya sido revocado o expirado en el dashboard. Ojo: `VERCEL_OIDC_TOKEN` del `.env.local` (lo escribe `vercel link`) NO sirve como token de API — da 403 — y nada en `.env.local` llega a GitHub Actions.

### 2026-12-13 — CI de `dev` en verde (formato y e2e)

Prettier en 13 archivos. Los timeouts de la e2e en CI venían de `next dev` en frío y cargado: compilación por ruta, validación de navegación instantánea en cada carga y `networkidle`, que no llegaba nunca. Arreglo: validación apagada solo en e2e, `esperarCarga` (espera la hidratación marcada por `MarcaHidratacion`) en lugar de `networkidle`, precompilación de todas las rutas en `preparacion` y títulos únicos por reintento en el panel de contenidos. Pendiente: evaluar correr la e2e contra `next build && next start` (requiere resolver el ingreso dev en producción).

### 2026-12-13 — Rediseño de la portada pública con referencia visual

La portada (`/`) se rediseñó siguiendo una referencia visual tipo landing médica aportada por el usuario, adaptada a la institución. Decisiones:

- Estructura: hero + franja de estadísticas superpuesta (margen negativo), «El Colegio», seis funciones en grilla, pasos de verificación en timeline vertical zig-zag, banner CTA con degradado de acento, próximas capacitaciones, acordeón de preguntas frecuentes (details/summary nativo, con JSON-LD FAQPage) y accesos rápidos.
- NO se copiaron de la referencia: testimonios de pacientes, fotos de personas, formulario de turnos, logos de partners ni newsletter — no aplican o serían contenido inventado para una institución real.
- Las cifras de la franja son reales: el contrato público pagina por cursor sin `total`, así que `franja-estadisticas.tsx` recorre páginas con tope defensivo de 20 («N+» si se alcanza). Si la API falla, la cifra se oculta y la portada nunca se rompe. «Profesionales habilitados» es honesto porque el padrón público ya filtra solo habilitados.
- El banner usa `degradado-acento-1`: en temas pastel el texto pasa a oscuro automáticamente por los tokens de contraste del sistema de temas. Verificado en quebrada y salinas.
- El h1 exacto y los nombres de los tres enlaces del hero se conservaron porque `e2e/portada.spec.ts` depende de ellos.

### 2026-12-13 — Autodespliegue a producción con GitHub Actions

Cada push a `dev` despliega solo a producción en Vercel (~1,5 min), sin CLI manual. Cómo quedó armado:

- Workflow `.github/workflows/deploy-vercel.yml`: regenera `.vercel/project.json` desde secrets y corre `vercel deploy --prod` (el build es en servidores de Vercel, que ya tienen las variables de entorno del proyecto).
- Secrets del repo: `VERCEL_TOKEN`, `VERCEL_ORG_ID`, `VERCEL_PROJECT_ID`. OJO: `VERCEL_TOKEN` es el token del CLI local del usuario — la API no permitió crear uno dedicado (403 «Cannot create tokens for this app»). Si el usuario cierra sesión del CLI o rota el token, el autodespliegue se rompe en silencio: hay que actualizar el secret con `gh secret set VERCEL_TOKEN`.
- La integración nativa Vercel-GitHub NO se pudo usar: la app de GitHub de Vercel no está instalada/verificada para este repo privado (instalarla pide el flujo web del usuario). Si algún día se instala, conviene apagar el workflow para no duplicar despliegues — a cambio se ganan previews por PR, que hoy no existen (y el CORS del backend no los permitiría: origen exacto).
- En el mismo push corre también el workflow CI (formato, lint, tipos, test y build): un deploy verde no implica CI verde, mirar ambos.

### 2026-12-13 — Despliegue del sandbox en Vercel para la demo

El frontend quedó desplegado en `https://colegio-podologos-jujuy.vercel.app` (proyecto Vercel `colegio-podologos-jujuy`, cuenta del usuario) apuntando al backend `https://gestion-profesionales-api.vercel.app` que desplegó la otra sesión sobre Neon cloud. Datos todos ficticios. Decisiones y trampas:

- El proyecto se creó por CLI y quedó con framework «Other» (sitio estático, 404 en todo): se corrigió a Next.js con `vercel project update <nombre> --framework nextjs --yes` y redespliegue.
- Las variables de producción son `NEXT_PUBLIC_API_BASE_URL` (va horneada en el build, también en el `connect-src` del CSP de next.config), `NEXT_PUBLIC_APP_URL`, `NEXT_PUBLIC_TENANT_SLUG=colegio-podologos-jujuy` y `AUTH_PROVEEDOR=dev`. Cambiarlas exige rebuild.
- `CORS_ORIGINS` del backend quedó exactamente en la URL del frontend (origen exacto, sin comodines: no cubre previews); tras cambiarla hay que redesplegar el backend (`vercel redeploy <url-produccion> --target production`). Los valores Secret no se pueden leer por CLI (`[SENSITIVE]`).
- La protección SSO de Vercel (`all_except_custom_domains`) aplica a los alias de deployment pero no a la URL de producción del proyecto, que queda pública.
- El login del sandbox pide la «Clave del entorno» (ver la entrada de esta fecha sobre el ingreso dev); el valor lo tiene el usuario, no está en el repo.
- Pendiente de producción real, no de demo: Supabase Auth, dominio propio, protección de previews si se usan, y toda la lista operativa del cerebro del backend (PGlite/auth dev prohibidos en producción).

### 2026-12-13 — Ingreso dev con clave de entorno para el sandbox desplegado

El backend desplegado en Vercel (sandbox de la demo, datos ficticios) protege el ingreso dev con `DEV_LOGIN_CLAVE` —configurada por la otra sesión— y el frontend bloqueaba el ingreso dev en producción, así que el panel desplegado era inaccesible. Por decisión del usuario, `/ingresar` muestra ahora el campo «Clave del entorno» solo cuando corre en producción (obligatorio, tipo password): la clave la escribe quien presenta la demo y viaja en el cuerpo del login; la validación se repite en la action y en el proveedor, y un 401 se traduce como «La clave del entorno no es correcta» (el backend responde 401 uniforme, pero el usuario se elige de lista, así que un 401 es la clave). El aviso amarillo pasa a «Entorno de demostración» en producción. En desarrollo nada cambia: el campo no aparece y la clave no viaja. Verificado: typecheck, lint, 353/353 unitarios y e2e de ingresar en verde.

### 2026-12-13 — Correcciones del usuario: huella real del emblema, inicio sin accesos y «Agenda de eventos»

Tres correcciones del usuario sobre la tanda visual ya commiteada. 1) La ilustración de la huella (loader de pasos y decoración del hero) era una elipse con cuatro círculos que leía como huella de perro: se reemplazó por la huella real del emblema oficial —dedos, planta en forma de gota y caduceo— extraída subpath por subpath de la vectorización potrace con un parser propio de SVG (los flags concatenados de los arcos rompían el parseo naive; los dos subpaths de la gota inferior con el mapa se excluyeron), medida la tinta rasterizada para un viewBox ajustado, y quedó en `trazados-logo.json` como `huella` para regenerar desde una sola fuente. 2) El inicio del panel ya no muestra accesos rápidos (la barra lateral alcanza) y la fecha de hoy quedó en la esquina superior derecha del encabezado. 3) La sección «Sitio público» pasó a llamarse «Agenda de eventos» en el menú y el título de la página, porque el nombre anterior no representaba el objetivo de la vista; la ruta `/panel/sitio-publico` no cambia y los enlaces «Ver sitio público» hacia la portada conservan su nombre. Verificado: 349/349 unitarios, typecheck, lint y los specs de panel-inicio, panel-contenidos, permisos, portada y barra lateral en verde.

### 2026-12-13 — Revisión de las fases D y E, verificación completa y correcciones de la simulada

Revisión de la tanda visual completa antes del freeze: capturas de todas las pantallas nuevas por rol y tamaño y lectura del código de los dos subagentes. Correcciones propias: las tarjetas indicadoras del tablero truncaban el texto («documentació…») —etiqueta más corta y detalle en una línea— y `rangoHorario` mostraba la hora duplicada cuando inicio y fin coincidían («06:25 – 06:25 h»). Al correr la suite completa salieron dos defectos viejos de la API simulada: no implementaba el filtro `estadoValidacion` del contrato real —`/panel/usuarios` listaba todo en cualquier pestaña y el spec de usuarios no podía pasar— y las carreras entre proyectos paralelos (un reinicio borraba las entidades del proyecto vecino), que se eliminaron de raíz moviendo el reinicio al proyecto `preparacion`, una sola vez antes de toda la suite; los reintentos defensivos de `panel-contenidos` quedaron innecesarios y se retiraron. Verificación final: 349/349 unitarios, typecheck, lint, compilación de producción y suite e2e completa en verde —921 tests, 713 pasados y 208 saltados por diseño, con 2 workers y reintentos porque el otro agente cargaba la máquina con la suite del backend; una corrida anterior con carga mía en paralelo mostró que los únicos fallos eran timeouts de contención y los mismos specs pasaban solos—. Pendiente como siempre: la migración de portadas en Neon `dev` para verlo con datos reales —ya sin bloqueo de la agenda, que el otro agente commiteó— y el push, que espera la orden del responsable.

### 2026-12-12 — Cartelera de cursos y eventos con portadas y sección Portada

Se rediseñó `/cursos` y `/eventos` como cartelera: buscador en cliente (sin tildes), chips de estado (próximas/en curso/terminadas), destacada, grilla con portadas, panel lateral sticky en escritorio con acciones `.ics` y compartir, y detalle con el mismo lenguaje + JSON-LD. Nuevos: `cartelera-capacitaciones`, `portada-capacitacion`, `portada-ilustrada`, `acciones-capacitacion` y `src/lib/calendario/ics.ts` (con tests); se retiró `listado-interactivo`. En el panel: `seccion-portada` en la edición de cursos/eventos y miniaturas en `lista-contenidos`. La API simulada vincula la imagen subida (`entidadTipo=contenido`, contexto `contenidos/*`) como portada con validación de tipo. Corrección de revisión: `rangoHorario` colapsa a una sola hora cuando ambas puntas coinciden («06:25 h» en vez de «06:25 – 06:25 h»).

### 2026-12-12 — Fase D: el inicio del panel es un tablero de estadísticas

`/panel` dejó de ser una lista de secciones y pasó a ser un tablero: saludo con el tenant y la fecha, accesos rápidos filtrados por permiso (`tienePermiso` sobre `enlacesPanel`), cuatro tarjetas indicadoras (matriculados, habilitados con porcentaje, documentación pendiente del año y próximas actividades) y gráficos por bloque: dona de estado de la matrícula con colores semánticos, faltantes por tipo, especialidades, altas por año, localidades, credenciales emitidas por mes con anillo de vigencia, actividades por mes, usuarios por estado con pendientes destacados y actividad de 30 días con movimientos recientes. Los datos salen de `GET /v1/estadisticas` y cada bloque se renderiza solo si llega no-nulo (el backend ya responde null sin el permiso de base: nunca se deduce del rol). Encabezado y accesos quedan en su propio Suspense: un fallo de estadísticas muestra un aviso y no bloquea la navegación. Componentes nuevos en `src/components/tablero/` con transformaciones puras testeadas (claves «AAAA-MM»/«AAAA-MM-DD» a UTC para no re-desplazar la zona de Jujuy). Corrección de revisión: las tarjetas indicadoras truncaban el texto («documentació…»); ahora el detalle queda en una línea con `hyphens` y texto más corto.

### 2026-12-11 — Fases A, B y C: temas, backend de estadísticas y Legajos/Sitio público

Tanda visual del usuario implementada en paralelo con subagentes. **A:** sistema de temas con seis paletas verificadas AA (`src/config/temas.ts` como fuente única, tokens `--acento-N` y `--grafico-N`, script pre-pintado en el layout y selector en barra lateral y pie) y componentes de gráficos propios (`src/components/graficos/`) con esos tokens. **B (backend, commit 1351ee4):** `GET /v1/estadisticas` con bloques por permiso de base y portadas públicas de cursos/eventos (la imagen más reciente subida con `entidadTipo=contenido` y contexto `contenidos/curso|evento`); se commiteó solo lo nuestro porque otro agente trabajaba la agenda en el mismo repo. **C:** «Documentación pendiente» y «Archivos» dejan el menú y viven dentro de Legajos (`?vista=documentacion` y la sección «Archivos del legajo» en la ficha), y «Cursos y eventos» + «Portal» se unifican en «Sitio público» con pestañas por tipo; las rutas viejas redirigen conservando parámetros. Plomería: cliente de estadísticas, permiso `estadisticas.leer`, proxy de portada pública y API simulada con las mismas compuertas por rol.

### 2026-12-10 — Fase 3: perfil del profesional y credencial

Perfil con la referencia del usuario en la ficha interna, «Mi legajo» y el perfil público (este sin datos privados ni foto privada): cabecera con foto, formación en línea de tiempo, tarjetas de credencial y documentación y actividad reciente; la foto se sube al contexto `profesionales/foto`. Credencial de frente y dorso con el logo oficial y RN-1.4 intacta; impresión de 85 × 55 mm por cara con páginas nombradas. `/panel/credenciales` lista a los habilitados, emite las faltantes en lote e imprime en A4 a doble faz. Las pestañas-enlace y el cambio de cara usan enlaces y botones nativos: las pestañas de React Aria perdían el clic en pantallas táctiles emuladas. Se agregó Suspense en `/panel/archivos`. En el backend local quedó una foto ilustrativa para el legajo ficticio MP-0027.

### 2026-12-10 — Fase 2: listado de legajos y cursos/eventos

`/panel/legajos` tomó el estilo de la referencia: totales del registro, pestañas de estado con conteo, buscador, tabla con avatar y exportación CSV. Quedaron listos para la fase 3 `AvatarProfesional` y `fotosDeProfesionales`. Cursos y eventos públicos suman resumen, destacados en curso con portada ilustrada, próximos con fecha grande, calendario HeroUI con días marcados y filtro por día; el panel de cursos suma totales, calendario de publicados y borradores, y listado en tarjetas. Sin inscriptos ni asistentes: es del anexo de la etapa 3. `formatearFechaHora` pasó a «8 de diciembre de 2026, 10:30 h», igual en servidor y navegador, y eso cerró el desajuste de hidratación de `/panel/cursos`. Verificado: 217 unitarios, build y 303 e2e. Pendiente: fase 3 (perfil y credencial).

### 2026-12-10 — Fase 1: logos del Colegio y usuarios de prueba propios

Se vectorizó el logo oficial del Colegio (huella con caduceo, gota con el mapa de Jujuy y leyenda condensada) y se armó el sistema de marca: isotipo, logo horizontal, vertical, insignia y sello en `public/marca/`, componente `LogoColegio`, `ImagenLogo` para el cromo con archivos cacheables, íconos de app y pestaña propios, y uso en encabezado, pie, barra lateral y verificación. Los trazados se aligeraron (JSON de 34 KB, logo horizontal de 17 KB) y no entran al bundle del cliente. El pie publica el contacto oficial desde `SITIO.contacto`. El selector de ingreso dejó de mostrar usuarios de otras instituciones; el backend los conserva para sus pruebas de aislamiento. Pendiente: Fase 2 (legajos y cursos/eventos).

### 2026-12-10 — Barra lateral acoplada con riel contraíble

Se rediseñó la navegación de las zonas privadas: barra verde oscuro pegada al borde izquierdo y fija al desplazar, marca con huella, secciones «Menú» y «Otros» (sitio público y verificar matrícula en el panel; sitio público y PDF de requisitos 2026 en el profesional), ítem activo en pastilla con marcador oro y `aria-current`, bloque de sesión con avatar e institución y salida legible. Se contrae a un riel de íconos con tooltips de HeroUI; en móvil, barra superior con botón «Menú» y `Drawer` a la izquierda. `usePathname` sigue dentro de Suspense y el contraído se resuelve por CSS para no generar desajustes de hidratación. Verificado: typecheck, lint, 175/175 unitarios, build, e2e de barra lateral, ingreso, responsive y accesibilidad en verde, y login real por localhost y por la preview. Pendiente: acción primaria en pastilla de la spec y el desajuste de fechas preexistente en `lista-contenidos.tsx` (`/panel/cursos`).

### 2026-12-10 — Origen efímero de previews corregido

Se corrigió el error `x-forwarded-host`/`origin` de Server Actions al ingresar desde la preview. La causa era que la preview cambia de puerto loopback y el valor exacto hardcodeado quedaba viejo. En desarrollo se permite `127.0.0.*`; se verificó login real como secretaría desde `http://127.0.0.1:33681/ingresar` hasta `/panel` sin errores JavaScript. `npm run typecheck` pasó. Pendiente: si aparece un dominio productivo o una preview no loopback, declararlo explícitamente; las demás Server Actions quedan cubiertas en desarrollo por la misma regla, pero conviene probar sus mutaciones de punta a punta.

### 2026-12-10 — Barra lateral operativa y requisitos 2026

La navegación de panel/profesional quedó concentrada en una barra lateral desplegable con accesos según permisos, tenant/rol de la sesión y botón de cerrar sesión; el encabezado interno duplicado se retiró. Se publicó el PDF de requisitos de matriculación 2026 en `/documentos/requisitos-matriculacion-2026.pdf` y se agregó en la ficha del legajo una lista de los 15 requisitos con estados `presentado`, `falta presentar` o `sin tipo documental configurado` según los tipos documentales actuales del backend. No se publicaron importes. Pendiente: configurar en backend los tipos documentales faltantes para que el checklist sea completo.

### 2026-12-10 — Rediseño visual inicial de la portada

Se incorporó HeroUI v3 con Tailwind 4 y se renovó la portada con una composición verde/blanco inspirada en tableros modernos: credencial flotante, tarjetas con vidrio, acentos oro, microinteracciones hover, entradas animadas y huella visual podológica. Se agregó un indicador de carga con pasos de pie para rutas públicas y utilidades globales de animación respetando `prefers-reduced-motion`. Pendiente: extender el mismo lenguaje visual al resto del portal, validar visualmente en navegador y completar e2e.

### 2026-12-10 — OpenAPI runtime del backend revisado

`/docs` y `/reference` del backend sirven el mismo OpenAPI runtime: 41 rutas y 50 operaciones. Están implementadas las operaciones de health, auth/tenant, legajos, credenciales, documentos, contenidos, portal público, usuarios, personal y auditoría; siguen como stubs 501 turnos, notificaciones, webhook de WhatsApp, historia clínica y finanzas. Se adaptó el frontend al contrato implementado: normaliza `permisos` de `{codigo, alcance}` a los permisos de pantalla, separa `usuarios.leer` de `usuarios.validar`, lee la formación embebida en la ficha como lista plana y la agrupa en el cliente, usa `POST /validar` con `{resultado:"rechazado"}` para el rechazo y traduce `userId`/`estadoValidacion` al modelo de usuarios del frontend. Smoke contra el backend real: `/panel/legajos`, `/panel/usuarios`, `/panel/cursos`, `/panel/documentacion`, `/panel/credenciales`, `/profesional/mi-legajo`, `/profesional/mi-credencial`, ficha privada y perfil público devuelven 200 con datos del seed. Verificación unitaria: 175/175. Pendiente: probar de punta a punta las mutaciones y completar e2e con navegador instalado.

### 2026-12-09 — Suite e2e en verde en `feat/fase-1`

Se corrigieron las diez fallas de Playwright: `await io()` antes de generar el `X-Request-Id` en el cliente de la API (error `blocking-prerender-crypto` de Next con `partialPrefetching`), indicador de devtools oculto en e2e porque tapaba botones en celular, y aislamiento de los conteos que dependían del alta de legajos de otros tests en paralelo. Pendiente: nada de esta tarea; sigue el alcance de la fase 1.

### 2026-12-09 — Smoke local contra el backend real

Se levantó la API local con PGlite, migraciones y seed ficticio, y el frontend en `next dev`. Respondieron `/health`, `/health/ready`, el ingreso dev de `secretaria` y `profesional`, `/v1/auth/me`, las páginas públicas principales y las rutas privadas `/panel/legajos` y `/profesional/mi-legajo`. Se corrigió el cliente API para hacer `await io()` antes de generar `X-Request-Id`; Next 16 excluye ese valor aleatorio del prerender con `cacheComponents`. Verificado: typecheck, lint del archivo, Prettier y 172/172 tests unitarios. Pendiente: validación punta a punta completa de contratos y flujos de negocio contra el backend real.

### 2026-12-10 — Archivos subidos por contexto

Se integró el contrato nuevo del backend para archivos: tipos y rutas `/v1/archivos`, cliente multipart sin fijar `Content-Type`, permisos de interfaz `archivos.leer`/`archivos.subir`, página `/panel/archivos`, componente reusable de subida y proxies BFF para subir/descargar sin exponer el token en el navegador. El binario queda autenticado detrás de `/api/archivos/[archivoId]/contenido`. Verificado contra backend real: `/panel/archivos` 200 con sesión de secretaría, subida por el proxy 201, descarga por proxy 200 con el mismo hash del archivo y 175/175 tests unitarios, lint y typecheck. También quedó integrado en `/profesional/mi-legajo` con contexto fijo `documentos/legajo` y entidad propia; se verificó una subida profesional real 201 por el proxy. Pendiente: vincularlo a cursos/eventos, usuarios e historia clínica cuando esos flujos lo requieran.

### 2026-12-09 — Roadmap y estado de etapas actualizados

Se corrigió [roadmap.md](roadmap.md) para reflejar el merge de `feat/fase-1` en `dev`: etapas 0, 1 y 3 implementadas en frontend dentro del alcance de la fase 1; etapa 2 como próximo entregable; etapas 4 y 5 sin implementación; etapa 6 diferida. Se actualizaron este cerebro, la tabla de etapas, el estado del código, el resumen de ADR, las preguntas que traban el próximo paso y los próximos pasos. Pendiente: validar de punta a punta contra el backend real y cerrar los contratos y preguntas abiertas.

### 2026-12-09 — Skill cerebro para Devin

Se instaló la versión canónica en `.devin/skills/cerebro` con contexto fijo del proyecto, lectura inicial de documentos, reglas innegociables y cierre de sesión. Las referencias de `AGENTS.md`, `docs/AGENT.md`, `README.md` y `CONTRIBUTING.md` apuntan a esa versión. Devin deja de importar la configuración de Cursor en este repo para que `/cerebro` resuelva solo la skill nativa; la copia histórica `.cursor/skills/cerebro` queda para compatibilidad fuera de Devin. Pendiente: mantener la skill cuando cambien contratos, roles o convenciones.

### 2026-12-09 — Specs de seguridad, historia clínica configurable y código de afecciones

Rama `docs/specs-etapas`: se quitó el rol `comision`; anexo de seguridad de etapa 0; anexo B reorientado a plantillas; anexo C del código interno de afecciones. Pendiente: validación de los íconos por la autora de la plantilla y alinear las pantallas con el núcleo de etapa 4 del backend.

### 2026-12-08 — Fundación

Se armó el esqueleto (Next.js, Tailwind, shadcn, Vitest, Playwright, CI) y la documentación de las cinco etapas, la UX de turnos, el diseño y el contrato borrador de la API. Quedó este cerebro y la habilidad `.cursor/skills/cerebro`. El smoke de Playwright recorrió portada, padrón, verificación, reserva y legajos en celular y escritorio. No hay funcionalidad de negocio. Pendiente: el contrato publicado por gestion-profesionales-api.

### 2026-12-08 — Specs por etapa

Se redactaron los 8 archivos de `docs/specs/` (índice, etapa 0, etapas 1 a 5 y el anexo A de la etapa 4) y luego se alinearon con las specs del backend. Las preguntas abiertas llegan a 42.

En la ronda de corrección posterior se alinearon los documentos viejos con `docs/specs/`: AGENT, backlog, mapa del sitio, integración API, glosario, sistema de diseño, wireframes, UX de turnos, README y etapa 1. También se amplió T-0.01 y se agregó la tarea de retiro del cliente de Supabase como tiempo real. Pendiente: publicar en v1.yaml los cambios propuestos por el backend y ejecutar las tareas de código de la etapa 0.

### 2026-12-08 — Referencias visuales

Se agregó en la etapa 0 el apartado «Referencias visuales de interfaz» (tres enlaces de Pinterest: `pin.it/2XY5jemA8`, que no se pudo abrir; `pin.it/7I4eyx2V6` y `pin.it/57fsTwYHp`) y se aplicó al mapa corporal del anexo A de la etapa 4. Los colores salen siempre de los tokens del Colegio (`#0B5D3B`, `#C9A24A`), nunca de las imágenes.

### 2026-12-08 — Límite por IP y llamadas públicas

Se alineó el frontend con la resolución del backend (PA-0.10): verificación, disponibilidad y reserva se llaman directo desde el navegador, con CORS por lista de orígenes y límite por IP con `TRUST_PROXY=1` en Vercel. P-42 quedó resuelta y se sacó de las preguntas que traban el próximo paso. En el árbol de carpetas del README se corrigió la ruta actual `/verificar/[matricula]`, que pasa a `/verificar/[token]` en la etapa 1.

### 2026-12-08 — Llamadas del navegador y corrección sobre cuotas

- Padrón, contenidos públicos y `turnos/profesionales` se piden desde el servidor de Next con caché; solo verificación, disponibilidad y reserva salen del navegador (RN-0.37 del backend; riesgo de IP compartida en PA-0.11 del backend).
- Corrección del responsable: las cuotas que pagan los asociados se siguen registrando en la etapa 5. Un commit anterior las había pasado por error a la etapa 6; se restauraron la sección Cuotas del panel de finanzas, H-5.5, H-5.8, H-5.9, CA-5.2, `CUOTA_EXISTENTE` y los textos de cuotas en `src/`.
- Lo que sí queda para unos 12 meses después es la comisión que cobra el desarrollador por el uso del sistema. La etapa 6 queda como [etapa 6, comisión por uso](specs/etapa-6-comision-por-uso.md), solo planificada.

### 2026-12-08 — Etapa 6: respuestas sobre la comisión por uso

- PA-6.1 resuelta: «uso» es el cobro de una cuota por asociado para poder usar el sistema, una suscripción de plataforma por asociado activo, replicada a los asociados de otras instituciones (cada tenant). Conteo por tenant y por período, con un concepto de arancel configurable por tenant y sin valores en el repo.
- PA-6.2 resuelta: el reporte lo consulta solo el responsable, como administrador de la plataforma. El frontend del tenant no muestra enlaces ni rutas hacia él. El backend propone `administrador_plataforma`.
- Quedan abiertas P-45 (PA-6.3 a PA-6.8 del backend). Sigue siendo un plan: sin pantallas ni datos.

### 2026-12-08 — Etapa 6: contratos, facturas mensuales, Mercado Pago y pantallas de la institución

- PA-6.3 resuelta: un usuario activo es cada usuario que tiene acceso al sistema y está validado por la institución a la que pertenece.
- PA-6.4 resuelta: contrato semestral o anual entre el responsable y cada institución, que detalla el monto mensual por asociado (dato configurable, sin valor en el repo). Facturación mensual bajo ese contrato.
- PA-6.5 resuelta: Mercado Pago, con destino a la cuenta del responsable; integración a configurar luego.
- PA-6.7 resuelta: la institución ve sus contratos y sus facturas mensuales con el detalle de cada asociado. Rol elegido: `tesoreria`, solo lectura. Solo `administrador_plataforma` crea y edita y ve el reporte entre instituciones.
- Pantallas planificadas en la spec de la etapa 6: lista y detalle de contratos, lista y detalle de facturas mensuales con líneas por asociado, con la paleta del Colegio y el sistema de diseño. Rutas propuestas bajo `/panel/uso-del-sistema/`.
- P-45 queda resuelta en parte. Siguen abiertas PA-6.6 y PA-6.8. La etapa 5 (cuotas) no cambia.

### 2026-12-08 — Etapa 6: rol de plataforma, auditoría, validación de usuarios y conteo

- PA-6.6 resuelta: el administrador de la plataforma se identifica con roles en la base de datos (tabla de roles de plataforma sin tenant, backend).
- PA-6.8 resuelta: sus acciones se auditan igual que las de todos los roles, en una auditoría de plataforma aparte con la misma estructura que `auditoria` y `tenant_id` opcional.
- Validación del registro: administrador de la institución (`administrador_institucion`, rol de tenant planificado) o secretario/encargado (`secretaria`, existente). Registro con quién, rol y cuándo, separado de la habilitación de la etapa 1. Solo los usuarios validados así cuentan como activos.
- Conteo: dentro de la primera semana de cada mes (días 1 a 7), con el estado en el momento de la corrida. Altas posteriores: mes siguiente. Bajas posteriores: siguen en la factura del mes.
- Visibilidad: las pantallas de contratos y facturas exigen `requerirRol(["presidencia", "secretaria", "tesoreria"])`, solo lectura; cada vista queda auditada.
- P-45 queda resuelta. La etapa 5 (cuotas) no cambia.

### 2026-12-08 — Etapa 6: administrador de la institución, solicitudes de alta y día de corte

- `administrador_institucion` (rol de tenant planificado) también ve los contratos y las facturas de su institución, en solo lectura y auditado. Las pantallas de contratos y facturas exigen `requerirRol(["presidencia", "secretaria", "tesoreria", "administrador_institucion"])`.
- Solicitudes de alta de socios: las pide `administrador_institucion`, en cualquier momento, y las resuelve `administrador_plataforma`; el socio obtiene acceso al aprobarse. Activo = alta aprobada + validación vigente + acceso.
- Altas fuera de fecha: aprobación hasta el día 15 inclusive, mes completo como línea «Alta extraordinaria» en la factura siguiente; después del día 15, desde el conteo mensual siguiente. La regla figura en el contrato (día de corte configurable en el backend, por defecto 15).
- Pantallas planificadas: lista y formulario de solicitudes para `administrador_institucion`; revisión de solicitudes en el panel del administrador de la plataforma; el detalle de factura distingue las líneas «Alta extraordinaria».
- A confirmar al aprobar la etapa: aprobación entre el día 1 y el 7 antes de la corrida (para no cobrar dos veces) Resuelto el 2026-12-08: el personal administrativo no cuenta ni se factura salvo que también sea socio. Etapa 5 sin cambios.

### 2026-12-08 — Etapa 6: personal administrativo

- El personal administrativo no es necesariamente un socio activo. `administrador_institucion` lo designa directamente (roles de personal como `secretaria` o `tesoreria`), sin solicitud de alta ni aprobación de plataforma.
- Las cuentas de personal no cuentan como socios activos y no se facturan. Si una persona del personal también es socia, pasa por la solicitud de alta normal.
- Designaciones auditadas en la auditoría de la institución. Pantalla planificada de designación de personal para `administrador_institucion`. Etapa 5 sin cambios.

### 2026-12-08 — Mapa de afecciones 3D aprobado

- El usuario aprobó el prototipo 3D del mapa corporal de afecciones: <https://colegio-podologos-prototipo-mapa.netlify.app>. Pasa a ser la referencia del producto para el anexo A de la etapa 4.
- Decisión: el mapa se implementa con **three.js** en un componente cliente, cargado en un chunk diferido; no con react-three-fiber (el prototipo ya está hecho así y la escena es imperativa).
- Modelos de pie y mano procedurales propios (SDF + surface nets), en GLB con compresión meshopt: ≈ 163 KB y ≈ 174 KB. Sin modelos de terceros.
- Zonas como mallas nombradas o atributo de zona en el GLB, con los códigos de `catalogo_zonas`. Selección por raycast; vistas 3/4, dorsal, plantar/palmar, medial, lateral y uñas. Marcadores anclados a la superficie que se ocultan si quedan detrás del modelo.
- Marcadores solo con la paleta del Colegio (verde `#0B5D3B`, verde oscuro `#06402A`, oro `#C9A24A`, blanco): la categoría se distingue por forma y sigla, y la severidad por grosor del contorno y puntos. Reemplaza la tabla multicolor anterior.
- Accesibilidad: lista equivalente, teclado con cámara que enfoca la zona, `aria-live`, movimiento reducido y respaldo automático a la lista sin WebGL.
- Los títulos en español de la CIE-10 deben salir de la fuente oficial de la DEIS; los del prototipo son provisionales.
- Nuevas preguntas abiertas: PA-4A.11 (validar la anatomía del modelo con la podóloga), PA-4A.12 (zona propia para el tobillo; hoy está en `PIE-RETROPIE-DORSAL`, «Retropié y tobillo») y PA-4A.13 (títulos DEIS).

### 2026-12-09 — Fase 1 (etapas 0, 1 y 3)

Plan con work items y propiedad exclusiva (plan-fase-1.md), base secuencial y tres oleadas de subagentes. Landing, ingreso dev, legajos (lista, ficha, alta y edición, credencial con QR), verificación pública, documentación, usuarios, padrón, perfil público, cursos y eventos, autoridades, legislación y panel de contenidos. Se corrigió la lectura de `NEXT_PUBLIC_*` en el navegador (deben leerse en forma literal). Las specs de historia clínica pasan a la sesión `devin-specs`.

### 2026-12-14 — Dominio propio en producción

- El sitio sirve en `https://www.colegiopodologosjujuy.com` (apex redirige a www; el dominio está en Cloudflare y lo cableó el responsable). Las URLs `vercel.app` siguen activas como alias.
- `NEXT_PUBLIC_APP_URL` de producción quedó en la URL real del dominio (se usa en los datos estructurados de la portada); la API sigue consumiéndose en `gestion-profesionales-api.vercel.app` por decisión del responsable: el backend es multi-institución y no se ata al dominio de ninguna. La gestión de correos institucionales quedó especificada como etapa 10 en el backend.

### 2026-12-15 — Lenguaje «Holo» en el resto del panel y zona del profesional

Estandarización visual (sin cambios de lógica) al lenguaje de la portada, en versión densa de panel:

- Títulos de página a `text-2xl md:text-3xl font-bold tracking-tight` en `sitio-publico` (listado, nuevo y edición), `usuarios` (página y `loading`) y las páginas del profesional (`/profesional`, `mi-legajo`, `mi-credencial`).
- Contenedores ad-hoc a `rounded-2xl border bg-card shadow-sm`: tarjetas de contenidos y de usuarios (mobile), faltantes de documentación, filtros de documentación, ayuda de tipos, sección «Portada», subidor de archivos, formulario de contenido, vista previa y tarjetas de la línea de tiempo de formación.
- Tablas (usuarios, documentación) dentro de `rounded-2xl border overflow-hidden`, sin tocar la tabla.
- Indicadores de `ResumenCapacitaciones` reescritos sobre `TarjetaIndicador` (chip de ícono `size-11` en `bg-acento-N-suave text-acento-N-texto`, N rotando 1–4), igual que el tablero del inicio.
- «Mi espacio» del profesional: tarjetas de sección con chip de acento rotando (1–4) e ícono del menú (`ICONOS_NAV`), flecha al final; listo para teléfono (mínimo 48px).
- Controles nativos (`select`, `textarea`, `datetime`) de `rounded-lg` a `rounded-xl`, en línea con `ui/input`.
- Pendiente/nota: `PaginaPendiente` (`src/components/paginas/`, compartido) quedó igual — su h1 ya es `text-3xl font-bold tracking-tight`. `PestanasEstado`, `perfil/*` y `capacitaciones/*` corresponden a otra zona y no se tocaron.

### 2026-12-15 — Tematización de acentos en todo el sistema e integración de la estandarización

El usuario reportó que al cambiar de tema casi ningún componente cambiaba de color. Auditoría con subagente dedicado: el mecanismo estaba sano (`cssDeTemas` emite todos los tokens y `scriptTema` aplica `cp-tema` pre-paint — verificado en los 6 temas con Playwright); el déficit era de **consumo**: `graficos/`, `panel-contenidos/`, `navegacion/` y `marca/` no usaban ningún token de acento, y muchas superficies decorativas usaban `verde-*`/`oro-*`/`primary`/`secondary` fijos.

Qué se aplicó (26 parches de la tabla del auditor, salvo desvíos anotados):

- Compartidos: `EstadoVacio` con prop `acento` (default 1), `EstadoSinPermiso` en acento 4, `CargaPie` rotando acentos 1-3, `PaginaPendiente` con badges de acento 1/4.
- Zonas: avatar e iniciales, chips de rol y de tipo de contenido (curso→1, evento→2, resto→3, con `style` y `var(--acento-N-*)` porque HeroUI `Chip` no cede con clases), badge de piezas faltantes en acento 4, línea de tiempo de formación con marcadores y tarjetas rotativos por índice, calendario («hoy» en acento 1, marcas actividad/borrador en acentos 2/3), KPI de credenciales, íconos decorativos de perfil y legajos.
- **Decisión de criterio**: los estados de selección de controles de formulario (`has-checked`, radios) quedan en `primary` — la tinte fija `bg-verde-50` se reemplazó por `bg-primary/10` tokenizado, no por acento: la selección es identidad de marca, no decoración. La tabla proponía acento en 2 casos; prevaleció el principio de su propia sección «no tocar».
- `requisitos-matriculacion` y `subidor-archivos`: los estados semánticos que estaban implementados con la paleta de marca pasaron a los tokens `exito`/`advertencia` (no a acentos — son estados, no decoración).
- No se toca (verificado correcto): riel lateral, credencial/verificación (documento oficial de identidad fija), tokens semánticos, series de gráficos (ya en `var(--grafico-N)`), selección de controles en `primary`, skeletons neutros.

Integración de la estandarización completa (4 subagentes en paralelo: público+footer, panel núcleo, panel resto+profesional, tematización): se limpiaron los artefactos `.next-310*` de los dev servers paralelos (eslint los recorría y daba ~900 falsos errores) y se revirtió el churn de `tsconfig.json` (next dev le agrega los distdir de cada server — no commitear eso). Verificación visual de la tematización: `/padron` vacío en carnaval muestra eyebrow y chip magenta (azules en quebrada) y `/verificar` en salinas rota lavanda/menta/rosa en los pasos. Gate: typecheck, lint, 354 unitarios y build en verde; e2e completa (924) en corrida de integración.

### 2026-12-15 — Encabezado público en la clave clara de la landing

A pedido del responsable, el encabezado del sitio público abandona la banda oscura al ras y adopta el diseño del nav de la portada: **barra flotante clara tipo píldora** (`rounded-full bg-card/90 backdrop-blur` con margen, espejo del pie oscuro flotante), enlaces en píldoras con texto oscuro e «Ingresar al portal» como píldora verde primaria (el dorado sobre claro no da AA). La fila de navegación se extrajo a `src/components/marca/nav-publica.tsx` y la comparten el hero y el encabezado para que nunca diverjan.

Decisiones y trampas:

- **El nav completo entra recién en xl (1280)**: medido en el DOM, logo + 3 enlaces + CTA suman ~1100px — ni siquiera en lg caben en una línea (la barra envolvía feo). Entre móvil y xl se usa el botón Menú. El hero de la portada tenía el mismo desborde latente y quedó corregido de paso.
- `MenuMovil` quedó solo en la variante clara (la oscura murió con la banda vieja) y el componente mismo controla su visibilidad con `xl:hidden` — ojo: la visibilidad responsive vive DENTRO del componente, no solo en el wrapper.
- La barra es full-width con margen como el pie (sin max-w interior): con max-w-6xl el contenido envuelve por apenas 4px a 1440px.
- En desarrollo el indicador «N» de devtools de Next tapa el botón Menú en las capturas — no es un defecto del diseño; verificar midiendo el DOM u ocultando `nextjs-portal` al capturar.
- Verificación: 274/274 e2e de las suites tocadas (portada, accesibilidad, responsive, ingresar, padrón) + gate completo en verde.

## Bitácora — corrección del menú móvil tras el rediseño (sesión posterior)

- **Síntoma**: tras convertir el encabezado en barra flotante con `backdrop-blur`, el panel del menú móvil se pintaba detrás del contenido en la mayoría de las páginas (en `/padron` no por casualidad de composición).
- **Causa raíz**: `backdrop-filter` crea un contexto de apilamiento en la barra; el `z-50` del panel queda confinado dentro de ese contexto y no compite contra elementos del contenido de la página que generan sus propias capas (posicionados, halos). El apilamiento se resuelve a nivel del ancestro común.
- **Fix**: `relative z-40` en el `<header>` de `marco-publico.tsx` — una sola línea. Todo el encabezado compite como capa única alta; el panel hereda esa victoria sin importar cuántos contextos internos haya.
- **Lección reutilizable**: cualquier panel desplegable que viva dentro de una barra con `backdrop-blur`/`backdrop-filter` tiene su z-index encapsulado — la elevación debe hacerse en el ancestro que compite con el resto de la página, no en el panel mismo. Z-index alto en el hijo nunca escapa del contexto del padre.
- Verificado con capturas en `/ingresar`, `/cursos` y `/padron` a 390px con el menú abierto, lint limpio y 10/10 en la spec de portada.

## Bitácora — ingreso real con credenciales propias (sesión 2026-12-15)

- **Cambio**: `/ingresar` pasó del selector de usuarios ficticios al ingreso real del backend (`POST /v1/auth/ingreso`): identificador (username, DNI con o sin puntos, o correo —el backend detecta el tipo—) y contraseña. Los botones de ingreso automático quedaron fuera de la interfaz y el material dev del frontend (`proveedor-dev`, `proveedor-supabase`, tipos `USUARIOS_DEV`/`SesionDev`, `AUTH_PROVEEDOR`) se eliminó: la resurrección es un revert de git.
- **Contrato de referencia**: la rama del backend `feat/login-dni-usuarios-iniciales` (PR #7, sin mergear al momento de implementar). El 401 es uniforme por diseño —no revela identificador, contraseña ni bloqueo— y la interfaz reproduce esa uniformidad.
- **Flujo de primer ingreso**: la respuesta trae `debeOfrecerCambio`; si es true el login redirige a `/primer-ingreso?volver=<destino>`, pantalla nueva donde la persona cambia la contraseña inicial (`POST /v1/auth/cambiar-contrasena`) o la mantiene (`POST /v1/auth/mantener-contrasena-inicial`). El cambio verifica la actual y espeja las reglas del backend (8+ caracteres, letra, número, especial de `!@#$%&*?-_`, distinta del DNI —esta última solo la conoce el backend). Un 422 en «mantener» significa marca ya resuelta y se trata como éxito para no trabar a la persona.
- **Decisiones de diseño**: la redirección post-login es por roles reales (`GET /v1/auth/me` con el token explícito ANTES de guardar la cookie —si falla, no se guarda nada y el reintento queda limpio); profesional → `/profesional`, resto → `/panel`, `volver` interno gana. `problemaContrasenaNueva` vive en `reglas-contrasena.ts` sin `"use server"`: en un archivo de actions toda exportación debe ser async o el build de Turbopack falla.
- **Dependencia de despliegue**: hasta que el backend mergee el PR #7 y corra el importador de usuarios iniciales, el ingreso en producción responde 404/401 — la pantalla muestra el aviso uniforme. Es la transición acordada.
- **Trampas anotadas**: `getByLabel`/`getByRole("alert")` de Playwright colisionan con el botón mostrar/ocultar contraseña (aria-label) y con el announcer de rutas de Next (`#__next-route-announcer__` tiene role alert) — usar `{ exact: true }` o apuntar al texto. Next 16 no permite dos `next dev` en el mismo directorio.
- Verificado: typecheck, lint, 362/362 unitarios, build, 26/26 e2e de ingresar (credenciales, primer ingreso, accesibilidad de ambas pantallas) y 273/273 de accesibilidad/permisos/portada. Capturas en `/tmp/holo/ingreso-*` y `primer-ingreso-*`.
