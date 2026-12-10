# Colegio de Podólogos de Jujuy

Sitio web del **Colegio de Podólogos de la Provincia de Jujuy** (Argentina, Ley 5784/13).

Desde acá se consultan los profesionales habilitados, se verifica una credencial con el QR y, por etapas, se administran legajos, cursos, turnos, historias clínicas y las finanzas del Colegio. Está pensado para el teléfono: quienes lo usan suelen ser adultos mayores y el personal durante la atención.

Este repositorio es solo el frontend de este Colegio. El servidor es genérico y lo comparte cualquier institución: [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api). Quien implementa las funciones es Samuel Paredes.

**Estado:** entregable de la fase 1 en curso en la rama `feat/fase-1`: etapa 0 (base y diseño), etapa 1 (legajos y credencial con QR, con la adenda de campos del legajo) y etapa 3 (portal público, cursos y eventos). La etapa 2 (agenda de turnos) pasa al próximo entregable. No cargar datos reales: todo el contenido de desarrollo es ficticio.

## Las etapas

El orden es el de la propuesta del 5 de diciembre de 2026. Cada etapa tiene objetivo, alcance, historias, criterios de aceptación y pantallas.

| Etapa                                         | Resultado                                                                                                                                                                                                                                                                      | Spec                                                                             |
| --------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------- |
| 1. Legajos digitales y credencial con QR      | Dejar el papel y verificar la matrícula.                                                                                                                                                                                                                                       | [docs/etapas/01-legajos-y-credencial.md](docs/etapas/01-legajos-y-credencial.md) |
| 2. Agenda de turnos                           | Una agenda, sin superposiciones, en lugar de Geblix.                                                                                                                                                                                                                           | [docs/etapas/02-agenda-de-turnos.md](docs/etapas/02-agenda-de-turnos.md)         |
| 3. Portal público, cursos y eventos           | Habilitados, autoridades, legislación y capacitaciones, también para otras provincias.                                                                                                                                                                                         | [docs/etapas/03-portal-publico.md](docs/etapas/03-portal-publico.md)             |
| 4. Historia clínica digital                   | Registro con ficha gráfica del pie.                                                                                                                                                                                                                                            | [docs/etapas/04-historia-clinica.md](docs/etapas/04-historia-clinica.md)         |
| 5. Gestión económica                          | Fondos, ingresos, gastos y estado de cuotas.                                                                                                                                                                                                                                   | [docs/etapas/05-gestion-economica.md](docs/etapas/05-gestion-economica.md)       |
| 6. Comisión por uso del sistema (planificada) | Suscripción de plataforma por asociado activo, con contratos semestrales o anuales y facturas mensuales por institución; reporte entre instituciones solo para el administrador de la plataforma; ~1 año después de la puesta en marcha. No se implementa hasta su aprobación. | [docs/etapas/06-comision-por-uso.md](docs/etapas/06-comision-por-uso.md)         |

El recorrido de la reserva, adaptado del video de referencia, está en [docs/ux-reserva-de-turnos.md](docs/ux-reserva-de-turnos.md).

## Stack

- Next.js 16 (App Router) y React 19, TypeScript.
- Tailwind CSS 4 y shadcn/ui (Radix).
- Vitest 3 y Testing Library. Playwright contra una API simulada, fuera de CI.
- ESLint y Prettier.
- Despliegue previsto en Vercel. No hace falta configuración extra: el framework se detecta solo.
- Node.js 22.

## Correr frontend y backend juntos en local

Es el camino para la demo de punta a punta. Todo lo que se ve son datos ficticios del seed: ninguna persona real.

### Requisitos

- Node.js 22 (ver `.nvmrc`) y npm 10 o superior.
- Los dos repositorios clonados, idealmente uno al lado del otro:

```bash
git clone https://github.com/Samas1503/gestion-profesionales-api.git
git clone https://github.com/Samas1503/colegio-podologos-jujuy-web.git
```

### 1. Backend (puerto 3001)

En `gestion-profesionales-api`:

```bash
npm ci
cp .env.example .env
```

Completar en `.env` solo los valores locales que el README del backend indica. Las claves vacías no se copian de ningún lado: **generá un valor aleatorio de al menos 32 caracteres**, por ejemplo:

```bash
openssl rand -base64 48
```

