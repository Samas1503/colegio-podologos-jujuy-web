# Plan de la fase 1 del frontend

> **Replanificado el 2026-12-09 para el entregable de la reunión del domingo 13/12/2026 a las 22:00 (hora de Jujuy)**, con la demo de punta a punta el sábado 12/12 por la tarde o la noche y el congelamiento de funcionalidades el domingo 13/12 a las 18:00. Alcance: etapas 0, 1 (con la adenda de campos del legajo) y 3 (portal público). La etapa 2 (agenda de turnos) pasa al próximo entregable y no se implementa. Ver §9 (alcance, oleadas y camino crítico).

Fase 1 = etapa 0 (fundación UX y sistema de diseño) + etapa 1 (legajos y credencial), más la landing pública y el portal de legajos que pidió el responsable. Rama `feat/fase-1`. Este plan no contiene datos personales, importes ni nada de la etapa 6.

## 1. Fuentes

- Specs: [etapa 0](specs/etapa-0-fundacion-ux-y-sistema-de-diseno.md), [etapa 1](specs/etapa-1-legajos-y-credencial.md), [índice](specs/README.md).
- Contrato: `gestion-profesionales-api/docs/specs/etapa-0-fundacion-arquitectura.md` y `etapa-1-legajos-y-credencial.md` (sección 7), más `docs/openapi/v1.yaml`. Mandan esas rutas y DTOs.
- Next.js 16: `node_modules/next/dist/docs/` (cookies, autenticación con Cache Components, server actions, CSP).

## 2. Decisiones

| Tema                   | Decisión                                                                                                                                                                                                                                                                                                                                                                                               |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Lectura de datos       | Server Components con `apiServidor()` (`server-only`). El token nunca llega al navegador.                                                                                                                                                                                                                                                                                                              |
| URL de la API          | `API_BASE_URL` (solo servidor) si existe; si no, `NEXT_PUBLIC_API_BASE_URL`. Sin barra final.                                                                                                                                                                                                                                                                                                          |
| Sesión                 | Cookie `cp_sesion` httpOnly, `SameSite=Lax`, `Secure` en producción, `path=/`. Guarda solo el token que emite el backend. Los roles salen de `GET /v1/auth/me` (`Sesion`), una vez por request (`React.cache`).                                                                                                                                                                                        |
| Proveedor de ingreso   | Interfaz `ProveedorAuth` con driver `dev` (backend `AUTH_DRIVER=dev`) y driver `supabase` como punto de extensión sin implementar (`@supabase/ssr` no se instala en esta fase). Se elige con `AUTH_PROVEEDOR=dev\|supabase` (solo servidor, default `dev`; en producción `dev` no arranca).                                                                                                            |
| Contrato del login dev | Coordinado con el plan del backend (D7 y §5): `POST /v1/auth/dev/sesion` con `{ usuario: "<clave dev>" }` → `{ accessToken, expiraEn }`. Claves: `presidencia`, `secretaria`, `tesoreria`, `comision`, `profesional`, `profesional-sin-legajo`, `paciente`, `multi-tenant`, `secretaria-b`. La pantalla de ingreso, solo en desarrollo, es un selector de usuario de prueba; sin correo ni contraseña. |
| Guardias               | `src/proxy.ts` redirige a `/ingresar?volver=<ruta>` si falta la cookie (chequeo optimista). Los layouts de `(panel)` y `(profesional)` validan sesión y rol en el servidor dentro de `Suspense`; las páginas y las actions vuelven a validar con `requerirRoles()`. El backend decide con 401/403.                                                                                                     |
| Errores                | `ErrorApi` lee `application/problem+json` (`codigo`, `title`, `detail`, `requestId`) y el formato actual de NestJS (`statusCode`, `message`). `mensajeDeError()` traduce códigos a español.                                                                                                                                                                                                            |
| Listados               | `Pagina<T> = { datos, siguienteCursor }`. Filtros `q` y `estadoHabilitacion` en la URL; el cursor no va a la URL: «Cargar más» llama a una Server Action y agrega filas.                                                                                                                                                                                                                               |
| `datos` del legajo     | Render genérico: etiqueta humanizada desde la clave, orden alfabético estable, `null`/vacío como «Sin dato», claves que empiezan con `_` ocultas, objetos y arreglos anidados legibles.                                                                                                                                                                                                                |
| Verificación pública   | Marco del servidor y consulta directa desde el navegador a `GET /v1/verificacion/{token}` con `credentials: "omit"` (P-42). Muestra solo nombre, matrícula, habilitación y Colegio. `noindex`, `no-referrer`.                                                                                                                                                                                          |
| QR                     | SVG generado en el servidor con `qrcode` a partir de `urlVerificacion`. El token no se muestra como texto.                                                                                                                                                                                                                                                                                             |
| Credencial impresa     | 85 × 55 mm, matrícula destacada, fecha de emisión, sin DNI, sin vencimiento, sin «Activo».                                                                                                                                                                                                                                                                                                             |
| Tests                  | Vitest para lib y componentes. Playwright contra una API simulada (`e2e/api-simulada/`, servidor Node con datos ficticios) en el puerto 3999 y Next en el 3100, para no chocar con el desarrollo real (front 3000, back 3001). En desarrollo la app siempre lee el backend real.                                                                                                                       |
| Dependencias nuevas    | `qrcode` 1.5.4 (MIT), `@types/qrcode` 1.5.6 (MIT, dev), `@axe-core/playwright` 4.14.1 (MPL-2.0, dev). Todas publicadas hace más de 7 días. Sin zod ni react-hook-form: los formularios de esta fase validan con HTML y con la respuesta de la API.                                                                                                                                                     |
| Tenant local           | Tenant demo del seed del backend: `colegio-podologos-jujuy` (`X-Tenant-Slug` es solo selector). Backend en el 3001 con `CORS_ORIGINS=http://localhost:3000`: abrir el front en `localhost`, no en `127.0.0.1`.                                                                                                                                                                                         |
| `ProfesionalDetalle`   | Además de la spec: `userId` (uuid o null) y `credencial: { id, emitidaEn } \| null`, según el plan del backend.                                                                                                                                                                                                                                                                                        |

