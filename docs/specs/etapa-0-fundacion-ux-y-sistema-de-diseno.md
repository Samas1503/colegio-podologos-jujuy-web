# Etapa 0 — Fundación UX y sistema de diseño

Estado: spec, sin implementar. Fecha: 2026-12-08.

Etapa resumida: [roadmap](../roadmap.md) (no existe resumen en `docs/etapas` porque esta etapa es transversal). Spec equivalente del backend: [etapa 0 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/specs/etapa-0-fundacion-arquitectura.md). Roadmap del backend: [roadmap del backend](https://github.com/Samas1503/gestion-profesionales-api/tree/main/docs/roadmap) (no hay archivo de etapa 0). Esta es la base transversal que citan las demás etapas.

## 1. Objetivo y alcance

Hacer transversal y repetible la experiencia antes de construir negocio: tokens de diseño, tipografía, componentes, layouts, estados, accesibilidad, cliente de API tipado, sesión como infraestructura, seguridad, rendimiento, SEO base y pruebas.

No es una etapa de la propuesta. Es prerequisito de la etapa 1 y sostiene criterios posteriores: «solo personas autorizadas» (CA-1.1) en lo que toca al frontend y «la agenda se usa sin dificultad desde un teléfono» (CA-2.6). No agrega funciones de negocio.

**Contrato objetivo transversal.** Es `openapi/v1.yaml` más los cambios propuestos en la spec del backend, etapa 0. Las operaciones base son `GET /v1/auth/me` (`getMe`, `Sesion { userId, tenant: { id, slug, nombre }, roles[], profesionalId | null }`; errores `401 NO_AUTENTICADO`, `403 SIN_PERMISO`, `400 TENANT_REQUERIDO`, `429 DEMASIADAS_SOLICITUDES`) y `GET /v1/tenants/actual` (`getCurrentTenant`, `Tenant { id, slug, nombre, tipo, zonaHoraria }`; propuesto en la spec del backend, etapa 0; hoy v1.yaml: `GET /v1/tenants` con `listTenants`). La zona horaria visible se toma del tenant, nunca del navegador.

Listados objetivo: `Pagina<T> = { datos, siguienteCursor }`, `limite` de 1 a 100 con 50 por defecto y cursor opaco. La interfaz usa «Cargar más», no números de página; los filtros van en la URL y el cursor no. Las listas cortas piden `limite=100`.

`X-Tenant-Slug` se mantiene como selector de tenant, nunca como identidad ni prueba de autorización. El cliente lo envía desde `NEXT_PUBLIC_TENANT_SLUG` para evitar `400 TENANT_REQUERIDO` cuando una cuenta puede pertenecer a más de un tenant; la membresía y los roles siempre salen del contexto autenticado del servidor.

`Idempotency-Key`: el frontend genera un UUID v4 por intento de envío y lo reutiliza solo si la persona reintenta ese mismo envío. Es requerida en reserva pública y alta de movimiento; opcional en emisión de credencial y alta/cambio de cuota.

## 2. Dentro y fuera de alcance

**Dentro.** Tokens primitivos, semánticos y de componente; corrección del borde de controles; modo claro; tipografía Atkinson Hyperlegible; espaciado, radios, sombras y motion; layouts de las tres zonas; componentes base shadcn; patrones de carga, vacío, error, éxito y sin permiso; formularios con zod y react-hook-form; Server Actions seguras; cliente de API tipado desde OpenAPI; manejo de sesión y errores como infraestructura; CSP y headers; rendimiento; SEO base; infraestructura unitaria, e2e, axe y visual.

**Fuera.** Pantalla de ingreso y activación de guardias reales (etapa 1); cualquier pantalla de negocio de legajos, agenda, portal, historia clínica o finanzas (etapas 1 a 5); modo oscuro, que sigue descartado por ADR 0002; cambio de librería de componentes, que si alguna vez se propone exige ADR.

## 3. Roles

| Código        | Etiqueta visible        | Zona principal                                       | De dónde sale                      |
| ------------- | ----------------------- | ---------------------------------------------------- | ---------------------------------- |
| `presidencia` | presidencia             | `/panel`                                             | `GET /v1/auth/me` (`Sesion.roles`) |
| `secretaria`  | secretaría              | `/panel`                                             | `GET /v1/auth/me`                  |
| `tesoreria`   | tesorería               | `/panel`                                             | `GET /v1/auth/me`                  |
| `profesional` | profesional matriculado | `/profesional`                                       | `GET /v1/auth/me`                  |
| `paciente`    | paciente                | sin uso en el frontend: el paciente no inicia sesión | contrato del backend               |
| Público       | público                 | sitio abierto                                        | sin sesión                         |

El código del rol del profesional matriculado es `profesional`, igual que en el backend.
2026-12-09: Se elimina el rol `comision` por decisión del responsable. Roles finales: presidencia, secretaria, tesoreria, administrador_institucion, profesional, paciente, administrador_plataforma y público.
La T-0.01 corrige el código viejo del borrador de `src/lib/auth/roles.ts`. Una persona puede tener más de un rol porque la base lo permite; si combina un rol de panel y `profesional`, el encabezado muestra un selector de zona con texto visible.

## 4. Historias de usuario

### H-0.1 — navegar solo con teclado

Trazabilidad: sin CA directa. Pantalla o pieza: layout raíz y layouts de zona.

- **Dado** una persona usa solo teclado en una pantalla pública o privada representativa
- **Cuando** avanza con Tab desde el enlace «Saltar al contenido» usando el locator accesible `getByRole('link', { name: 'Saltar al contenido' })`.
- **Y** la API simulada responde 200 con `{ titulo: '<texto>', items: [] }` como cuerpo mínimo ficticio.
- **Entonces** el foco visible se ve en cada parada, entra al contenido principal sin pasar por elementos ocultos y nunca queda tapado por el encabezado fijo.
- Test e2e: `e2e/etapa-0/accesibilidad.spec.ts › «recorre la portada solo con teclado»`.

### H-0.2 — leer sin zoom en un celular angosto

Trazabilidad: sin CA directa. Pantalla o pieza: layout público.

- **Dado** un adulto mayor abre el sitio en un viewport de 360px o con zoom al 200%
- **Cuando** recorre el contenido principal usando el locator accesible `getByRole('main')`.
- **Y** la API simulada responde 200 con `{ titulo: '<texto>', cuerpo: '<texto>' }` ficticio.
- **Entonces** el cuerpo se lee a 18px o más, no hay desplazamiento horizontal y ningún control queda fuera de pantalla.
- Test e2e: `e2e/etapa-0/responsive.spec.ts › «lee en 360px y con zoom 200 sin desplazamiento horizontal»`.

### H-0.3 — volver después de una sesión vencida

Trazabilidad: sin CA directa. Pantalla o pieza: infraestructura de sesión.

- **Dado** una persona estaba en una ruta privada y su sesión venció
- **Cuando** la página pide datos y el servidor recibe 401 usando el locator accesible `getByRole('link', { name: 'Ingresar' })`.
- **Y** la API simulada responde 401 con cuerpo `{ type: 'about:blank', title: 'No autenticado', status: 401, detail: '<sin sesión>', instance: '<instancia>', codigo: 'NO_AUTENTICADO', requestId: '<uuid>' }`.
- **Entonces** se llega a `/ingresar?volver=<ruta>` y, después de un ingreso ficticio exitoso, la persona vuelve exactamente a la ruta original.
- Test e2e: `e2e/etapa-0/sesion.spec.ts › «redirige a ingresar y conserva la vuelta»`.

### H-0.4 — bloquear un rol sin permiso

Trazabilidad: sin CA directa. Pantalla o pieza: pantalla de sistema sin permiso.

- **Dado** una sesión ficticia tiene un rol autenticado pero sin permiso para la zona
- **Cuando** intenta abrir la URL protegida.
- **Y** la API simulada responde 200 en `/v1/auth/me` con `{ userId: '<uuid>', tenant: { id: '<uuid>', slug: '<slug>', nombre: '<colegio>' }, roles: ['profesional'], profesionalId: null }` y 403 en el recurso.
- **Entonces** se ve el texto claro de sin permiso, no aparece ningún dato privado en el HTML y la respuesta de red no expone el recurso. La aserción accesible principal es `getByRole('heading', { name: 'No tiene permiso para ver esto' })`.
- Test e2e: `e2e/etapa-0/sesion.spec.ts › «muestra sin permiso sin datos privados»`.

### H-0.5 — reintentar cuando la API no responde

Trazabilidad: sin CA directa. Pantalla o pieza: patrón de error.

- **Dado** la API simulada está configurada para fallar la primera lectura
- **Cuando** la persona abre una página de datos usando el locator accesible `getByRole('button', { name: 'Reintentar' })`.
- **Y** la API simulada responde primero 500 con `{ type: 'about:blank', title: 'Error interno', status: 500, detail: '<error>', instance: '<instancia>', codigo: 'ERROR_INTERNO', requestId: '<uuid>' }` y al reintento 200 con `{ datos: [], siguienteCursor: null }`.
- **Entonces** se lee «No pudimos conectar con el sistema del Colegio. Intente de nuevo en unos minutos.», nunca el cuerpo crudo, y el reintento muestra los datos.
- Test e2e: `e2e/etapa-0/errores.spec.ts › «muestra error de conexión y permite reintentar»`.

### H-0.6 — respetar movimiento reducido

Trazabilidad: sin CA directa. Pantalla o pieza: tokens de motion.

- **Dado** el navegador informa `prefers-reduced-motion: reduce`
- **Cuando** se dispara una transición de interfaz usando el locator accesible `getByRole('button', { name: 'Guardar' })`.
- **Y** la API simulada responde 200 en la acción ficticia con `{ ok: true }`.
- **Entonces** no hay desplazamiento animado; cualquier cambio visible usa opacidad por no más de 120ms o aparece sin transición.
- Test e2e: `e2e/etapa-0/accesibilidad.spec.ts › «desactiva desplazamientos con movimiento reducido»`.

### H-0.7 — mantener estable la carga lenta

Trazabilidad: sin CA directa. Pantalla o pieza: patrones de skeleton.

- **Dado** la API simulada demora una respuesta de lista
- **Cuando** la página entra en estado de carga usando el locator accesible `getByRole('status')`.
- **Y** la API simulada responde 200 demorado con `{ datos: [{ id: '<uuid>', nombre: '<texto>' }], siguienteCursor: null }`.
- **Entonces** el skeleton ocupa el mismo alto y ancho que la lista final y la medición de CLS del recorrido queda por debajo de 0,1.
- Test e2e: `e2e/etapa-0/rendimiento.spec.ts › «usa skeleton del mismo tamaño durante una carga lenta»`.

### H-0.8 — anunciar toasts y errores al lector de pantalla

Trazabilidad: sin CA directa. Pantalla o pieza: Toaster y resumen de errores.

- **Dado** una persona usa tecnología de asistencia
- **Cuando** una acción termina bien y después un formulario falla usando el locator accesible `getByRole('button', { name: 'Guardar' })`.
- **Y** la API simulada responde 200 en la acción correcta con `{ ok: true }` y 400 con `{ type: 'about:blank', title: 'Solicitud inválida', status: 400, detail: '<error>', instance: '<instancia>', codigo: 'SOLICITUD_INVALIDA', requestId: '<uuid>', errores: { campo: ['<mensaje>'] } }` en el envío fallido.
- **Entonces** el toast queda en una región `aria-live="polite"`, el resumen de errores usa `role="alert"` y recibe el foco.
- Test e2e: `e2e/etapa-0/accesibilidad.spec.ts › «anuncia toast y errores de formulario»`.

### H-0.9 — explicar una función todavía no implementada

Trazabilidad: sin CA directa. Pantalla o pieza: patrón de error 501.

- **Dado** una función del contrato todavía responde 501
- **Cuando** la persona abre esa función.
- **Y** la API simulada responde 501 con cuerpo `{ type: 'about:blank', title: 'No implementado', status: 501, detail: '<no implementado>', instance: '<instancia>', codigo: 'NO_IMPLEMENTADO', requestId: '<uuid>' }`.
- **Entonces** se lee «Esta función todavía no está disponible.» y se ofrece volver a la sección anterior sin mostrar trazas técnicas. La aserción accesible principal es `getByRole('heading', { name: 'Esta función todavía no está disponible' })`.
- Test e2e: `e2e/etapa-0/errores.spec.ts › «muestra aviso claro ante un 501»`.

## 5. Reglas de negocio visibles en la UI

- **RN-0.1.** El estado nunca se comunica solo con color: siempre hay texto y, si hay ícono lucide, va con `aria-hidden` y etiqueta.
- **RN-0.2.** El oro `#C9A24A` nunca es texto ni ícono informativo sobre fondo claro. La excepción tipográfica es `--texto-oro-sobre-claro` `#8F6F25`, solo cuando una referencia de marca lo exija.
- **RN-0.3.** Cada página tiene un solo `h1`; la jerarquía no se salta niveles para lograr tamaño.
- **RN-0.4.** Toda acción destructiva usa `AlertDialog` con confirmación o un deshacer real. No basta cambiar el color del botón.
- **RN-0.5.** Los errores dicen qué pasó y qué hacer: «No pudimos guardar. Revise los campos marcados.» nunca «Error 500» a secas.
- **RN-0.6.** Fechas y horas se formatean con `Intl.DateTimeFormat('es-AR', { timeZone: <zonaHoraria del tenant> })`; nunca se usa la zona del navegador como fuente de verdad.
- **RN-0.7.** Números se formatean con `Intl.NumberFormat('es-AR')` y `tabular-nums`. Los montos llegan de la API como texto decimal y el cliente no hace aritmética en coma flotante.
- **RN-0.8.** Marcas, matrículas, nombres propios y códigos llevan `translate="no"` cuando corresponda.
- **RN-0.9.** Los estados de carga usan puntos suspensivos tipográficos «…» y skeletons del tamaño final.
- **RN-0.10.** No hay hex sueltos en componentes: primitivo → semántico → componente.
- **RN-0.11.** Lo público y no personal usa `"use cache"` con `cacheLife` corto y `cacheTag` (`padron`, `contenidos:<tipo>`); se invalida al publicar o cambiar habilitación desde el panel.
- **RN-0.12.** Verificación, disponibilidad de turnos y todo lo que pide sesión no usan `"use cache"` ni caché compartida. Las zonas `/panel` y `/profesional` responden `Cache-Control: private, no-store`.
- **RN-0.13.** Las lecturas van en Server Components con Suspense; pedidos independientes en paralelo con `Promise.all`; `React.cache` memoriza `obtenerSesion()` por request; a un componente cliente solo se le pasan los campos que usa.
- **RN-0.14.** El foco es un anillo visible de 3px. Sobre superficie clara usa `--ring` y sobre verde oscuro `--ring-inverse`. `scroll-padding-top` iguala la altura del encabezado fijo y del resumen fijo para que ningún foco quede tapado.

## 6. Pantallas y rutas

> **Nota 2026-12-14:** la pantalla `/ingresar`, especificada en la etapa 1, queda rediseñada por la sección 16 de esta spec (ingreso con cuenta de Google). Donde la especificación anterior difiera, manda la sección 16.

**Tokens primitivos calculados.** Los valores se copian de la escala calculada; no se recalculan en implementación.

| paso | verde     | contraste sobre blanco | contraste sobre `#F4F7F4` | contraste sobre `#06402A` |
| ---- | --------- | ---------------------- | ------------------------- | ------------------------- |
| 50   | `#F5F7F6` | 1.08                   | 1.00                      | 11.00                     |
| 100  | `#E9EEEB` | 1.17                   | 1.09                      | 10.08                     |
| 200  | `#D3DED7` | 1.38                   | 1.28                      | 8.57                      |
| 300  | `#B3C7BB` | 1.78                   | 1.65                      | 6.65                      |
| 400  | `#8BAA98` | 2.53                   | 2.34                      | 4.68                      |
| 500  | `#5F8C73` | 3.83                   | 3.55                      | 3.09                      |
| 600  | `#0B5D3B` | 7.95                   | 7.36                      | 1.49                      |
| 700  | `#004D2F` | 9.99                   | 9.25                      | 1.18                      |
| 800  | `#06402A` | 11.83                  | 10.96                     | 1.00                      |
| 900  | `#003019` | 14.62                  | 13.54                     | 1.24                      |
| 950  | `#001E0C` | 17.63                  | 16.34                     | 1.49                      |

| paso | oro       | contraste sobre blanco | contraste sobre fondo | contraste sobre `#06402A` |
| ---- | --------- | ---------------------- | --------------------- | ------------------------- |
| 50   | `#FAF8F5` | 1.06                   | 1.02                  | 11.16                     |
| 100  | `#F4F0E8` | 1.14                   | 1.05                  | 10.41                     |
| 200  | `#EAE0CD` | 1.31                   | 1.21                  | 9.04                      |
| 300  | `#DECCA6` | 1.58                   | 1.46                  | 7.49                      |
| 400  | `#C9A24A` | 2.40                   | 2.22                  | 4.93                      |
| 500  | `#AA8736` | 3.37                   | 3.12                  | 3.51                      |
| 600  | `#8F6F25` | 4.70                   | 4.35                  | 2.52                      |
| 700  | `#755914` | 6.57                   | 6.09                  | 1.80                      |
| 800  | `#5B4403` | 9.24                   | 8.56                  | 1.28                      |
| 900  | `#463200` | 12.23                  | 11.33                 | 1.03                      |
| 950  | `#2F1E00` | 16.07                  | 14.89                 | 1.36                      |

**Tokens semánticos mínimos.**

| token                     | valor     | uso                                                              |
| ------------------------- | --------- | ---------------------------------------------------------------- |
| `--background`            | `#F4F7F4` | lienzo principal actual                                          |
| `--card`                  | `#FFFFFF` | tarjetas                                                         |
| `--foreground`            | `#14241C` | texto principal                                                  |
| `--muted`                 | `#E6F0EA` | fondo suave                                                      |
| `--muted-foreground`      | `#2C4036` | texto secundario                                                 |
| `--primary`               | `#0B5D3B` | acción principal                                                 |
| `--primary-foreground`    | `#FFFFFF` | texto sobre acción principal                                     |
| `--secondary`             | `#E6F0EA` | superficie secundaria                                            |
| `--secondary-foreground`  | `#06402A` | texto sobre secundaria                                           |
| `--accent`                | `#F7F3E8` | superficie clara teñida de oro                                   |
| `--accent-foreground`     | `#06402A` | texto sobre `--accent`                                           |
| `--marca`                 | `#0B5D3B` | verde principal de marca                                         |
| `--marca-oscura`          | `#06402A` | verde oscuro institucional                                       |
| `--oro`                   | `#C9A24A` | filete y detalle sobre verde oscuro; no texto sobre claro        |
| `--destructive`           | `#8C1D18` | error y acción destructiva                                       |
| `--exito`                 | `#0B5D3B` | texto de éxito                                                   |
| `--exito-fondo`           | `#E6F0EA` | fondo de éxito                                                   |
| `--advertencia`           | `#5B4403` | texto de advertencia                                             |
| `--advertencia-fondo`     | `#F4F0E8` | fondo de advertencia                                             |
| `--error`                 | `#8C1D18` | error, igual que `--destructive`                                 |
| `--error-fondo`           | `#FBECEA` | fondo de error                                                   |
| `--info`                  | `#06402A` | información sobre fondo claro                                    |
| `--info-fondo`            | `#E6F0EA` | fondo informativo                                                |
| `--texto-oro-sobre-claro` | `#8F6F25` | uso excepcional cuando una referencia de marca lo exige          |
| `--border`                | `#C5D5CB` | solo borde decorativo                                            |
| `--input`                 | `#5F8C73` | borde de controles: reemplaza el valor actual que no llega a 3:1 |
| `--ring`                  | `#0B5D3B` | anillo de foco de 3px sobre claro                                |
| `--ring-inverse`          | `#C9A24A` | anillo de foco de 3px sobre verde oscuro                         |

**Tokens de componente.** La cadena es primitivo → semántico → componente. Ejemplos normativos: `--boton-alto: 3rem`, `--control-borde: var(--input)`, `--credencial-fondo: var(--marca-oscura)` y `--credencial-filete: var(--oro)`. Ningún componente define un hexadecimal propio.

**Escala tipográfica.** Atkinson Hyperlegible 400/700 es la única familia. La jerarquía sale de tamaño y peso, no de cambiar familia.

| nombre            | tamaño/línea                              | peso y uso                                                     |
| ----------------- | ----------------------------------------- | -------------------------------------------------------------- |
| `texto-meta`      | 1rem/1.5                                  | solo metadatos y pies; nunca instrucciones                     |
| `texto-cuerpo`    | 1.125rem/1.6                              | base (`text-lg`)                                               |
| `texto-destacado` | 1.25rem/1.5                               | lead o dato importante                                         |
| `titulo-3`        | 1.375rem/1.35                             | bold                                                           |
| `titulo-2`        | 1.75rem/1.25                              | bold                                                           |
| `titulo-1`        | 2.25rem/1.15 en mobile y 2.75rem desde lg | bold                                                           |
| `cifra`           | 3rem/1                                    | bold con `tabular-nums`; hora confirmada o matrícula destacada |

Títulos con `text-wrap: balance`, párrafos con `text-pretty` y largo de línea máximo de 70ch.

**Espaciado.** Se usa la escala de Tailwind de 4px con ritmo 2, 3, 4, 6, 8, 12 y 16. Separación mínima entre objetivos táctiles: 8px. Padding de página: 16px en mobile, 24px desde md y 32px desde lg. Contenedor de lectura `max-w-prose`; contenedor de panel `max-w-7xl`.

**Radios.**

| pieza                              | radio                                                                          |
| ---------------------------------- | ------------------------------------------------------------------------------ |
| controles                          | `--radius-md` (0.6rem)                                                         |
| tarjetas                           | `--radius-lg` (0.75rem)                                                        |
| diálogos y hojas                   | `--radius-xl`                                                                  |
| pastillas de horario y profesional | `rounded-full`                                                                 |
| credencial en pantalla             | radio proporcional a tarjeta física, aproximadamente 0.5rem en la vista previa |

**Sombras.** Siempre teñidas de verde oscuro, no gris neutro.

| token        | valor                            | uso                                 |
| ------------ | -------------------------------- | ----------------------------------- |
| `--sombra-1` | `0 1px 2px rgb(6 64 42 / .08)`   | elevación mínima                    |
| `--sombra-2` | `0 4px 12px rgb(6 64 42 / .10)`  | diálogo liviano o elemento flotante |
| `--sombra-3` | `0 12px 32px rgb(6 64 42 / .14)` | solo diálogos y credencial          |

Las tarjetas de listas van sin sombra y con borde decorativo: no todo es tarjeta.

**Motion.**

| token          | duración | uso                                         |
| -------------- | -------- | ------------------------------------------- |
| `--dur-rapida` | 120ms    | presión y hover                             |
| `--dur-media`  | 200ms    | aparición de toasts y pastilla seleccionada |
| `--dur-lenta`  | 320ms    | hojas, diálogos y revelado de la credencial |

Curva de entrada `cubic-bezier(0.2, 0, 0, 1)`; salidas 30% más cortas. Solo `transform` y `opacity`; nunca `transition: all`. Con `prefers-reduced-motion: reduce` no hay desplazamientos: solo opacidad de 120ms o menos, o nada. El único momento orquestado del sitio es el revelado del resultado de verificación con la credencial. No hay fade-in por sección.

**Ajuste de componentes shadcn.**

| componente               | ajuste obligatorio                                                                                                                 |
| ------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Button                   | 48px mínimo en acciones principales y 44px en secundarias; presión con escala 0.98 en 120ms; sin flecha decorativa en la etiqueta. |
| Input, Textarea y Select | 48px mínimo, borde `--input`, etiqueta visible, error debajo y `aria-describedby`.                                                 |
| Checkbox y RadioGroup    | objetivo total de al menos 24×24px; en flujos de paciente el área tocable llega a 48px.                                            |
| Dialog y AlertDialog     | foco atrapado, cierre con Escape, título visible y retorno del foco al disparador.                                                 |
| Sheet y Drawer           | navegación móvil con foco controlado y botón de cierre con nombre accesible.                                                       |
| Sonner                   | `aria-live` correcto, texto de resultado y duración suficiente; no reemplaza errores de formulario.                                |
| Skeleton                 | mismo alto y ancho del contenido final para no mover la pantalla.                                                                  |
| Empty                    | acción siguiente clara cuando existe; nunca un ícono solo.                                                                         |
| Table                    | en mobile se transforma en tarjetas o lista con encabezados visibles; no exige desplazamiento horizontal.                          |
| Tabs                     | pestañas de 48px, teclado completo y panel asociado.                                                                               |
| Tooltip                  | solo información extra; nunca contiene la única forma de entender un control.                                                      |

**Reglas de composición shadcn.** Se usa `gap-*` y no `space-y-*`; `size-*` cuando alto y ancho coinciden; `cn()` para combinar clases; sin `dark:` manuales. Dialog, Sheet y Drawer siempre tienen título accesible. Card se compone completa y no se usa como decoración repetida. Empty, Skeleton y Alert son los patrones obligatorios de vacío, carga y error.

**Catálogo de estados.**

| estado              | patrón                                                                       |
| ------------------- | ---------------------------------------------------------------------------- |
| Cargando            | skeleton del tamaño final y texto «Cargando…» si la espera puede percibirse. |
| Vacío               | qué significa el vacío y cuál es la acción siguiente.                        |
| Error de red o 5xx  | qué pasó, que no se perdió lo escrito y botón «Reintentar».                  |
| Error de validación | resumen arriba, error junto al campo y foco al resumen.                      |
| Sin permiso         | aviso claro y a quién pedir acceso, sin exponer datos.                       |
| Éxito               | texto visible de resultado; toast solo como refuerzo.                        |
| No implementado     | «Todavía no está disponible» y qué hacer mientras tanto.                     |

### Layout raíz

- **Ruta y grupo:** `src/app/layout.tsx`, común a `(publico)`, `(panel)` y `(profesional)`
- **Propósito:** documento `lang="es-AR"`, fuente, fondo, enlace de salto al contenido, regiones de aviso y metadata base.
- **Quién:** todos, incluido Público
- **Componentes:** `Toaster` de sonner, enlace de salto, `Suspense`, metadata y proveedores mínimos; sin proveedor de tema oscuro.
- **Datos:** No consume negocio. Cuando una zona necesita zona horaria, el objetivo es `GET /v1/tenants/actual` (`getCurrentTenant`, DTO `Tenant { id, slug, nombre, tipo, zonaHoraria }`; propuesto en la spec del backend, etapa 0; hoy v1.yaml: `GET /v1/tenants` con `listTenants`).
- **Estados:**
  - Cargando: skeleton con la forma de la barra de navegación y el espacio del contenido principal; no un spinner solo.
  - Vacío: No aplica: el layout no representa una colección de datos de negocio.
  - Error: «No pudimos preparar la página. Vuelva a cargarla; si el problema sigue, intente más tarde.»
  - Sin permiso: No aplica en la pieza base; cada ruta privada hace su propia barrera.
  - Éxito: el documento base se renderiza con una sola región principal y el foco visible disponible.
- **Acciones y feedback:** El enlace «Saltar al contenido» mueve el foco a `main`; no hay acciones de negocio.
- **Responsive:** Base mobile <640px con padding 16px; sm 640px sin cambio de estructura; md 768px padding 24px; lg 1024px padding 32px; xl 1280px contenedor máximo.
- **Caché:** No cachea sesión ni datos personales. Metadata y recursos estáticos sí pueden ser estáticos.

### Layout público

- **Ruta y grupo:** `(publico)`, con `/`, `/padron`, `/verificar`, `/cursos`, `/eventos`, `/autoridades`, `/legislacion`, `/reservar`
- **Propósito:** encabezado con las tres acciones principales y pie con cursos, eventos, autoridades y legislación.
- **Quién:** Público y paciente sin sesión.
- **Componentes:** navegación de producto, `Button` como enlace, `separator`, `sheet` solo si una cantidad de destinos lo exige; los destinos principales no se esconden.
- **Datos:** Contenido estático de navegación. El padrón y contenidos consumen sus endpoints en cada página, no en el layout.
- **Estados:**
  - Cargando: skeleton con la forma de encabezado, la navegación pública y los bloques de acciones principales; no un spinner solo.
  - Vacío: Todavía no hay secciones públicas publicadas para destacar.
  - Error: «No pudimos cargar las secciones públicas. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica: esta pantalla es pública.
  - Éxito: las tres acciones principales son visibles sin desplazamiento horizontal en 360px.
- **Acciones y feedback:** Los enlaces se ven como acciones de 48px y usan nombres entendibles: «Profesionales habilitados», «Verificar matrícula», «Reservar turno».
- **Responsive:** En mobile los tres accesos ocupan ancho completo; desde sm pueden ir en una fila; desde lg el contenido de lectura queda limitado a `max-w-prose` y las páginas anchas a `max-w-7xl`.
- **Caché:** Público cacheable salvo `/verificar/*` y disponibilidad de turnos; la invalidación se define por página.

### Layout del panel

- **Ruta y grupo:** `(panel)/panel`
- **Propósito:** navegación y barrera visual de las secciones administrativas.
- **Quién:** `presidencia`, `secretaria`, `tesoreria` según permiso fino.
- **Componentes:** lista de navegación de producto, `separator`, `breadcrumb` cuando haya profundidad, selector de zona si la persona también tiene `profesional`. Composición según «Referencias visuales de interfaz»: barra lateral con acción primaria en pastilla, ítem activo con `aria-current`, filas con chevron y `Tabs` en detalles.
- **Datos:** `GET /v1/auth/me` (`getMe`, DTO objetivo `Sesion { userId, tenant: { id, slug, nombre }, roles[], profesionalId | null }`; errores `401 NO_AUTENTICADO`, `403 SIN_PERMISO`, `400 TENANT_REQUERIDO`, `429 DEMASIADAS_SOLICITUDES`) en Server Component; `React.cache` por request para `obtenerSesion()`.
- **Estados:**
  - Cargando: skeleton con la forma de la navegación lateral o inferior y los accesos del panel; no un spinner solo.
  - Vacío: No hay secciones del panel habilitadas para este rol; pida acceso si corresponde.
  - Error: «No pudimos cargar los accesos del panel. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica en la pieza base; cada ruta privada hace su propia barrera.
  - Éxito: se muestran solo las secciones permitidas y las de etapas no implementadas no aparecen como acciones activas.
- **Acciones y feedback:** Cada sección es una lista con título y una línea de descripción; no tarjetas idénticas decorativas. «Cerrar sesión» queda visible.
- **Responsive:** Mobile: secciones arriba en fila desplazable con etiquetas visibles, sin hamburguesa chica. md: misma lectura. lg: barra lateral verde oscuro fija en ancho contenido. xl: panel con `max-w-7xl`.
- **Caché:** Nunca `"use cache"`; respuestas privadas con `Cache-Control: private, no-store`.

### Layout del profesional

- **Ruta y grupo:** `(profesional)/profesional`
- **Propósito:** navegación del profesional matriculado con pocas secciones y acceso rápido desde el teléfono.
- **Quién:** `profesional` (etiqueta visible «profesional matriculado»).
- **Componentes:** navegación de producto, `badge` solo como apoyo con texto, selector de zona si corresponde. Misma composición que el panel («Referencias visuales de interfaz»); en móvil, barra inferior con ícono y etiqueta.
- **Datos:** `GET /v1/auth/me` (`getMe`, DTO objetivo `Sesion` con `profesionalId`) en Server Component. Si `profesionalId` es null, la zona explica que la cuenta todavía no está vinculada a un legajo.
- **Estados:**
  - Cargando: skeleton con la forma de la navegación del área profesional y los accesos principales; no un spinner solo.
  - Vacío: No hay secciones del área profesional habilitadas para esta cuenta.
  - Error: «No pudimos cargar los accesos del profesional. Revise su conexión e intente de nuevo.» con `getByRole('button', { name: 'Reintentar' })`.
  - Sin permiso: No aplica en la pieza base; cada ruta privada hace su propia barrera.
  - Éxito: se ven hasta cinco destinos claros: inicio, legajo, credencial, agenda y pacientes cuando existan.
- **Acciones y feedback:** En mobile puede usarse una barra inferior de hasta cinco destinos con etiqueta; cada destino mide al menos 48px.
- **Responsive:** Mobile-first: barra inferior o lista superior según cantidad; sm mantiene etiquetas; md aumenta separación; lg usa barra lateral; xl no supera `max-w-7xl`.
- **Caché:** Sin caché compartida; `private, no-store`.

### Pantallas de sistema

- **Ruta y grupo:** `not-found`, `error.tsx` por zona, sin permiso y `loading.tsx`/Suspense
- **Propósito:** respuestas consistentes para rutas inexistentes, fallos, 401/403 y carga.
- **Quién:** todos.
- **Componentes:** `Empty`, `Alert`, `Button`, skeletons por patrón; verificar en `node_modules/next/dist/docs/` si Next 16 ofrece `forbidden()`/`unauthorized()` y usarlos si están.
- **Datos:** No leen negocio adicional; traducen el resultado de la Server Component o Server Action que falló.
- **Estados:**
  - Cargando: skeleton con la forma de título del sistema y el botón de acción disponible; no un spinner solo.
  - Vacío: No aplica: las pantallas de sistema muestran un resultado puntual, no una colección.
  - Error: «No pudimos preparar esta pantalla. Vuelva a intentarlo.»
  - Sin permiso: No aplica en la pieza base; cada ruta privada hace su propia barrera.
  - Éxito: cada estado ocupa el espacio final para evitar saltos.
- **Acciones y feedback:** «Reintentar» solo en errores recuperables; «Volver» en 404/403; ninguna muestra trazas.
- **Responsive:** El mensaje queda dentro de `max-w-prose`, centrado en flujo pero alineado a la izquierda; botones de ancho completo en mobile y automáticos desde sm.
- **Caché:** No cachean respuestas de error ni datos privados.

### Tokens, componentes y catálogos compartidos

- **Ruta y grupo:** no es una URL: `src/app/globals.css`, `src/components/ui` y componentes de producto
- **Propósito:** formalizar tokens, tamaños, estados, micro-interacciones y accesibilidad antes de las pantallas de negocio.
- **Quién:** todos.
- **Componentes:** Button, Card, Badge existentes; Field, Input, Textarea, Label, Select, Checkbox, RadioGroup, ToggleGroup, Dialog, AlertDialog, Sheet, Drawer, Sonner, Skeleton, Empty, Alert, Table, Tabs, Separator, Avatar, Spinner, Breadcrumb, DropdownMenu, Command, ScrollArea y Tooltip según necesidad.
- **Datos:** Sin endpoints. Las piezas reciben datos por props y no conocen la red.
- **Estados:**
  - Cargando: skeleton con la forma de las filas del catálogo de tokens y componentes; no un spinner solo.
  - Vacío: No aplica: el catálogo se arma desde componentes locales y no desde una colección remota.
  - Error: «No pudimos cargar el catálogo de componentes. Compile de nuevo la página de referencia.»
  - Sin permiso: No aplica en la pieza base; cada ruta privada hace su propia barrera.
  - Éxito: los estados se comunican con texto y, si corresponde, ícono `aria-hidden` más etiqueta.
- **Acciones y feedback:** Presión del botón con escala 0.98 en 120ms; pastilla seleccionada con borde de 2px, check y fondo; toast desde abajo en mobile y arriba a la derecha en desktop; contador de resultados con `aria-live`; revelado orquestado solo en la credencial.
- **Responsive:** Todos los controles son fluidos en mobile, acciones principales de 48px o más y objetivos mínimos de 24×24px; desde md se permiten acciones en línea.
- **Caché:** No aplica.

## Referencias visuales de interfaz

El usuario compartió tres referencias de Pinterest. Se toman como **inspiración de composición y de estilo**, nunca de color: toda la paleta sale de los tokens del Colegio (verde `#0B5D3B`, oro `#C9A24A` y sus derivados de esta spec).

| Referencia                                                                                      | Qué muestra                                                                                                                                                                                                                                                                                                                                                             | Qué se toma                                                                                                                                                                                                                                                                          | Qué no se toma                                                                                                                           |
| ----------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------- |
| `https://pin.it/2XY5jemA8` (mapa de afecciones)                                                 | Pinterest devolvió su portada genérica en dos intentos; no se pudo ver el pin.                                                                                                                                                                                                                                                                                          | Nada hasta recibir una captura (PA-4A.9).                                                                                                                                                                                                                                            | No se asume su contenido.                                                                                                                |
| `https://pin.it/7I4eyx2V6` («Medical Dashboard UI — Visual Design Principles», Alaa M. Hussein) | Panel médico gris claro con tarjetas muy redondeadas, riel lateral de íconos con ítem activo resaltado, buscador, campana y avatar arriba, tarjetas de métricas con minigráficos, modelo anatómico grande en un halo circular con puntos de interés y una tarjeta flotante superpuesta; carrusel de tarjetas por órgano. Explica jerarquía visual y una grilla de 8 px. | Jerarquía clara (una tarjeta destacada por pantalla), grilla de 8 px, tarjetas redondeadas con borde, tarjeta flotante para un dato en vivo, halo circular detrás de la pieza principal, carrusel de tarjetas con botones.                                                           | Relieve neumórfico gris sobre gris (falla el contraste de borde de 3:1), puntos que pulsan sin pausa, azul de acento, imágenes 3D.       |
| `https://pin.it/57fsTwYHp` («Health Dashboard», proyecto «Mour» de Afterglow)                   | Contenedor blanco redondeado con riel lateral y botón principal en pastilla, navegación con chevrones, pestañas «Info / Chat / Doctor page», tarjetas cuadradas con ilustración de línea (una rellena), calendario mensual con días marcados, lista de agenda con avatar y chevron, tarjeta promocional e ilustración de apoyo. Mucho aire y un solo acento.            | Un único acento (verde), mucho espacio en blanco, navegación lateral con chevrones y una acción primaria en pastilla, pestañas para secciones hermanas, tarjetas de categoría con ícono de línea (la activa rellena), calendario compacto y lista con chevron al final de cada fila. | Azul y rosa pastel, ilustraciones y avatares de la lámina, el tamaño pequeño del texto (18 px mínimo en esta spec), textos de la lámina. |

### Principios que se incorporan al sistema

1. **Un acento.** Verde `#0B5D3B` para acciones y estado activo; oro `#C9A24A` solo para selección y foco sobre fondo oscuro (4.93:1 sobre `#06402A`) y detalles decorativos. Nunca oro como texto sobre blanco (2.40:1).
2. **Tarjetas de categoría.** Componente `TarjetaCategoria`: cuadrado redondeado (`--radio-lg`), ícono de línea de `lucide-react` en `--verde-700`, título y cantidad; activa: relleno `#0B5D3B` con texto `#FFFFFF` (7.95:1); inactiva: fondo `#FFFFFF` y borde `--input`. Es un botón con `aria-pressed`, nunca solo color. Se usa donde la tarjeta es un filtro o un destino funcional; no se agregan tarjetas decorativas idénticas (regla de «Layout del panel»).
3. **Navegación del panel y del profesional.** En lg (≥ 1024 px), barra lateral verde oscuro `#06402A` (como en «Layout del panel») con ícono y etiqueta visible (no solo ícono), ítem activo con texto blanco, relleno `rgb(255 255 255 / .12)`, borde izquierdo oro `#C9A24A` de 4 px (4.93:1 sobre el verde oscuro) y `aria-current="page"`; acción primaria de la zona como botón en pastilla arriba del riel. En móvil, `Sheet` con foco controlado (ya definido). Filas de lista con chevron al final y todo el renglón como destino de 48 px. Actualización 2026-12-10, por pedido del usuario y siguiendo la referencia «Side Panel Ui Design» (pin 283726845276155956): el riel queda acoplado al borde izquierdo a toda la altura (ni centrado ni flotante), con secciones «Menú» y «Otros», ícono de línea más etiqueta y sin chevrons; puede contraerse a solo íconos con tooltip y nombre accesible (por defecto expandido); en móvil, barra superior con botón «Menú» de 48 px y etiqueta visible que abre un `Drawer` de HeroUI a la izquierda. La acción primaria en pastilla queda pendiente.
4. **Pestañas para secciones hermanas** (`Tabs` de 48 px) en detalle de legajo y de historia, con panel asociado y flechas de teclado.
5. **Tarjeta flotante.** Componente `TarjetaFlotante` para un dato en vivo o un resumen pegado a otra pieza (por ejemplo el estado «En vivo» del mapa); `--sombra-2`, borde decorativo, `role="status"` cuando se actualiza; en 360 px se convierte en franja en línea para no tapar contenido ni foco (WCAG 2.4.11).
6. **Grilla de 8 px.** Todo el espaciado, los tamaños de ícono y los paddings son múltiplos de 8 (con 4 permitido solo para ajustes finos); la escala de Tailwind de 4 px se usa en ritmo 2, 4, 6, 8, 12 y 16 unidades.
7. **Jerarquía.** Una sola tarjeta destacada por pantalla (relleno verde); el resto con borde. Títulos de pantalla en 28 a 32 px, de sección en 20 a 24 px y cuerpo en 18 px.
8. **Halo.** Elemento decorativo circular detrás de la pieza principal (`verde-50` sobre `--fondo`, sin degradado con color ajeno a la paleta), `aria-hidden`.
9. **Elevación.** Solo `--sombra-1` y `--sombra-2` verdes, siempre con borde; sin sombras gris sobre gris.
10. **Movimiento.** Sin pulsos continuos. Los destellos de atención duran una vez 200 ms y se anulan con `prefers-reduced-motion: reduce`.
11. **Ilustración.** Íconos de línea de `lucide-react` y siluetas propias en SVG; no se copian ilustraciones ni avatares de las referencias.

Estos principios se aplican en: layout del panel y del profesional (riel y acción primaria), `TarjetaCategoria` en filtros y resúmenes (etapas 1, 3 y 4), `TarjetaFlotante` (etapa 4 anexo A), calendario compacto con días marcados en la agenda (etapa 2) y pestañas en detalles. Cada etapa referencia este apartado en lugar de repetirlo.

## 7. Flujos y formularios

### Patrón de formulario

1. Un esquema zod por formulario vive en `src/lib/esquemas/<dominio>.ts`.
2. El cliente usa react-hook-form con el mismo esquema; la Server Action lo repite antes de hablar con la API.
3. La validación ocurre al salir de un campo con contenido y al enviar si falta un obligatorio.
4. Si falla el envío, aparece arriba un resumen con `role="alert"`, recibe el foco y cada ítem enlaza al campo.
5. El error también queda debajo del campo con `aria-invalid`, `data-invalid` y `aria-describedby`.
6. No se borra lo escrito. El botón muestra Spinner y «Guardando…» solo durante el pedido.
7. Inputs con `name`, `autocomplete` correcto e `inputmode`; no se bloquea pegar. En formularios del panel se avisa antes de salir con cambios sin guardar.

### Patrón de Server Action

1. Leer la sesión del servidor.
2. Ejecutar `requerirRol` antes de cualquier lectura o escritura sensible.
3. Validar con zod.
4. Llamar a la API con `Authorization: Bearer` desde el servidor.
5. Traducir el error por código.
6. Generar `Idempotency-Key` cuando el endpoint la declare; en formularios cliente, la clave UUID v4 nace al empezar ese intento y se reutiliza solo en reintento del mismo envío.
7. Invalidar con `updateTag` o `revalidateTag` según la guía vigente de Next 16.

`useOptimistic` solo se admite cuando revertir es barato y el servidor decide: marcar documento presentado, confirmar un turno en agenda del panel o publicar/despublicar contenido. Nunca en reserva de turno, movimientos económicos ni ficha clínica.

### Flujo de error de API

El formato objetivo es RFC 9457 `problem+json`: `type`, `title`, `status`, `detail`, `instance`, `codigo`, `requestId`; `errores` por campo solo aparece en 400. Mientras v1.yaml no lo publique, `ErrorApi` sigue aceptando el formato NestJS, pero la traducción visible se decide por `codigo` y no solo por status. El `requestId` se muestra chico al pie del error como «Código de consulta: …» para soporte; nunca se muestra el detalle técnico.

| código / status              | mensaje visible base                                                                                 |
| ---------------------------- | ---------------------------------------------------------------------------------------------------- |
| `NO_AUTENTICADO`             | «Su sesión venció. Ingrese de nuevo.»                                                                |
| `SIN_PERMISO`                | «No tiene permiso para ver esto. Si cree que corresponde, pida acceso.»                              |
| `NO_ENCONTRADO`              | «No encontramos lo que busca.»                                                                       |
| `SOLICITUD_INVALIDA`         | errores por campo más «Revise los datos marcados.»                                                   |
| `TENANT_REQUERIDO`           | «No pudimos identificar el Colegio. Vuelva a ingresar.»                                              |
| `DEMASIADAS_SOLICITUDES`     | «Espere N segundos e intente de nuevo.» usando `Retry-After`                                         |
| 428 `IDEMPOTENCIA_REQUERIDA` | error de programación: mensaje genérico, log interno y corrección del cliente                        |
| `TURNO_SUPERPUESTO`          | «Ese horario se acaba de ocupar. Elija otro.»                                                        |
| `INTERVALO_OCUPADO`          | «Ese intervalo ya está ocupado. Elija otro.»                                                         |
| `FUERA_DE_HORARIO`           | «Ese horario no está disponible. Elija uno dentro de la agenda.»                                     |
| `TOPE_DE_TURNOS`             | «Ya tiene turnos pedidos con ese DNI. Para pedir otro, primero tiene que pasar o cancelarse alguno.» |
| `TRANSICION_INVALIDA`        | «Este turno ya cambió y no se puede actualizar así.»                                                 |
| `MATRICULA_DUPLICADA`        | «Ya existe un legajo con esa matrícula.»                                                             |
| `CODIGO_DUPLICADO`           | «Ya existe un tipo de documento con ese código.»                                                     |
| `DOCUMENTO_DUPLICADO`        | «Ese documento ya fue registrado para ese año.»                                                      |
| `REFERENCIA_INVALIDA`        | «Un dato relacionado ya no existe. Actualice la pantalla.»                                           |
| `CONFIGURACION_INCOMPLETA`   | «La credencial no se puede emitir hasta completar la configuración.»                                 |
| `PROFESIONAL_NO_VINCULADO`   | «Su cuenta todavía no está vinculada a un legajo. Avísele a secretaría.»                             |
| `PACIENTE_EXISTENTE`         | «Ese paciente ya existe. Se usa la ficha encontrada.»                                                |
| `HISTORIA_EXISTENTE`         | «Esa historia ya existe. Se abre la historia encontrada.»                                            |
| `CUOTA_EXISTENTE`            | «Ya existe una cuota para ese profesional y período.»                                                |
| `SERVICIO_NO_DISPONIBLE`     | «El servicio no está disponible ahora. Intente en unos minutos.»                                     |
| 501                          | «Esta función todavía no está disponible.»                                                           |

La UI mapea 400/422 a campos, 401 a `/ingresar?volver=<ruta>`, 403 a la pantalla de sin permiso, 404 a «No encontramos…», 409 al conflicto de negocio, 429 a espera, 501 a función no disponible y 5xx/red a «No pudimos conectar…» con «Reintentar». El cuerpo crudo nunca se muestra.

### Qué sale del navegador por el límite por IP

El backend limita rutas públicas por IP y no confía en encabezados de IP de origen no confiable. Si el servidor de Next llamara por todas las visitas, compartiría una sola IP. Decisión transversal, confirmada por el backend ([P-42](../preguntas-abiertas.md), resuelta; PA-0.10 del backend): `verifyCredencial`, `getDisponibilidadPublica` y `createReservaPublica` se llaman desde el navegador directo a la API, con CORS, `credentials: false` y sin token. En Vercel el límite por IP del backend usa `TRUST_PROXY=1` y toma la IP del cliente de `req.ip` (RN-0.23 del backend). La verificación renderiza el marco en el servidor y el resultado en el cliente con skeleton; sigue `noindex` y sin caché. La reserva usa zod + react-hook-form e `Idempotency-Key` en el cliente, no Server Action. Padrón y contenidos públicos salen del servidor con caché corta porque son pocas solicitudes; las rutas con sesión salen del servidor.

### Tiempo real

La base objetivo del backend es Neon por ADR 0008; Supabase Realtime no aplica. La disponibilidad se refresca por sondeo y el rechazo final es 409. Un canal propio (SSE) queda condicionado a PA-2.4. Supabase en el frontend queda solo para Auth.

### Flujo de sesión

> **Nota 2026-12-14:** el ingreso ya no es con correo y contraseña: es con cuenta de Google según la sección 16 y el [ADR 0007](../adr/0007-ingreso-con-cuenta-de-google.md). Lo que sigue se mantiene: cookie httpOnly, barrera real en el servidor y 401/403 de la API.

El ingreso será con correo y contraseña de Supabase Auth en la etapa 1. La cookie es httpOnly, Secure y SameSite=Lax. `src/proxy.ts` solo hace una redirección optimista si no hay cookie; la barrera real es `requerirRol()` en layout, página y action, más el 401/403 de la API. Ocultar botones no es control de acceso.

### Confirmación destructiva

La confirmación nombra la acción y su consecuencia: «Cancelar este turno libera el horario». El botón destructivo repite el verbo y el foco vuelve al disparador si se cancela.

## 8. Experiencia de uso

La interfaz es sobria y memorable en un solo lugar: la credencial. El resto prioriza lectura y pocas decisiones. Se usa una acción principal por pantalla, contenido alineado a la izquierda, largo de línea acotado y formularios de una columna.

Los toasts confirman acciones terminadas («Documento registrado»). No se usan para errores que exigen corrección; esos quedan en un `Alert` junto al lugar del problema. La navegación por teclado es parte del diseño, no una revisión posterior. Las micro-interacciones responden a la acción de la persona: presión, selección, aparición de confirmación. No hay animaciones decorativas por sección.

Objetivos táctiles: WCAG 2.2 exige 24×24 CSS px como mínimo; la regla del producto sube a 48px para acciones principales y todo lo que toca el paciente, y 44px para secundarios. Entre objetivos hay al menos 8px.

## 9. Seguridad y privacidad

- Las llamadas privadas salen del servidor; el token nunca va a `localStorage` ni a un componente cliente.
- Los roles se leen de `GET /v1/auth/me`, nunca de `user_metadata`.
- Módulos con token usan `import "server-only"`.
- No hay datos de salud ni legajos en caché pública. `/panel` y `/profesional` usan `Cache-Control: private, no-store`.
- CSP estricta prevista: `default-src 'self'`; scripts con nonce y `strict-dynamic`; `connect-src` limitado al origen y la base de la API; Supabase Auth solo se agrega si el navegador realmente habla con Auth (con Server Action no hace falta); imágenes propias, datos y blob, más almacenamiento de fotos cuando exista; `frame-ancestors 'none'`; `base-uri 'self'`; `form-action 'self'`; `object-src 'none'`.
- El nonce de CSP sale de `src/proxy.ts`. Existe un choque conocido con páginas públicas cacheadas; la tarea correspondiente lee la guía de Next 16 y documenta cualquier relajación en un ADR.
- Headers adicionales: `X-Content-Type-Options: nosniff`, `Referrer-Policy: strict-origin-when-cross-origin`, `no-referrer` en `/verificar/*`, `Permissions-Policy: camera=(), microphone=(), geolocation=()` y HSTS en producción.
- Variables `NEXT_PUBLIC_*` solo para datos públicos como `NEXT_PUBLIC_API_BASE_URL`. Nunca secretos ni claves de rol de servicio.
- Contenido cargado en el panel se muestra como texto. No se usa `dangerouslySetInnerHTML`; si algún día se acepta formato, se sanitiza en el servidor.
- Los logs del frontend no incluyen datos personales ni cuerpos de respuesta. Las trazas técnicas no se exponen.

## 10. Requisitos no funcionales

Accesibilidad objetivo: WCAG 2.2 AA. Criterios nuevos aplicables: 2.4.11 foco no tapado, 2.5.7 alternativa a arrastrar, 2.5.8 tamaño del objetivo, 3.2.6 ayuda consistente, 3.3.7 entrada redundante y 3.3.8 autenticación accesible (permitir pegar y gestores de contraseñas en `/ingresar`).

Contraste verificado, copiado de los tokens calculados:

| Par                       | Contraste | Uso                                      |
| ------------------------- | --------: | ---------------------------------------- |
| `#14241C` sobre `#FFFFFF` |     16.17 | texto principal                          |
| `#14241C` sobre `#F4F7F4` |     14.98 | texto sobre fondo                        |
| `#2C4036` sobre `#FFFFFF` |     11.09 | texto secundario                         |
| `#0B5D3B` sobre `#FFFFFF` |      7.95 | marca y acción sobre claro               |
| `#FFFFFF` sobre `#0B5D3B` |      7.95 | texto en acción principal                |
| `#FFFFFF` sobre `#06402A` |     11.83 | texto sobre encabezado oscuro            |
| `#C9A24A` sobre `#06402A` |      4.93 | oro sobre verde oscuro                   |
| `#C9A24A` sobre `#FFFFFF` |      2.40 | prohibido para texto e ícono informativo |
| `#06402A` sobre `#C9A24A` |      4.93 | texto sobre fondo oro                    |
| `#8C1D18` sobre `#FFFFFF` |      9.11 | error                                    |
| `#5B4403` sobre `#F4F0E8` |      8.18 | advertencia                              |
| `#5F8C73` sobre `#FFFFFF` |      3.83 | borde de control, cumple 3:1             |
| `#C5D5CB` sobre `#FFFFFF` |      1.53 | solo borde decorativo                    |

Rendimiento: LCP menor que 2,5 s, INP menor que 200 ms y CLS menor que 0,1 en p75, medidos en celular de gama media con 4G simulado. Presupuesto orientativo de JavaScript inicial en rutas públicas: 150 KB gzip o menos. `next/font`, `next/image` con dimensiones, espacio reservado, Suspense y pedidos independientes en paralelo. `/reservar` puede diferir el cliente de tiempo real.

SEO solo público: metadata por página, `metadataBase`, Open Graph, `sitemap.ts`, `robots.ts` con exclusión de `/panel`, `/profesional`, `/ingresar` y `/verificar/`, JSON-LD `Organization` en `/`, URLs legibles y `lang="es-AR"`. Padrón `noindex` por defecto hasta [P-33](../preguntas-abiertas.md).

Navegadores: últimas dos versiones de Chrome, Safari, Firefox y Edge; Safari iOS 16 o superior; Chrome Android actual.

## 11. Estrategia de tests

Infraestructura obligatoria antes de negocio:

- Vitest 3 + Testing Library para componentes y esquemas zod.
- Playwright en TypeScript con tres proyectos: `celular` (Pixel 5), `tablet` (768×1024) y `escritorio`.
- `@axe-core/playwright` en cada pantalla de cada etapa, reglas WCAG 2.2 A/AA, sin violaciones serias ni críticas.
- Capturas `toHaveScreenshot` por pantalla en tres viewports, con datos ficticios fijos y `reducedMotion: 'reduce'`.
- API simulada propia en `e2e/api-simulada/`, servidor Node sin dependencias. Los Server Components no pueden interceptarse con `page.route`; por eso los e2e corren contra esa API, levantada por `webServer` junto con `next dev` y con `NEXT_PUBLIC_API_BASE_URL` apuntando a ella.
- La API simulada permite forzar 401, 403, 404, 409, 429, 500 y 501 con un encabezado de prueba.
- `storageState` por rol; `/v1/auth/me` responde según token ficticio.
- Locators por rol y nombre accesible, aserciones web-first y sin esperas fijas.
- Smoke opcional contra backend local cuando exista; nunca reemplaza los e2e deterministas.

La recomendación externa de usar Python para explorar aplicaciones no cambia el stack existente: el repo ya usa `@playwright/test` en TypeScript.

## 12. Dependencias

Depende de la etapa 0 del backend: guard JWT, formato de error, CORS con el origen del frontend y rate limiting. Depende también del contrato `openapi/v1.yaml`, hoy en borrador.

Antes de implementar cualquier API de framework hay que leer `node_modules/next/dist/docs/`. En particular: `params` y `searchParams` son promesas y su lectura va dentro de `<Suspense>`; la protección optimista vive en `src/proxy.ts`, no en `middleware.ts`; `cacheComponents` está activo.

## 13. Riesgos y mitigaciones

| Riesgo                                             | Mitigación                                                                                                        |
| -------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- |
| El contrato está en borrador y cambia.             | Tipos generados desde copia fijada, un solo `rutas.ts`, API simulada armada desde el YAML y tareas de alineación. |
| CSP con nonce choca con caché pública.             | Leer la guía de Next 16 y documentar en ADR cualquier relajación antes de implementar negocio.                    |
| La infraestructura de tiempo real cambia con Neon. | Supabase Realtime no aplica con ADR 0008; usar sondeo y mantener PA-2.4/P-31 para un canal propio.                |
| shadcn instala tamaños chicos.                     | Revisar cada `add` contra objetivos táctiles antes de usarlo.                                                     |
| El personal tiene poca práctica digital.           | Probar con personas reales del Colegio usando datos ficticios; nunca cargar datos reales en git.                  |
| El modo oscuro heredado reaparece accidentalmente. | Mantener bloque `.dark` inerte y prohibir `dark:` manuales; cualquier cambio exige ADR.                           |

## 14. Preguntas abiertas

- [P-20](../preguntas-abiertas.md): idioma y forma de las rutas de la API.
- [P-21](../preguntas-abiertas.md): dónde vive la sesión, pendiente hasta que el backend cierre su etapa 0.
- [P-37](../preguntas-abiertas.md): formato de error.
- [P-38](../preguntas-abiertas.md): encabezado del tenant.
- [P-40](../preguntas-abiertas.md): puerto local compartido.
- [P-31](../preguntas-abiertas.md): tiempo real y canal propio.
- [P-42](../preguntas-abiertas.md): resuelta el 2026-12-08; llamadas públicas desde el navegador con `TRUST_PROXY=1` en Vercel (PA-0.10 del backend).

## 15. Desglose de tareas

| Tarea  | Qué incluye                                                                                                                                                                                                                                                                                                                                                                      | Terminado cuando                                                                                                                                    |
| ------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| T-0.01 | Alinear el código de rol en `src/lib/auth/roles.ts` (`ROLES`, `ROLES_PROFESIONAL`, `ETIQUETA_ROL` con etiqueta «profesional matriculado»), actualizar la nota de `src/lib/auth/politica-rutas.ts` y la expectativa de `src/lib/auth/politica-rutas.test.ts` a `["profesional"]`; los textos de `src/config/navegacion.ts` conservan «matriculado» solo como palabra de interfaz. | `npm run typecheck` y los tests pasan; `rg '"matriculado"' src/lib/auth` no devuelve código de rol.                                                 |
| T-0.02 | Volcar tokens primitivos y semánticos en `globals.css`, corregir `--input` a verde-500 y separar `--border` decorativo.                                                                                                                                                                                                                                                          | Revisión visual del contraste y `rg` sin hex de marca sueltos fuera de tokens.                                                                      |
| T-0.03 | Crear escala tipográfica y utilidades de largo de línea, cifra y títulos equilibrados.                                                                                                                                                                                                                                                                                           | Una página de muestra local muestra todos los tamaños y `npm run lint` pasa.                                                                        |
| T-0.04 | Definir sombras, radios y duraciones con `prefers-reduced-motion`.                                                                                                                                                                                                                                                                                                               | La inspección en navegador confirma los tokens y reduced-motion sin desplazamientos.                                                                |
| T-0.05 | Instalar el primer bloque de componentes shadcn y agrandar tamaños táctiles.                                                                                                                                                                                                                                                                                                     | Revisión de cada componente con objetivo mínimo y test unitario de accesibilidad básica.                                                            |
| T-0.06 | Construir layouts responsive de las tres zonas con navegación descriptiva.                                                                                                                                                                                                                                                                                                       | Visual en celular, tablet y escritorio sin desplazamiento horizontal.                                                                               |
| T-0.07 | Crear componentes de estado compartidos: vacío, error, sin permiso y skeletons por patrón.                                                                                                                                                                                                                                                                                       | Testing Library verifica textos, roles y botón «Reintentar».                                                                                        |
| T-0.08 | Configurar Toaster con región `aria-live` y reglas de cuándo usar toast.                                                                                                                                                                                                                                                                                                         | Un test anuncia éxito y comprueba que errores de acción quedan en `Alert`.                                                                          |
| T-0.09 | Instalar `openapi-typescript` y generar `src/lib/api/esquema.d.ts` desde una copia fijada del YAML, con script `npm run api:tipos`.                                                                                                                                                                                                                                              | El archivo generado compila y registra fecha/commit del YAML de origen.                                                                             |
| T-0.10 | Alinear `src/lib/api/rutas.ts` y `docs/integracion-api.md` con el contrato objetivo: YAML publicado más cambios confirmados del backend.                                                                                                                                                                                                                                         | Tabla de rutas coincide con `openapi/v1.yaml` y no quedan rutas viejas en código.                                                                   |
| T-0.11 | Ampliar `ErrorApi` para NestJS y RFC 9457 con mensajes por código.                                                                                                                                                                                                                                                                                                               | Tests unitarios cubren 400/401/403/404/409/429/500/501 en ambos formatos.                                                                           |
| T-0.12 | Instalar zod, react-hook-form y resolvers; implementar un formulario de ejemplo sin negocio.                                                                                                                                                                                                                                                                                     | El test muestra resumen con foco, error de campo y conservación de lo escrito.                                                                      |
| T-0.13 | Crear helper de Server Action segura: sesión, rol, zod, API y traducción de error.                                                                                                                                                                                                                                                                                               | Un action de ejemplo falla sin rol y pasa con rol ficticio en tests.                                                                                |
| T-0.14 | Implementar infraestructura de sesión con `@supabase/ssr`, `obtenerSesion` y `requerirRol`, sin pantalla de ingreso.                                                                                                                                                                                                                                                             | Tests de servidor verifican roles desde `/v1/auth/me` y ningún token llega al cliente.                                                              |
| T-0.15 | Configurar headers de seguridad y CSP leyendo las guías de Next 16 en `node_modules/next/dist/docs/`.                                                                                                                                                                                                                                                                            | Headers visibles en respuesta local y ADR si hay que relajar CSP pública.                                                                           |
| T-0.16 | Crear API simulada en `e2e/api-simulada/` con respuestas ficticias armadas desde el contrato objetivo y control de errores por encabezado de prueba.                                                                                                                                                                                                                             | Playwright la levanta con `webServer` y fuerza 401, 403, 409 y 501.                                                                                 |
| T-0.17 | Agregar proyecto `tablet`, axe y capturas visuales en los tres viewports.                                                                                                                                                                                                                                                                                                        | `e2e/etapa-0/accesibilidad.spec.ts` y `responsive.spec.ts` corren verdes.                                                                           |
| T-0.18 | Agregar metadata base, `metadataBase`, Open Graph, `sitemap.ts`, `robots.ts` y JSON-LD `Organization`.                                                                                                                                                                                                                                                                           | Build genera las rutas y robots excluye zonas privadas y verificación.                                                                              |
| T-0.19 | Instrumentar Web Vitals en desarrollo y una medición Lighthouse documentada.                                                                                                                                                                                                                                                                                                     | Se guarda una captura o salida con LCP, INP y CLS del recorrido base.                                                                               |
| T-0.20 | Proponer actualización de la consecuencia del ADR 0003 sobre tipos generados, si el responsable la aprueba.                                                                                                                                                                                                                                                                      | ADR actualizado o decisión explícita de mantenerlo.                                                                                                 |
| T-0.21 | Actualizar documentación de infraestructura cuando cambien rutas o contrato: `mapa-del-sitio.md`, `integracion-api.md` y `backlog.md`.                                                                                                                                                                                                                                           | Los documentos enlazan las decisiones nuevas y no conservan rutas viejas como vigentes.                                                             |
| T-0.22 | Prueba de aceptación y capacitación breve con el Colegio, usando checklist fuera del repo y sin datos reales.                                                                                                                                                                                                                                                                    | Checklist firmado por quien valide y observaciones convertidas en preguntas o tareas.                                                               |
| T-0.23 | Crear helpers de paginación por cursor y «Cargar más» con filtros en URL.                                                                                                                                                                                                                                                                                                        | Un listado de ejemplo agrega la segunda página sin poner el cursor en la URL.                                                                       |
| T-0.24 | Crear helper de `Idempotency-Key` y de llamadas públicas desde el navegador sin credenciales.                                                                                                                                                                                                                                                                                    | Tests muestran reintento con la misma clave y `credentials: false` en la llamada pública.                                                           |
| T-0.25 | Implementar `TarjetaCategoria`, `TarjetaFlotante`, halo y navegación lateral con chevrones según «Referencias visuales de interfaz», solo con tokens del Colegio.                                                                                                                                                                                                                | Revisión visual en tres viewports; `rg` sin colores fuera de los tokens; contraste verificado.                                                      |
| T-0.26 | Retirar `src/lib/supabase/navegador.ts` como cliente de tiempo real y dejar Supabase solo para Auth; actualizar `.env.example` y README.                                                                                                                                                                                                                                         | No quedan referencias al cliente como mecanismo de tiempo real; las variables documentadas corresponden a Supabase Auth y `npm run typecheck` pasa. |

## 16. Actualización 2026-12-14 — ingreso con Google, aviso de dominio y subida de archivos

Salida de la reunión con el Colegio del 2026-12-13. Decisiones del backend: ADR 0023 (cuenta de Google por matriculado), ADR 0027 (dominio propio requerido para credenciales reales) y el anexo de lanzamiento, dominio y almacenamiento. Decisión de interfaz: [ADR 0007](../adr/0007-ingreso-con-cuenta-de-google.md). **Esta sección manda sobre cualquier sección anterior que difiera**; en particular reemplaza el ingreso con correo y contraseña del «Flujo de sesión» y actualiza la pantalla «Ingreso» de la spec de etapa 1 (H-1.1, su ficha de pantalla y T-1.01).

### 16.1 Ingreso con cuenta de Google

El matriculado no se registra ni elige contraseña: su cuenta nace de la precarga automática que el backend genera al aprobar el legajo, y entra con la cuenta de Google cuyo correo verificado coincide con el declarado en el legajo. El flujo OAuth/OIDC lo ejecuta el proveedor externo de identidad; el frontend nunca recibe contraseñas, códigos de Google en formularios propios ni tokens para la API en el navegador.

#### H-0.10 — ingresar con Google y llegar a la zona propia

Trazabilidad: CA-1.1. Pantalla o pieza: /ingresar.

- **Dado** una persona abre `/ingresar` en el entorno productivo simulado
- **Cuando** elige «Continuar con Google» usando el locator accesible `getByRole('button', { name: 'Continuar con Google' })` y el retorno simulado de OAuth es correcto.
- **Y** la API simulada responde 200 en `/v1/auth/me` con `{ userId: '<uuid>', tenant: { id: '<uuid>', slug: '<slug>', nombre: '<colegio>' }, membresia: { estadoValidacion: 'validada' }, roles: ['profesional'], permisos: [{ codigo: 'profesional.leer', alcance: 'propio' }], profesionalId: '<uuid>' }`.
- **Entonces** la persona llega a `/profesional` (o al valor seguro de `volver`) y en el HTML de `/ingresar` nunca apareció un formulario de contraseña.
- Test e2e: `e2e/etapa-0/ingreso-google.spec.ts › «ingresa con Google y llega a su zona»`.

#### H-0.11 — cuenta de Google sin acceso al sistema

Trazabilidad: CA-1.1. Pantalla o pieza: /ingresar.

- **Dado** una persona completó el retorno de Google con una cuenta sin precarga, sin membresía o con la vinculación bloqueada
- **Cuando** el servidor consulta `/v1/auth/me`.
- **Y** la API simulada responde 403 con `{ type: 'about:blank', title: 'Sin permiso', status: 403, detail: '<sin acceso>', instance: '<instancia>', codigo: 'SIN_PERMISO', requestId: '<uuid>' }`.
- **Entonces** se lee «Esta cuenta de Google no tiene acceso al sistema del Colegio. Si es profesional matriculado, verifique que sea el correo que declaró en su legajo; si el problema sigue, avísele a secretaría.» junto con la acción «Ingresar con otra cuenta», sin revelar si el correo existe ni mostrar datos del legajo. La aserción accesible principal es `getByRole('heading', { name: 'Esta cuenta no tiene acceso' })`.
- Test e2e: `e2e/etapa-0/ingreso-google.spec.ts › «muestra aviso uniforme cuando la cuenta no tiene acceso»`.

#### H-0.12 — cuenta en validación institucional

Trazabilidad: CA-1.1. Pantalla o pieza: /ingresar.

- **Dado** una persona con registro manual pendiente de validación completó el ingreso con Google
- **Cuando** el servidor consulta `/v1/auth/me`.
- **Y** la API simulada responde 200 con `{ userId: '<uuid>', tenant: { id: '<uuid>', slug: '<slug>', nombre: '<colegio>' }, membresia: { estadoValidacion: 'pendiente' }, roles: [], permisos: [] }`.
- **Entonces** se lee «Su cuenta está en revisión. Cuando secretaría la valide, va a poder ingresar.» con la acción «Cerrar sesión», y ninguna ruta de negocio queda accesible. La aserción accesible principal es `getByRole('heading', { name: 'Cuenta en revisión' })`.
- Test e2e: `e2e/etapa-0/ingreso-google.spec.ts › «muestra cuenta en revisión sin acceso a negocio»`.

#### H-0.13 — error o cancelación del ingreso con Google

Trazabilidad: sin CA directa. Pantalla o pieza: /ingresar y /ingresar/callback.

- **Dado** el retorno de Google llega con error o la persona canceló la elección de cuenta
- **Cuando** el callback procesa el resultado.
- **Y** la API simulada no recibe ningún pedido con token porque no hay sesión.
- **Entonces** `/ingresar` muestra «No pudimos completar el ingreso con Google. Intente de nuevo.» con el botón «Continuar con Google» disponible otra vez, sin trazas ni códigos técnicos visibles, y el foco queda en el aviso.
- Test e2e: `e2e/etapa-0/ingreso-google.spec.ts › «muestra error claro y permite reintentar el ingreso»`.

#### H-0.14 — el selector de desarrollo nunca sale en producción

Trazabilidad: sin CA directa. Pantalla o pieza: /ingresar.

- **Dado** un build de producción contra el dominio real
- **Cuando** cualquier persona abre `/ingresar`.
- **Y** la configuración de entorno tiene el proveedor externo de identidad (no `dev`).
- **Entonces** el HTML no contiene el selector de usuarios ficticios, ni sus claves, ni el separador de entorno de prueba; la única acción de ingreso es «Continuar con Google». **Y dado** el desarrollo local o el sandbox de demostración, **cuando** se abre la misma ruta, **entonces** el selector aparece debajo del separador «Solo para pruebas» con su aviso de datos ficticios.
- Test e2e: `e2e/etapa-0/ingreso-google.spec.ts › «no renderiza el selector dev en producción»` más test unitario de la condición de entorno.

#### Reglas de negocio visibles del ingreso

- **RN-0.15.** El ingreso productivo es únicamente con cuenta de Google. No existe formulario de correo y contraseña en ninguna pantalla: la plataforma no guarda contraseñas. La cuenta del matriculado nace validada por la aprobación del legajo (precarga automática del backend); el registro manual pendiente de validación sigue existiendo para las demás personas y muestra el estado «en revisión».
- **RN-0.16.** El botón «Continuar con Google» sigue los lineamientos de marca de Google: logo oficial multicolor sin modificar, fondo claro, borde visible, texto oscuro y altura mínima de 48px. El logo es la única excepción de paleta del sistema por ser marca de un tercero; nunca se usa el logo solo, sin texto, y la marca lleva `translate="no"`.
- **RN-0.17.** El selector de usuarios de desarrollo existe solo en desarrollo local y en el sandbox de demostración con datos ficticios, controlado por la configuración de entorno (`AUTH_PROVEEDOR`), nunca por una condición del navegador. En producción real no se renderiza ni llegan las claves al HTML; el aviso «Entorno de demostración: usuarios y datos ficticios. No ingrese datos reales.» acompaña al sandbox mientras exista.
- **RN-0.18.** Los estados de acceso se deciden solo por `/v1/auth/me`: 403 uniforme significa «sin acceso» (no se distingue «sin precarga» de «conflicto bloqueado», porque el backend no lo revela y la interfaz tampoco); 200 con `membresia.estadoValidacion` `pendiente` significa «en revisión»; 200 validada con roles habilita la zona. Nunca se muestra si un correo existe, ni datos del legajo, ni el motivo interno de un bloqueo. El campo `membresia` es la forma objetivo documentada en el anexo de usuarios del backend; el runtime todavía no lo publica y el aviso de «en revisión» se activa cuando lo haga, sin cambiar el resto del flujo.
- **RN-0.19.** Las redirecciones son cerradas: `volver` acepta solo rutas internas de la zona permitida (igual que antes) y el destino final del flujo OAuth es el configurado en el proveedor de identidad —en producción, bajo el dominio propio— nunca una URL arbitraria enviada por el cliente.

#### Pantalla de ingreso rediseñada

Esta ficha reemplaza a la pantalla «Ingreso» de la spec de etapa 1 en todo lo que difiera.

- **Ruta y grupo:** `/ingresar`, grupo `(publico)`, `noindex`; más el route handler `/ingresar/callback` para el retorno de OAuth.
- **Propósito:** autenticar a personas con cuenta mediante Google, sin convertir al paciente en usuario ni pedir contraseñas.
- **Quién:** `presidencia`, `secretaria`, `tesoreria`, `administrador_institucion`, `profesional`.
- **Componentes:** `Card`, `Button` de Google según RN-0.16, `Alert`, `Spinner`; en entornos de prueba, el separador «Solo para pruebas» y el selector dev existente. No hay `Input` de contraseña.
- **Datos:** proveedor externo de identidad con `@supabase/ssr` (redirección y callback con intercambio en el servidor); después `GET /v1/auth/me` (`getMe`, DTO objetivo `Sesion` con `membresia.estadoValidacion`, `roles`, `permisos` y `profesionalId`) para decidir zona y estado. La operación de materialización del primer ingreso se invoca donde el backend la documente (PA-0.17).
- **Estados:**
  - Cargando: skeleton con la forma de la tarjeta y el botón; durante el retorno de OAuth, el callback muestra «Terminando el ingreso…» en una región `role="status"`.
  - Vacío: No aplica: la pantalla es una acción de acceso, no un listado.
  - Error: «No pudimos completar el ingreso con Google. Intente de nuevo.» Sin trazas técnicas; el error de red o 5xx de `/v1/auth/me` usa el patrón general con «Reintentar».
  - Sin permiso: el aviso uniforme de H-0.11 para la cuenta sin acceso; el aviso de revisión de H-0.12 para la membresía pendiente.
  - Éxito: redirige a la zona que corresponde o al valor seguro de `volver`.
- **Acciones y feedback:** «Continuar con Google» de ancho completo; la cuenta sin acceso ofrece «Ingresar con otra cuenta»; la cuenta en revisión ofrece «Cerrar sesión»; «Cerrar sesión» termina también la sesión del proveedor para que el cambio de cuenta muestre el selector de Google.
- **Responsive:** una columna angosta centrada en flujo; botón de al menos 48px; desde md la tarjeta tiene ancho máximo de lectura.
- **Caché:** sin caché; cookies httpOnly, Secure, SameSite=Lax; el callback no se cachea y no acepta parámetros de destino arbitrarios.

#### Textos visibles exactos del ingreso

| Momento                             | Texto visible                                                                                                                                                                                    |
| ----------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Título de la pantalla               | «Ingresar al portal»                                                                                                                                                                             |
| Introducción                        | «El ingreso es con la cuenta de Google registrada en el Colegio. Si es profesional matriculado, use el correo que declaró en su legajo.»                                                         |
| Botón principal                     | «Continuar con Google»                                                                                                                                                                           |
| Retorno de OAuth en curso           | «Terminando el ingreso…»                                                                                                                                                                         |
| Error o cancelación                 | «No pudimos completar el ingreso con Google. Intente de nuevo.»                                                                                                                                  |
| Cuenta sin acceso (encabezado)      | «Esta cuenta no tiene acceso»                                                                                                                                                                    |
| Cuenta sin acceso (cuerpo)          | «Esta cuenta de Google no tiene acceso al sistema del Colegio. Si es profesional matriculado, verifique que sea el correo que declaró en su legajo; si el problema sigue, avísele a secretaría.» |
| Acción de la cuenta sin acceso      | «Ingresar con otra cuenta»                                                                                                                                                                       |
| Cuenta en revisión (encabezado)     | «Cuenta en revisión»                                                                                                                                                                             |
| Cuenta en revisión (cuerpo)         | «Su cuenta está en revisión. Cuando secretaría la valide, va a poder ingresar.»                                                                                                                  |
| Separador del selector dev          | «Solo para pruebas»                                                                                                                                                                              |
| Aviso del sandbox (ya implementado) | «Entorno de demostración: usuarios y datos ficticios. No ingrese datos reales.»                                                                                                                  |

#### Accesibilidad del ingreso

- El botón de Google es un control real con texto visible, foco de 3px y 48px de alto; cumple el criterio 3.3.8 porque no exige memorizar ni transcribir contraseñas ni resolver rompecabezas.
- La redirección es una navegación completa del navegador, anunciada por el cambio de contexto; el retorno muestra estado «Terminando el ingreso…» en `role="status"` para que el lector de pantalla lo anuncie.
- Los avisos de sin acceso y de revisión son encabezados de página con una sola acción clara; no usan solo color ni íconos.

#### Endpoints y superficies que consume el ingreso

| Superficie                                       | Uso                                                                                                                                                             |
| ------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `GET /v1/auth/me`                                | Única fuente de verdad del estado de acceso después del ingreso (RN-0.18); una vez por request con `React.cache`.                                               |
| `POST /v1/auth/dev/sesion`                       | Solo entornos de prueba: selector de usuarios ficticios del desarrollo local y del sandbox (RN-0.17).                                                           |
| Proveedor externo de identidad (`@supabase/ssr`) | Redirección a Google y callback con intercambio del código en el servidor; no es un endpoint de la API y la API nunca recibe códigos ni credenciales de Google. |
| Materialización del primer ingreso               | Sin endpoint documentado todavía: la ruta o hook exacto la define el backend en OpenAPI (PA-0.17). El frontend no la inventa.                                   |

Secuencia del ingreso:

```mermaid
sequenceDiagram
  participant M as Persona
  participant F as Frontend (servidor de Next)
  participant P as Proveedor de identidad (Google federado)
  participant API as API /v1

  M->>F: «Continuar con Google» en /ingresar
  F-->>M: redirección al proveedor
  M->>P: elige su cuenta de Google
  P-->>M: retorno a /ingresar/callback
  M->>F: GET /ingresar/callback
  F->>P: intercambio del código (lado del servidor)
  P-->>F: sesión del proveedor externo (cookie httpOnly)
  Note over F,API: materialización del primer ingreso<br/>según lo documente el backend (PA-0.17)
  F->>API: GET /v1/auth/me (Bearer)
  alt 200 validada con roles
    API-->>F: sesión con roles y permisos
    F-->>M: redirige a su zona o a volver
  else 200 con membresía pendiente
    API-->>F: roles y permisos vacíos
    F-->>M: «Cuenta en revisión»
  else 403 uniforme
    API-->>F: SIN_PERMISO
    F-->>M: «Esta cuenta no tiene acceso» + «Ingresar con otra cuenta»
  end
```

### 16.2 Aviso de dominio de prueba en el panel de credenciales

El backend bloquea la emisión de credenciales reales hasta que el dominio propio esté activo y configurado (ADR 0027, `CONFIGURACION_INCOMPLETA`). El frontend complementa esa puerta con un aviso visible e informativo, porque una credencial de prueba no se puede presentar como real aunque la emisión ficticia funcione en el sandbox.

#### H-0.15 — aviso de credenciales de prueba fuera del dominio propio

Trazabilidad: sin CA directa. Pantalla o pieza: aviso transversal de entorno en `/panel/credenciales`.

- **Dado** el sitio corre en una dirección de prueba o sandbox (el host de la request no coincide con el dominio institucional configurado, o no hay dominio configurado)
- **Cuando** presidencia o secretaría abre `/panel/credenciales` usando el locator accesible `getByRole('note')`.
- **Y** la API simulada responde 200 en `/v1/auth/me` con una sesión de secretaría ficticia y 200 en el listado de credenciales con `{ datos: [], siguienteCursor: null }`.
- **Entonces** se lee «Este sitio está en una dirección de prueba. Las credenciales emitidas acá son de prueba y no tienen valor institucional: las credenciales reales se emiten cuando el Colegio tenga su dominio propio.» **Y dado** el host coincide exactamente con el dominio configurado, **cuando** se abre la misma pantalla, **entonces** el aviso no aparece.
- Test e2e: `e2e/etapa-0/aviso-dominio.spec.ts › «muestra el aviso de credenciales de prueba fuera del dominio»` más test unitario de la comparación de host.

#### Regla y mecanismo de detección

- **RN-0.20.** El aviso se decide en el servidor comparando el host de la request con la variable de entorno `DOMINIO_INSTITUCIONAL` (solo servidor, no secreta). Sin dominio configurado, vacío o distinto del host, el aviso se muestra; con coincidencia exacta (sin puerto, sin distinguir mayúsculas), se oculta. Ningún dominio —ni el de prueba ni el institucional— se escribe como texto literal en componentes ni en el código: toda comparación sale de la configuración. El aviso es informativo y no bloquea; la puerta real es el backend con `CONFIGURACION_INCOMPLETA`. Si el host no se puede determinar, el aviso se muestra (falla cerrada a favor de la advertencia).
- El aviso usa el patrón de advertencia ya existente (borde `--advertencia`, fondo `--advertencia-fondo`, ícono `aria-hidden` con texto completo, `role="note"`); es persistente en la pantalla, no un toast ni un diálogo.
- Lo integran `/panel/credenciales` y la confirmación de emisión de credencial de la etapa 1. **Pedido al integrador:** reflejar esta integración en la spec de etapa 1, cuya ficha de credenciales no conoce este aviso.
- El error `CONFIGURACION_INCOMPLETA` ya mapeado en la tabla de la sección 7 («La credencial no se puede emitir hasta completar la configuración.») es la respuesta visible cuando el backend bloquea la emisión real; convive con este aviso y no lo reemplaza.

### 16.3 Subida de archivos: estados de la interfaz

El backend recibe los archivos en `POST /v1/archivos` y los sirve autorizados; el destino definitivo en la nube es infraestructura pendiente (ver preguntas). El frontend ya usa los proxies internos `/api/archivos` y `/api/archivos/{archivoId}/contenido` para que el token no salga del servidor de Next. Esta actualización fija los estados visibles de la subida, que la etapa 1 usa para la documentación del legajo (`documentos/legajo`) y la etapa 3 para portadas.

#### H-0.16 — subir un archivo con estados visibles

Trazabilidad: sin CA directa. Pantalla o pieza: patrón de subida de archivo.

- **Dado** una persona con permiso de subida elige un archivo válido
- **Cuando** confirma la subida usando el locator accesible `getByRole('status')`.
- **Y** la API simulada responde primero demorada y después 201 con `{ id: '<uuid>', contexto: 'documentos/legajo', mimeType: 'image/jpeg', tamanoBytes: 123456 }` ficticio.
- **Entonces** durante el envío se lee «Subiendo…» y el resto del formulario queda intacto; al terminar se lee «Archivo subido» con el nombre visible, nunca un spinner solo ni un salto de pantalla.
- Test e2e: `e2e/etapa-0/subida-archivos.spec.ts › «muestra subiendo y éxito al subir un archivo»`.

#### H-0.17 — archivo demasiado grande o tipo inválido

Trazabilidad: sin CA directa. Pantalla o pieza: patrón de subida de archivo.

- **Dado** una persona elige un archivo que supera el límite del contexto
- **Cuando** intenta subirlo.
- **Y** la API simulada responde 413 con `{ type: 'about:blank', title: 'Cuerpo demasiado grande', status: 413, detail: '<error>', instance: '<instancia>', codigo: 'CUERPO_DEMASIADO_GRANDE', requestId: '<uuid>' }`.
- **Entonces** se lee «El archivo supera el tamaño máximo permitido. Elija uno más chico o con menos resolución.» junto al control, lo escrito en el formulario no se pierde y puede elegir otro archivo sin recargar. **Y dado** un tipo no permitido, **cuando** la API responde 400 `SOLICITUD_INVALIDA`, **entonces** se lee «Ese tipo de archivo no se puede subir acá.».
- Test e2e: `e2e/etapa-0/subida-archivos.spec.ts › «muestra error claro ante un archivo demasiado grande»`.

#### Reglas de la subida de archivos

- **RN-0.21.** La subida tiene cuatro estados visibles con texto: sin archivo (instrucción y formatos admitidos del contexto), «Subiendo…», «Archivo subido» y error junto al control. La validación previa de tipo y tamaño en el cliente es orientativa —mejora la experiencia, no es una barrera— y la decisiva es del backend; los límites exactos por contexto no se inventan en el frontend (PA-0.19). Lo ya escrito en el formulario nunca se pierde por un error de subida.
- **RN-0.22.** La lectura y la descarga usan los proxies internos del servidor de Next; el navegador nunca recibe el token ni URLs firmadas. Si el backend adopta URLs firmadas de corta duración, se consumen solo después de la autorización de la API y nunca se copian a logs, analítica ni mensajes visibles.
- Se suma a la tabla de códigos de error de la sección 7: `CUERPO_DEMASIADO_GRANDE` (413) → «El archivo supera el tamaño máximo permitido. Elija uno más chico o con menos resolución.». La UI mapea 413 a ese texto junto al control de archivo; en un contexto sin archivos sigue siendo un error genérico de envío.
- El aviso de almacenamiento definitivo no es un texto de interfaz: es una decisión de infraestructura registrada en las preguntas abiertas (PA-0.15 del backend). Ninguna pantalla promete permanencia del archivo más allá de lo que la API confirma.

### 16.4 Preguntas abiertas sumadas por esta actualización

Coherentes con la numeración del backend (no colisionan con las usadas hasta PA-0.16):

- **PA-0.17** Qué operación ejecuta la materialización del primer ingreso (endpoint o hook explícito del backend) y si el frontend debe invocarla después del callback de Google o el backend la dispara solo. Hasta que se documente en OpenAPI, el flujo del callback deja el punto de invocación previsto sin implementarla.
- **PA-0.18** Si el backend expone el estado del dominio o de la configuración de verificación (por ejemplo en `GET /v1/tenants/actual` o en las respuestas de credencial) para que el aviso de credenciales de prueba refleje la configuración real en vez de la comparación de host del frontend.
- **PA-0.19** Si el backend expone los límites de tamaño y los tipos admitidos por contexto de archivo, o si el frontend mantiene valores orientativos propios y el 413/400 del backend sigue siendo la única verdad.
- [PA-0.15 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/preguntas-abiertas.md): el almacén definitivo de imágenes y fotos **requiere un servicio pago, a definir por separado**; hasta resolverlo, los respaldos digitales no se usan con datos reales en producción.
- [PA-0.16 del backend](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/preguntas-abiertas.md): matriculados sin cuenta de Google. La interfaz no ofrece vías alternativas hasta que se resuelva.

### 16.5 Tareas sumadas por esta actualización

| Tarea  | Qué incluye                                                                                                                                                                                                                  | Terminado cuando                                                                                                                       |
| ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------- |
| T-0.27 | Rediseñar `/ingresar` con el botón «Continuar con Google» según RN-0.16, los textos exactos de la tabla y los estados de H-0.10 a H-0.13; retirar el formulario de contraseña del modelo de credenciales.                    | `e2e/etapa-0/ingreso-google.spec.ts` pasa en los cuatro casos y axe no reporta violaciones en la pantalla.                             |
| T-0.28 | Implementar `/ingresar/callback` con intercambio del código en el servidor, redirección segura por `volver` y manejo de error/cancelación; dejar el punto de invocación de la materialización marcado con `TODO` y PA-0.17.  | El callback nunca redirige a una URL externa arbitraria en los tests y muestra «Terminando el ingreso…» durante el intercambio.        |
| T-0.29 | Configurar `@supabase/ssr` para el ingreso federado con Google detrás de la abstracción de proveedor; cierre de sesión que también termina la sesión del proveedor.                                                          | «Ingresar con otra cuenta» muestra el selector de cuentas de Google en la prueba manual documentada y `npm run typecheck` pasa.        |
| T-0.30 | Limitar el selector dev a los entornos de prueba por configuración (`AUTH_PROVEEDOR`), con el separador «Solo para pruebas» y la verificación de que el build de producción no lo incluye.                                   | Test unitario de la condición de entorno y `e2e/etapa-0/ingreso-google.spec.ts › «no renderiza el selector dev en producción»` verdes. |
| T-0.31 | Crear el helper de comparación de host con `DOMINIO_INSTITUCIONAL` en la configuración del servidor y el componente de aviso de credenciales de prueba; integrarlo en `/panel/credenciales` y en la confirmación de emisión. | `e2e/etapa-0/aviso-dominio.spec.ts` pasa y `rg` no encuentra dominios literales en componentes fuera de la configuración de ejemplo.   |
| T-0.32 | Implementar el patrón de subida de archivo con los cuatro estados, validación orientativa de tipo y tamaño, mapeo de `CUERPO_DEMASIADO_GRANDE` y conservación del formulario.                                                | `e2e/etapa-0/subida-archivos.spec.ts` pasa los dos casos y Testing Library verifica los textos y roles.                                |
| T-0.33 | Simular en la API de pruebas los retos nuevos: retorno OAuth correcto y con error, `/v1/auth/me` con membresía pendiente, 403 uniforme posterior al ingreso y 413 en subida.                                                 | La API simulada cubre los escenarios sin tocar código de producto y los e2e los consumen.                                              |