y usá uno distinto para `DEV_AUTH_SECRET` y `CURSOR_SECRET`. No hace falta base externa: en desarrollo la API usa PGlite (un Postgres embebido, datos en `.data/pglite`). Después:

```bash
npm run db:migrate   # aplica las migraciones
npm run db:seed      # carga el tenant demo y los datos ficticios
npm run start:dev    # la API queda en http://localhost:3001
```

Con `API_DOCS_ENABLED=true` (valor del ejemplo), el contrato se navega en `http://localhost:3001/docs` (Swagger) y `http://localhost:3001/reference` (Scalar). El seed crea el tenant demo `colegio-podologos-jujuy` y un segundo tenant `colegio-demo-b` para probar el aislamiento.

### 2. Frontend (puerto 3000)

En `colegio-podologos-jujuy-web`:

```bash
npm ci
cp .env.example .env.local
```

Valores de desarrollo en `.env.local` (ninguno es secreto):

```bash
NEXT_PUBLIC_API_BASE_URL=http://localhost:3001
NEXT_PUBLIC_TENANT_SLUG=colegio-podologos-jujuy
AUTH_PROVEEDOR=dev
```

y arrancar:

```bash
npm run dev
```

### 3. Abrir y entrar

Abrir **http://localhost:3000** — no `http://127.0.0.1:3000`: el backend tiene CORS solo para el origen `http://localhost:3000` y la verificación del QR sale directo del navegador.

En desarrollo, `/ingresar` muestra un **selector de usuario de prueba** (sin correo ni contraseña). Cada clave entra con una membresía ficticia del seed:

| Clave dev                   | Qué ve                                                                                  |
| --------------------------- | --------------------------------------------------------------------------------------- |
| `presidencia`               | Panel completo: legajos, documentación, credenciales y contenidos, con gestión.         |
| `secretaria`                | Igual que presidencia en las etapas 1 y 3: gestiona legajos, credenciales y contenidos. |
| `tesoreria`                 | Panel con lectura de legajos; no puede crear ni editar.                                 |
| `administrador-institucion` | Validación de registros de usuarios y asignación de roles de la institución.            |
| `profesional`               | Su zona: mi legajo y mi credencial.                                                     |
| `profesional-sin-legajo`    | Rol profesional sin legajo vinculado: ve el aviso de cuenta no vinculada.               |
| `paciente`                  | Sin zona privada: el paciente no inicia sesión; sirve para probar accesos denegados.    |
| `multi-tenant`              | Secretaría en los dos tenants demo: el selector de tenant cambia qué legajos ve.        |
| `secretaria-b`              | Secretaría solo del segundo tenant (`colegio-demo-b`): no ve nada del Colegio de Jujuy. |

No existe el rol `comision`: los roles finales son presidencia, secretaria, tesoreria, administrador de la institución, profesional, paciente, administrador de la plataforma y público.

### 4. Recorrido de la demo

1. Portada `/`: accesos al padrón, la verificación y el ingreso.
2. `/padron`: padrón público de habilitados, con búsqueda.
3. Ingresar como `profesional` → **mi credencial**: el QR apunta a la verificación pública.
4. Verificar el QR desde `/verificar/[token]` (o escanearlo): muestra solo nombre, matrícula, habilitación y Colegio. No hace falta sesión.
5. Cerrar sesión e ingresar como `secretaria` → `/panel/legajos`: búsqueda, filtro por habilitación y «Cargar más».
6. Abrir la ficha de un legajo: datos, documentación presentada y faltante, formación y credencial. Desde la credencial se imprime en formato tarjeta (85 × 55 mm).
7. `/panel/contenidos`: crear y **publicar un curso**.
8. Salir al sitio público y abrir `/cursos`: el curso publicado ya aparece, sin iniciar sesión.

### Puertos

| Puerto | Qué corre                                                    |
| ------ | ------------------------------------------------------------ |
| 3000   | Frontend en desarrollo (`npm run dev`).                      |
| 3001   | Backend real (`npm run start:dev` en la API).                |
| 3100   | Next que levanta Playwright solo para los e2e.               |
| 3999   | API simulada de los e2e (datos ficticios, sin backend real). |

Los e2e no tocan los puertos 3000/3001: se pueden correr con el desarrollo andando.

### Comprobaciones