## 3. Fuera de esta fase

Etapas 2, 4, 5 y 6, importador de planillas (backend), cuentas y recuperación de contraseña con Supabase, edición del esquema de `datos`. Las rutas del esqueleto que no son de la fase siguen con `PaginaPendiente`.

## 4. Orden de trabajo

1. **Base secuencial (lead)**, commit y push antes de paralelizar.
2. **Oleada 1**: seis subagentes `swe-impl` (SWE-2.1) en segundo plano, uno por work item.
3. **Integración (lead)**: revisión del diff de cada item, `format:check`, lint, typecheck, test, build y e2e; un commit por work item; push.
4. **Oleada 2**: hasta cuatro work items más.
5. Revisión final, README, cerebro y PR en borrador.

Reglas para todos los subagentes: editar solo sus archivos; no commitear, no instalar dependencias, no tocar `.env*` ni `matriculados.csv`; solo datos ficticios (`Ana Ejemplo`, `MP-0000`, `00000000`, `persona@ejemplo.invalid`); sin montos ni etapa 6; texto en español; correr solo Vitest/lint/typecheck de sus archivos. Los e2e los corre el lead. Lo que necesiten fuera de sus archivos va como «pedido al integrador».

## 5. Base secuencial (B-0)

Propiedad del lead. Archivos:

- `package.json`, `package-lock.json`, `next.config.ts` (CSP y cabeceras), `vitest.config.ts`, `playwright.config.ts`, `.env.example`.
- `src/app/globals.css`: escalas verde y oro, `--oro-texto` (oro oscuro validado para texto), `--input` verde-500, `--border` decorativo, utilidades `cifra` y `max-w-prose`.
- `src/components/ui/*` (shadcn: input, label, skeleton, alert, table, separator, alert-dialog, breadcrumb, empty) con tamaños táctiles.
- `src/lib/auth/roles.ts`, `politica-rutas.ts` y su test (T-0.01: rol `profesional`).
- `src/lib/auth/cookie.ts`, `src/lib/auth/sesion.ts` (`obtenerSesion`, `requerirRoles`), `src/lib/auth/cerrar-sesion.ts` (action).
- `src/lib/api/tipos.ts` (DTOs), `rutas.ts`, `errores.ts`, `cliente.ts`, `servidor.ts`, `recursos.ts` y tests.
- `src/lib/legajos/estado-habilitacion.ts`, `src/lib/formato.ts`.
- `src/components/estados/*` (cargando, vacío, error con «Reintentar», sin permiso), `src/components/legajos/estado-habilitacion.tsx`, `src/components/navegacion/**`, `src/components/auth/boton-salir.tsx`, `src/components/auth/guardia-zona.tsx`.
- `src/app/(panel)/layout.tsx`, `src/app/(profesional)/layout.tsx`, `src/proxy.ts`, `src/config/navegacion.ts`, `src/config/entorno.ts`.
- Se borran `src/components/auth/aviso-guardia.tsx` y `src/lib/supabase/navegador.ts` (T-0.26).
- `e2e/api-simulada/**` (servidor y datos ficticios), `e2e/ayudantes.ts` (ingreso por rol, axe).

## 6. Work items

| ID   | Objetivo                                                                                      | Archivos que posee (exclusivo)                                                                                                                                                                                                                                                                                                                                          | Specs a leer                                                                  | Depende de | Aceptación y tests                                                                                                                                                                                         |
| ---- | --------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| W-1  | Landing pública `/` y marco público (encabezado y pie)                                        | `src/app/(publico)/page.tsx`, `src/app/(publico)/page.test.tsx`, `src/app/(publico)/layout.tsx`, `src/components/portada/**`, `src/components/marca/**`, `e2e/portada.spec.ts`                                                                                                                                                                                          | etapa 0 §6, `mapa-del-sitio.md`, `wireframes.md`, `sistema-de-diseno.md`      | B-0        | Un `h1`, landmarks, accesos a ingresar, verificar y padrón; `TODO(contenido)` donde falte el dato; sin datos oficiales inventados; Vitest y e2e verdes; axe sin violaciones serias.                        |
| W-2  | Ingreso local con selector de usuario de prueba y proveedor de autenticación (T-1.01, T-1.04) | `src/lib/auth/proveedor.ts`, `src/lib/auth/proveedor-dev.ts`, `src/lib/auth/proveedor-supabase.ts`, `src/lib/auth/ingresar.ts`, `src/lib/auth/*.test.ts` nuevos de esos archivos, `src/app/(publico)/ingresar/**`, `src/components/auth/formulario-ingreso.tsx`, `src/app/(panel)/panel/page.tsx`, `src/app/(profesional)/profesional/page.tsx`, `e2e/ingresar.spec.ts` | etapa 1 HU de ingreso, `integracion-api.md`                                   | B-0        | Ingresa con usuario ficticio y llega a su zona; `volver` solo acepta rutas internas; error de credenciales en español; cerrar sesión pide ingreso de nuevo; inicios por rol.                               |
| W-3  | Listado de legajos con búsqueda, filtro y cursor (T-1.05, T-0.23)                             | `src/app/(panel)/panel/legajos/page.tsx`, `src/app/(panel)/panel/legajos/loading.tsx`, `src/app/(panel)/panel/legajos/acciones.ts`, `src/components/legajos/lista/**`, `src/lib/legajos/filtros.ts`, `src/lib/legajos/filtros.test.ts`, `e2e/legajos-lista.spec.ts`                                                                                                     | etapa 1 §6 «Lista de legajos»                                                 | B-0        | `q` y `estadoHabilitacion` en la URL; «Cargar más» sin cursor en la URL; tarjetas en mobile y tabla desde md; cargando, vacío, error y sin permiso; contador `aria-live`.                                  |
| W-4  | Ficha del legajo con todos los datos y documentación (T-1.07, T-1.08)                         | `src/app/(panel)/panel/legajos/[profesionalId]/page.tsx`, `.../[profesionalId]/loading.tsx`, `.../[profesionalId]/not-found.tsx`, `.../[profesionalId]/acciones.ts`, `src/components/legajos/ficha/**`, `src/lib/legajos/datos.ts`, `src/lib/legajos/datos.test.ts`, `e2e/legajos-ficha.spec.ts`                                                                        | etapa 1 §6 «Ficha de legajo»                                                  | B-0        | Muestra todos los campos de `ProfesionalDetalle`, `datos` genérico, documentación por año y faltantes; enlace a la credencial; cambio de habilitación con confirmación solo para presidencia y secretaría. |
| W-5  | Credencial con QR, impresión, emisión y revocación (T-1.13, T-1.14, T-1.19, parte de T-1.15)  | `src/components/credencial/**`, `src/lib/credencial/**`, `src/app/(panel)/panel/legajos/[profesionalId]/credencial/**`, `src/app/(panel)/panel/credenciales/page.tsx`, `src/app/(profesional)/profesional/mi-credencial/**`, `e2e/credencial.spec.ts`                                                                                                                   | etapa 1 §6 «Credenciales del panel» y «Mi credencial», `sistema-de-diseno.md` | B-0        | 85 × 55 mm en impresión; sin DNI, vencimiento ni «Activo»; QR SVG del servidor; emitir con `Idempotency-Key`; revocar con `AlertDialog`; vacío 404 y 422 explicados.                                       |
| W-6  | Verificación pública y mi legajo (T-1.11, T-1.12, T-1.20, parte de T-1.15)                    | `src/app/(publico)/verificar/**` (borra `[matricula]`), `src/components/verificacion/**`, `src/lib/verificacion/**`, `src/app/(profesional)/profesional/mi-legajo/**`, `src/components/profesional/**`, `src/lib/matricula.ts` y su test (se borran), `e2e/verificar.spec.ts`, `e2e/mi-legajo.spec.ts`                                                                  | etapa 1 §6 «Verificar sin token», «Verificación pública del QR», «Mi legajo»  | B-0        | Cuatro campos exactos; 404 uniforme como «no válida»; 429 con mensaje; Reintentar; `noindex`; mi legajo con cuenta no vinculada (`PROFESIONAL_NO_VINCULADO`).                                              |
| W-7  | Documentación del panel (T-1.09)                                                              | `src/app/(panel)/panel/documentacion/**`, `src/components/documentacion/**`, `e2e/documentacion.spec.ts`                                                                                                                                                                                                                                                                | etapa 1 §6 «Documentación»                                                    | W-3        | Faltantes por año con filtro en URL; estados completos.                                                                                                                                                    |
| W-8  | Alta y edición mínima de legajo (T-1.06)                                                      | `src/app/(panel)/panel/legajos/nuevo/**`, `src/app/(panel)/panel/legajos/[profesionalId]/editar/**`, `src/components/legajos/formulario/**`, `e2e/legajos-alta.spec.ts`                                                                                                                                                                                                 | etapa 1 §6 «Alta de legajo»                                                   | W-4        | Matrícula duplicada traducida; conserva lo escrito ante error; solo presidencia y secretaría.                                                                                                              |
| W-9  | Accesibilidad y responsive transversal (T-0.17)                                               | `e2e/accesibilidad.spec.ts`, `e2e/responsive.spec.ts`                                                                                                                                                                                                                                                                                                                   | etapa 0 §10 y §11                                                             | W-1 a W-6  | axe sin violaciones serias en las rutas de la fase; sin scroll horizontal en 360, 768 y 1280 px.                                                                                                           |
| W-10 | README de ejecución conjunta front + back y docs                                              | `README.md`, `docs/integracion-api.md`                                                                                                                                                                                                                                                                                                                                  | este plan, README del backend                                                 | W-2        | Pasos para correr los dos repos, puertos 3000/3001, tenant `dev`, usuarios ficticios.                                                                                                                      |