```bash
npm run lint        # ESLint
npm run typecheck   # next typegen + tsc --noEmit
npm run test        # Vitest, una pasada
npm run build       # build de producción
npm run e2e         # Playwright; antes: npx playwright install
```

Los e2e levantan solos la API simulada (`e2e/api-simulada/`, solo datos ficticios) en el 3999 y un Next propio en el 3100: no necesitan el backend real ni `.env.local`. CI corre formato, lint, tipos, tests y build en cada push a `main` y en cada pull request; los e2e quedan fuera de CI.

## Scripts

| Script                 | Qué hace                                                     |
| ---------------------- | ------------------------------------------------------------ |
| `npm run dev`          | Servidor de desarrollo.                                      |
| `npm run lint`         | ESLint.                                                      |
| `npm run typecheck`    | Genera los tipos de rutas y corre `tsc --noEmit`.            |
| `npm run test`         | Vitest, una pasada.                                          |
| `npm run test:watch`   | Vitest en modo observación.                                  |
| `npm run build`        | Build de producción.                                         |
| `npm run start`        | Sirve el build.                                              |
| `npm run format`       | Prettier escribe los archivos.                               |
| `npm run format:check` | Prettier solo verifica.                                      |
| `npm run e2e`          | Playwright. Antes: `npx playwright install`. No corre en CI. |

## Variables de entorno

Están en [`.env.example`](.env.example). Ninguna es secreta: son valores públicos del navegador o de desarrollo local.

| Variable                        | Uso                                                                              |
| ------------------------------- | -------------------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`           | Dirección de este sitio.                                                         |
| `NEXT_PUBLIC_API_BASE_URL`      | Base de la API, sin barra final. Las rutas cuelgan de `/v1`.                     |
| `API_BASE_URL`                  | Opcional, solo servidor: base de la API para las llamadas que hace Next.         |
| `NEXT_PUBLIC_TENANT_SLUG`       | Tenant de este Colegio. Valor de desarrollo: `colegio-podologos-jujuy`.          |
| `AUTH_PROVEEDOR`                | `dev` usa el ingreso de desarrollo del backend; `supabase` queda como extensión. |
| `NEXT_PUBLIC_SUPABASE_URL`      | Proyecto Supabase, para Supabase Auth (ingreso, a futuro).                       |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima de Supabase Auth. Nunca la service role.                           |

Supabase queda solo para Auth con `@supabase/ssr`; no se usa para tiempo real y no se instala en esta fase.

## Carpetas y rutas

```text
src/app/(publico)/          sitio abierto: /, /padron, /verificar/[token], /cursos,
                            /eventos, /autoridades, /legislacion, /ingresar, /reservar
src/app/(panel)/panel/      Colegio: legajos (lista, ficha, alta, edición, credencial),
                            documentacion, credenciales, contenidos
src/app/(profesional)/profesional/   rol profesional: mi-legajo, mi-credencial
src/components/             marca, navegación, auth, estados, legajos, credencial,
                            verificacion, contenido, portada, ui de shadcn