Oleada 1: W-1 a W-6. Oleada 2: W-7, W-8, W-10 y W-11 (ver §7). Oleada 3: W-9 y W-12. Ningún archivo aparece en dos filas; los archivos de la base son del lead y los subagentes los usan sin editarlos.

## 7. Campos del legajo (adenda)

Adenda del responsable: modelar desde ya datos personales, matrícula y formación profesional como datos estructurados, con vista pública separada de la interna. **El padrón oficial va a cerrar los campos** (pregunta abierta P-46): todo lo que sigue es provisional y se concentra en pocos archivos para poder ajustarlo.

### 7.1 Contrato que consume el frontend (propuesto, a alinear con el backend)

El backend publica primero los DTOs público e interno en su OpenAPI; mientras tanto el frontend usa esta forma, toda en `src/lib/api/tipos.ts` y en la API simulada, con campos opcionales para no romper si el backend todavía no los devuelve.

| DTO                         | Campos                                                                                                                                                                                                                          | Quién lo ve                                                       |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `ProfesionalDetalle` (suma) | `nombre`, `apellido` (además de `nombreCompleto`, que se conserva), `fechaAltaMatricula`, `fotoUrl`, `especialidades[]`, `lugarAtencion`, `datosPersonales` (`dni`, `fechaNacimiento`, `telefono`, `email`, `domicilio`) o null | Panel: presidencia y secretaría (tesorería sin `datosPersonales`) |
| `Formacion`                 | `cursos[] { id, nombre, institucion, fecha, horas, documentoId }`, `titulos[] { id, titulo, institucion, anio, documentoId }`, `certificaciones[] { id, nombre, institucion, fecha, anio, detalle, documentoId }`               | Interno: `GET /v1/profesionales/{id}/formacion`                   |
| `LegajoPropio` (suma)       | `datosPersonales`, `formacion`, `fotoUrl`, `especialidades[]`, `fechaAltaMatricula`                                                                                                                                             | El propio profesional                                             |
| `PerfilPublico`             | `id`, `nombreCompleto`, `fotoUrl`, `matricula`, `estadoHabilitacion`, `especialidades[]`, `formacion` con `respaldoDocumental: boolean` en lugar de `documentoId`                                                               | Público: `GET /v1/publico/{tenantSlug}/profesionales/{id}`        |

Reglas del frontend:

- La vista pública **elige campo por campo** (`aPerfilPublico()` en `src/lib/legajos/perfil.ts`): aunque la API devolviera DNI, fecha de nacimiento o contacto, no se renderizan. Hay tests que lo prueban con una respuesta «contaminada».
- La verificación del QR no cambia: solo los cuatro campos de RN-1.7.
- Los datos personales se muestran solo en la ficha interna (presidencia y secretaría) y en «Mi legajo». El acceso lo audita el backend; el frontend no guarda ni registra esos valores (sin logs, sin `localStorage`, `no-store`).
- Insignias de confianza con texto preciso, sin prometer lo que el sistema no verifica: «Matrícula habilitada» / «Matrícula no habilitada» / «Habilitación en revisión» (según `estadoHabilitacion`), «Respaldo documental registrado» cuando el ítem tiene documento asociado (no «verificado»), «Matriculado desde <año>» si hay `fechaAltaMatricula`.
- Formación como línea de tiempo (escritorio) o tarjetas (mobile), con institución y año en cada ítem, ordenada por fecha descendente y agrupable por tipo (títulos, certificaciones y especializaciones, cursos).
- `lugarAtencion` queda solo interno hasta que el padrón lo cierre (no está en la tabla pública de la adenda).
- Datos ficticios evidentes en tests: DNI `00.000.001`, `persona@ejemplo.invalid`, `+540000000000`.

### 7.2 Work items nuevos

| ID   | Objetivo                                                                                                                                             | Archivos que posee (exclusivo)                                                                                                                                                                                                       | Specs a leer                                    | Depende de         | Aceptación y tests                                                                                                                                                            |
| ---- | ---------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------- | ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B-1  | Base de la adenda (lead): tipos provisionales, recursos `getFormacion` y `getPerfilPublico`, API simulada con formación y datos personales ficticios | `src/lib/api/tipos.ts`, `src/lib/api/rutas.ts`, `src/lib/api/recursos.ts`, `e2e/api-simulada/**`                                                                                                                                     | adenda, este §7.1                               | oleada 1 integrada | Tipos compilan; la API simulada responde los DTOs de §7.1 y no devuelve `datosPersonales` a tesorería.                                                                        |
| W-11 | Formación e insignias + perfil público `/profesionales/[profesionalId]`                                                                              | `src/components/formacion/**`, `src/lib/legajos/perfil.ts`, `src/lib/legajos/perfil.test.ts`, `src/app/(publico)/profesionales/**`, `e2e/perfil-publico.spec.ts`                                                                     | adenda, etapa 3 (portal público) solo como guía | B-1                | Línea de tiempo y tarjetas accesibles; insignias con texto; el perfil público nunca muestra DNI, nacimiento ni contacto aunque la API los mande; `noindex` hasta cerrar P-37. |
| W-12 | Datos personales y formación en la ficha interna y en «Mi legajo»                                                                                    | `src/app/(panel)/panel/legajos/[profesionalId]/page.tsx`, `src/components/legajos/ficha/**`, `src/app/(profesional)/profesional/mi-legajo/**`, `src/components/profesional/**`, `e2e/legajos-ficha.spec.ts`, `e2e/mi-legajo.spec.ts` | adenda, etapa 1 §6                              | W-11 (componentes) | Datos personales solo para presidencia, secretaría y el propio profesional; tesorería no los ve; formación con los componentes de W-11.                                       |

Los archivos de W-12 eran de W-4 y W-6 (oleada 1, ya terminados): pasan a W-12 después de integrarlos. La edición de datos personales y de formación queda para cuando el padrón cierre los campos.

### 7.3 Oleadas actualizadas

- Oleada 2: B-1 (lead), después W-7, W-8, W-10 y W-11 en paralelo.
- Oleada 3: W-12 y W-9 (accesibilidad y responsive sobre todas las rutas, incluidas las nuevas).

## 8. Riesgos

- El backend de la fase 1 se escribe en paralelo: si cambia un DTO o la ruta del login dev, se ajustan `tipos.ts` o `proveedor-dev.ts` en la integración.
- La spec del frontend (T-1.01) pide correo y contraseña; en esta fase el ingreso es el selector de usuario de prueba del driver dev. El formulario con correo y contraseña llega con Supabase Auth.
- CORS del backend permite solo `http://localhost:3000`: la verificación desde el navegador falla si se abre `127.0.0.1:3000`. Los e2e usan la API simulada, que permite su propio origen.
- `cacheComponents`: toda lectura de cookies, `params` o `searchParams` va dentro de `Suspense`, o el build falla.
- La redirección de una guardia dentro de un layout ya en streaming: el proxy hace la redirección principal y el layout es la segunda barrera.
- Los campos del legajo de §7 son provisionales hasta el padrón oficial (P-46); el backend todavía no publicó los DTOs público e interno. Si sus nombres difieren de §7.1, se ajustan `tipos.ts`, la API simulada y `perfil.ts`.

## 9. Entregable del 13/12: etapas 0, 1 y 3

### 9.1 Alcance