src/config/                 nombre del sitio, entorno, enlaces
src/lib/api/                cliente /v1, rutas, tipos, acceso desde servidor y público
src/lib/auth/               sesión, roles, permisos, proveedores de ingreso, cookie
src/lib/legajos/            estado de habilitación, datos del legajo, filtros
src/proxy.ts                marca las zonas privadas; no autentica
e2e/                        specs de Playwright y API simulada con datos ficticios
docs/                       specs, diseño, cerebro
.devin/config.json          configuración de Devin; no importa la skill legacy de Cursor
.devin/skills/cerebro/      habilidad para retomar el contexto
```

Los grupos entre paréntesis no salen en la URL. El mapa con roles está en [docs/mapa-del-sitio.md](docs/mapa-del-sitio.md). Las rutas de las etapas que no entran en este entregable siguen con página pendiente.

## Relación con gestion-profesionales-api

Ese repositorio es el backend multi-tenant (NestJS, Postgres, en desarrollo PGlite). Este sitio es un cliente más, el del Colegio de Jujuy. No duplica la base ni las reglas de habilitación: las pide a `/v1`.

El contrato está en [docs/integracion-api.md](docs/integracion-api.md) y el detalle de operaciones en `docs/openapi/v1.yaml` del backend. El contexto vivo del backend es [su cerebro](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/CEREBRO.md).

## Documentación

| Documento                                                                        | Para qué                                                      |
| -------------------------------------------------------------------------------- | ------------------------------------------------------------- |
| [docs/CEREBRO.md](docs/CEREBRO.md)                                               | Contexto vivo, estado, decisiones y bitácora de sesiones.     |
| [docs/AGENT.md](docs/AGENT.md)                                                   | Guía para quien escribe código, persona o agente.             |
| [docs/GLOSARY.md](docs/GLOSARY.md)                                               | Matrícula, legajo, padrón, ficha gráfica, route group, token. |
| [docs/README.md](docs/README.md)                                                 | Índice de `docs/`.                                            |
| [docs/vision.md](docs/vision.md)                                                 | Para qué existe el sistema.                                   |
| [docs/mapa-del-sitio.md](docs/mapa-del-sitio.md)                                 | Mapa y navegación por rol.                                    |
| [docs/etapas/01-legajos-y-credencial.md](docs/etapas/01-legajos-y-credencial.md) | Etapa 1.                                                      |
| [docs/etapas/02-agenda-de-turnos.md](docs/etapas/02-agenda-de-turnos.md)         | Etapa 2.                                                      |
| [docs/etapas/03-portal-publico.md](docs/etapas/03-portal-publico.md)             | Etapa 3.                                                      |
| [docs/etapas/04-historia-clinica.md](docs/etapas/04-historia-clinica.md)         | Etapa 4.                                                      |
| [docs/ux-reserva-de-turnos.md](docs/ux-reserva-de-turnos.md)                     | UX de la reserva.                                             |
| [docs/wireframes.md](docs/wireframes.md)                                         | Wireframes de baja fidelidad.                                 |
| [docs/sistema-de-diseno.md](docs/sistema-de-diseno.md)                           | Tokens, tipografía, componentes, accesibilidad.               |
| [docs/integracion-api.md](docs/integracion-api.md)                               | Endpoints, sesión, caché y coordinación con el backend.       |
| [docs/plan-fase-1.md](docs/plan-fase-1.md)                                       | Plan del entregable actual.                                   |
| [docs/roadmap.md](docs/roadmap.md)                                               | Orden de entrega.                                             |
| [docs/preguntas-abiertas.md](docs/preguntas-abiertas.md)                         | Lo que todavía no está decidido.                              |
| [docs/backlog.md](docs/backlog.md)                                               | Backlog por etapa.                                            |
| [docs/adr/README.md](docs/adr/README.md)                                         | Decisiones de arquitectura.                                   |
| [CONTRIBUTING.md](CONTRIBUTING.md)                                               | Ramas y commits.                                              |
| [AGENTS.md](AGENTS.md)                                                           | Entrada para agentes.                                         |

Los ADR concretos: [0001](docs/adr/0001-app-router-y-grupos.md), [0002](docs/adr/0002-paleta-y-tipografia.md), [0003](docs/adr/0003-cliente-api-borrador.md), [0004](docs/adr/0004-guardias-sin-autenticar.md).

## Cómo colaborar

Las ramas salen de `main` con la forma `feat/descripcion-corta`. Los commits siguen Conventional Commits. El detalle, y la lista de lo que no se commitea (secretos, precios, datos personales), está en [CONTRIBUTING.md](CONTRIBUTING.md).

Hay plantillas de issue (error, historia, pregunta) y de pull request en `.github/`.

Un agente que retome el repo lee el cerebro al empezar y lo actualiza al terminar: [`.devin/skills/cerebro/SKILL.md`](.devin/skills/cerebro/SKILL.md).

## Estado

- [x] Esqueleto que instala, lint, tipos, tests y build.
- [x] Tokens de la credencial y navegación por rol.
- [x] Specs de las cinco etapas y plan de una sexta, UX de turnos, diseño, integración y preguntas abiertas.
- [x] Etapa 0: sesión real con cookie httpOnly, guardias que bloquean, sistema de diseño aplicado.
- [x] Etapa 1: legajos (lista, ficha, alta y edición), documentación, credencial con QR, impresión y verificación pública.
- [x] Etapa 3: padrón público, perfiles públicos, contenidos (autoridades, legislación, cursos y eventos) con gestión y borrado lógico.
- [ ] Etapa 2 (agenda de turnos): próximo entregable.
- [ ] Etapas 4 y 5.