| Etapa | Pantallas del frontend                                                                                                                                               | Estado                                                                                     |
| ----- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| 0     | Base, tokens, componentes, estados, sesión, guardias por rol, API simulada                                                                                           | Implementar                                                                                |
| 1     | `/ingresar`, `/panel`, `/panel/legajos` y ficha, credencial, `/panel/documentacion`, `/verificar`, `/profesional/*`, campos del legajo (§7)                          | Implementar                                                                                |
| 3     | `/` con próximas capacitaciones, `/padron`, `/autoridades`, `/legislacion`, `/cursos`, `/cursos/[id]`, `/eventos`, `/eventos/[id]`, `/panel/cursos`, `/panel/portal` | Implementar                                                                                |
| 2     | `/reservar`, agendas                                                                                                                                                 | **No**: queda la página «próximamente» y el enlace de la portada se mantiene con ese aviso |

Contrato de la etapa 3 (spec del backend §7): `GET /v1/publico/{tenantSlug}/padron` → `Pagina<PadronItem { nombreCompleto, matricula }>` sin `id`, `q` (prefijo, mínimo 2) o `matricula` exacta; `GET /v1/publico/{tenantSlug}/contenidos` con `tipo`, `abiertoOtrasProvincias`, `vigentes` → `Pagina<ContenidoPublico { id, tipo, titulo, cuerpo, inicio, fin, abiertoOtrasProvincias }>`; `GET .../contenidos/{contenidoId}` con 404 uniforme; `GET/POST /v1/contenidos` y `GET/PATCH/DELETE /v1/contenidos/{contenidoId}` (`Contenido` = público + `publicado`, `creadoEn`, `actualizadoEn`) solo para presidencia y secretaría; publicar o despublicar es `PATCH { publicado }`.

Decisiones de la etapa 3:

- Padrón y contenidos públicos se piden **desde el servidor de Next** sin cookies, con `use cache`, `cacheLife` (60 s padrón, 300 s contenidos) y `cacheTag` (`padron`, `contenidos:<tipo>`, `contenido:<id>`). Las actions del panel invalidan con `revalidateTag`/`updateTag` al publicar, despublicar, borrar o cambiar una habilitación.
- Markdown con `react-markdown` 10.1.0 (MIT, publicado en marzo de 2025) con `skipHtml`, sin plugins de HTML crudo, enlaces externos con `rel="noopener noreferrer"` y sin `javascript:`. El mismo componente sirve para el portal y la vista previa del editor.
- `/padron` con `noindex` hasta P-33; sin contacto ni acciones sobre personas.
- SEO básico: `metadataBase`, Open Graph por página y JSON-LD `Event` en eventos con fecha.

### 9.2 Base B-1 (lead, antes de la oleada 2)

Tipos, rutas y recursos de la etapa 3 y de la adenda (§7.1) en `src/lib/api/`; cliente público de servidor cacheado `src/lib/api/publico-servidor.ts`; `src/components/contenido/markdown.tsx`; navegación del panel con «Cursos y eventos» y «Portal»; API simulada con padrón, contenidos (publicados y borradores) y formación; dependencia `react-markdown`. Commit y push antes de lanzar la oleada.

### 9.3 Work items nuevos de la etapa 3

| ID   | Objetivo                                                                                             | Archivos que posee (exclusivo)                                                                                                                                                      | Depende de | Aceptación y tests                                                                                                                                    |
| ---- | ---------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------- |
| W-13 | Padrón público `/padron` (H-3.1, H-3.2, H-3.10)                                                      | `src/app/(publico)/padron/**`, `src/components/padron/**`, `src/lib/padron/**`, `e2e/padron.spec.ts`                                                                                | B-1        | Búsqueda en servidor por `q` o `matricula` en la URL, contador `aria-live`, sin `id` ni contacto, `noindex`, vacío y error.                           |
| W-14 | Portal institucional: `/autoridades`, `/legislacion` y próximas capacitaciones en `/` (H-3.3, H-3.4) | `src/app/(publico)/autoridades/**`, `src/app/(publico)/legislacion/**`, `src/app/(publico)/page.tsx`, `src/components/portada/**`, `src/components/portal/**`, `e2e/portal.spec.ts` | B-1, W-1   | Contenido desde la API, Markdown seguro, fuente enlazada si viene en el cuerpo, vacío explicado; la portada sigue estática salvo el bloque cacheado.  |
| W-15 | Cursos y eventos públicos con detalle (H-3.9)                                                        | `src/app/(publico)/cursos/**`, `src/app/(publico)/eventos/**`, `src/components/capacitaciones/**`, `e2e/capacitaciones.spec.ts`                                                     | B-1        | Filtros `abiertoOtrasProvincias` y `vigentes` en la URL, detalle con 404 uniforme, Open Graph y JSON-LD `Event`.                                      |
| W-16 | Panel de contenidos: `/panel/cursos` y `/panel/portal` (H-3.5 a H-3.8, H-3.11)                       | `src/app/(panel)/panel/cursos/**`, `src/app/(panel)/panel/portal/**`, `src/components/panel-contenidos/**`, `src/lib/contenidos/**`, `e2e/panel-contenidos.spec.ts`                 | B-1        | Solo presidencia y secretaría; borrador, vista previa, publicar, despublicar con confirmación, baja con `AlertDialog`, invalidación de caché pública. |

W-14 recibe `src/app/(publico)/page.tsx` y `src/components/portada/**` de W-1 después de integrar la oleada 1. W-9 suma una matriz de rutas por rol (`docs/matriz-rutas-roles.md` y `e2e/permisos.spec.ts`): cada ruta privada con cada rol, permitido, sin permiso o redirección al ingreso.

### 9.4 Oleadas (tope 6 subagentes, uno reservado para las specs de historia clínica)

| Oleada | Subagentes `swe-impl`                                    | Lead                                                                       |
| ------ | -------------------------------------------------------- | -------------------------------------------------------------------------- |
| 1      | W-1 a W-6 (W-3 y W-5 terminando)                         | Integrar, lint, tipos, tests, build y e2e; un commit por item              |
| 2      | W-11, W-13, W-14, W-15, W-16 (5) + 1 de specs de etapa 4 | B-1 antes de lanzar; integrar la oleada 1 en paralelo                      |
| 3      | W-12, W-7, W-8, W-9, W-10 (5) + specs de etapa 4         | B-2 si el padrón oficial cambia campos; integración contra el backend real |

### 9.5 Camino crítico

**Fechas (orden de prioridades del 2026-12-09):** reunión el **domingo 13/12/2026 a las 22:00** (hora de Jujuy); demo de punta a punta funcionando el **sábado 12/12 por la tarde o la noche**; **congelamiento de funcionalidades el domingo 13/12 a las 18:00** (después, solo arreglos). El día extra es colchón, no alcance.

**Prioridad:** (1) base: usuarios, roles y permisos con la matriz aplicada, auditoría global, borrado lógico (en el backend, con su reflejo en el frontend, §10); (2) etapa 1; (3) etapa 3. Las specs de historia clínica salen de esta sesión: las toma la sesión `devin-specs` en los worktrees de `docs/specs-etapas`.

1. **Miércoles 9/12**: integrar la oleada 1 (hecho) y B-1 (hecho); B-2 (permisos en la sesión); lanzar la oleada 2.
2. **Jueves 10/12**: integrar la oleada 2; con el padrón oficial, ajustar §7 (B-3); lanzar la oleada 3.
3. **Viernes 11/12**: integrar la oleada 3; primera prueba de punta a punta contra el backend real; corregir diferencias de contrato.
4. **Sábado 12/12**: demo completa de punta a punta con front y back en local; todos los checks en verde; PR en borrador.
5. **Domingo 13/12**: arreglos hasta las 18:00 (congelamiento); reunión a las 22:00.

Commit y push al menos una vez por hora de trabajo.

Dependencias que pueden bloquear: que el backend implemente a tiempo padrón, contenidos y los DTOs público e interno de la adenda (mientras tanto el frontend avanza contra la API simulada); el padrón oficial para cerrar los campos del legajo; P-33 (padrón indexable) y PA-3.2 (fuente de cada norma) quedan con la opción conservadora.

## 10. Base de seguridad: usuarios, roles y permisos, auditoría y borrado lógico

Órdenes del 2026-12-09 (`ORDEN-USUARIOS-Y-ROLES`, `ORDEN-AUDITORIA`, `ORDEN-BORRADO-LOGICO`, `ORDEN-ROLES`). La mayor parte vive en el backend; acá va lo que le toca al frontend, con la prioridad más alta del entregable.

### 10.1 Roles finales

`presidencia`, `secretaria`, `tesoreria`, `administrador_institucion`, `profesional`, `paciente`, `administrador_plataforma` y público sin sesión. **El rol `comision` se eliminó** (decisión del responsable del 2026-12-09); «comisión por uso» de la etapa 6 es otra cosa y no cambia. Zona del panel: presidencia, secretaría, tesorería y administrador de la institución; zona del profesional: profesional. `paciente` y `administrador_plataforma` no tienen zona en estas etapas (sin permiso).

### 10.2 Permisos en la sesión (B-2, lead)

- `Sesion` suma `permisos: string[]` con códigos `recurso.accion` que devuelve `GET /v1/auth/me` (propuesto, a alinear con el catálogo `rol_permiso` del backend). Mientras el backend no los mande, `src/lib/auth/permisos.ts` deriva los permisos de los roles con la misma matriz de la spec (fallback explícito y testeado). «A definir» = denegar.
- `tienePermiso(sesion, permiso)` y `requerirPermiso(permiso, volver?)` reemplazan a `requerirRoles` en páginas y actions nuevas; los menús de zona se filtran por permiso (la guardia de zona pasa la sesión a la navegación).
- Códigos usados por el frontend en esta entrega: `profesionales.leer`, `profesionales.crear`, `profesionales.editar`, `profesionales.leer_datos_personales`, `documentos.leer`, `documentos.editar`, `credenciales.leer`, `credenciales.emitir`, `credenciales.revocar`, `contenidos.gestionar`, `contenidos.restaurar`, `usuarios.validar`, `roles.asignar`, `personal.designar`, `auditoria.leer`.

### 10.3 Auditoría (frontend)

- Hecho en B-1: cada llamada lleva `X-Request-Id` (UUID v4); el id que devuelve el backend (o el enviado) se muestra en los errores como «Código de consulta para soporte». Las llamadas del servidor de Next reenvían `X-Forwarded-For` y `User-Agent` del usuario para que la auditoría registre la IP real (el backend las acepta solo desde proxies confiables). El ingreso dev también las reenvía (login y login fallido).
- **Pendiente de backend:** CORS debe permitir y exponer `X-Request-Id` para la verificación pública desde el navegador.
- Pantalla de consulta de auditoría (`/panel/auditoria`, filtros por usuario, acción, fecha e IP, solo con `auditoria.leer`): **planificada para el próximo entregable** (W-19), salvo que sobre tiempo el sábado 12/12.

### 10.4 Borrado lógico (frontend)

- «Eliminar» siempre llama al `DELETE` lógico del backend y la confirmación (`AlertDialog`) dice que **se puede restaurar**: «El contenido deja de verse en el sitio. Presidencia o secretaría pueden restaurarlo.». Nunca se ofrece borrar legajos (RN-1.3).
- Ver y restaurar eliminados: filtro «Ver eliminados» y acción «Restaurar» en el panel de contenidos para quien tenga `contenidos.restaurar` (W-16). En otras tablas, próximo entregable.

### 10.5 Work items nuevos

| ID   | Objetivo                                                                                                                               | Archivos que posee (exclusivo)                                                                                                                                                  | Depende de | Aceptación y tests                                                                                                                                                                    |
| ---- | -------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| B-2  | Permisos en la sesión, fallback por rol, menú por permiso (lead)                                                                       | `src/lib/auth/permisos.ts` y su test, `src/lib/auth/sesion.ts`, `src/lib/api/tipos.ts`, `src/components/navegacion/**`, `src/components/auth/guardia-zona.tsx`, layouts de zona | B-1        | Sin `permisos` en `/me` se derivan de los roles; con `permisos`, mandan los de la API; menú sin secciones no permitidas.                                                              |
| W-17 | Administración de usuarios: registros pendientes de validar, asignación y retiro de roles, designación de personal (`/panel/usuarios`) | `src/app/(panel)/panel/usuarios/**`, `src/components/usuarios/**`, `e2e/usuarios.spec.ts`; tipos y recursos los agrega B-2                                                      | B-2        | Solo `usuarios.validar` / `roles.asignar` / `personal.designar`; no permite asignarse roles a sí mismo ni dar un rol que quien asigna no puede dar (no escalamiento); confirmaciones. |
| W-9  | (amplía) Matriz de rutas × roles finales en `docs/matriz-rutas-roles.md` y `e2e/permisos.spec.ts` dirigido por esa tabla               | los de §6 más `docs/matriz-rutas-roles.md`, `e2e/permisos.spec.ts`                                                                                                              | oleada 2   | Cada ruta privada con cada rol: permitido, sin permiso o redirección al ingreso; sin sesión siempre al ingreso.                                                                       |
| W-19 | Consulta de auditoría (`/panel/auditoria`)                                                                                             | `src/app/(panel)/panel/auditoria/**`, `src/components/auditoria/**`                                                                                                             | backend    | Próximo entregable.                                                                                                                                                                   |

### 10.6 Oleadas (reemplaza §9.4)

- **Oleada 2 (ahora):** W-17 (base), W-11 (adenda legajo, etapa 1), W-13 (padrón), W-16 (panel de contenidos con borrado lógico), W-15 (cursos y eventos). El subagente de specs de historia clínica que ya estaba corriendo termina en su worktree y no se integra desde esta sesión.
- **Oleada 3:** W-12, W-14, W-7, W-9, W-10 y W-8 (rodante, máximo 6).
