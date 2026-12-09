# Colegio de Podólogos de Jujuy

Sitio web del **Colegio de Podólogos de la Provincia de Jujuy** (Argentina, Ley 5784/13).

Desde acá se van a consultar los profesionales habilitados, verificar una credencial con el QR, reservar un turno y, por etapas, administrar legajos, cursos, historias clínicas y las finanzas del Colegio. Está pensado para el teléfono: quienes piden turno suelen ser adultos mayores, y el personal lo usa durante la atención.

Este repositorio es solo el frontend de este Colegio. El servidor es genérico y lo comparte cualquier institución: [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api). Quien implementa las funciones es Samuel Paredes. Acá está la base para hacerlo: esqueleto que corre, navegación por rol y la documentación de las cinco etapas. Las pantallas todavía no tienen lógica.

**Estado:** esqueleto inicial. Ninguna etapa está implementada. No cargar datos reales: el control de acceso todavía no bloquea.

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
- Vitest 3 y Testing Library. Playwright configurado, fuera de CI.
- ESLint y Prettier.
- Despliegue previsto en Vercel. No hace falta configuración extra: el framework se detecta solo.
- Node.js 22.

## Requisitos

- Node.js 22 (ver `.nvmrc`).
- npm 10 o superior.
- La API en local solo cuando se empiece a integrar. El esqueleto construye sin ella.

## Puesta en marcha

```bash
npm ci
cp .env.example .env.local
npm run dev
```

Abrir `http://localhost:3000`.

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

CI (`.github/workflows/ci.yml`) corre formato, lint, tipos, tests y build en cada push a `main` y en cada pull request.

## Variables de entorno

Están en [`.env.example`](.env.example). Ninguna es secreta: son valores públicos del navegador.

| Variable                        | Uso                                                                     |
| ------------------------------- | ----------------------------------------------------------------------- |
| `NEXT_PUBLIC_APP_URL`           | Dirección de este sitio.                                                |
| `NEXT_PUBLIC_API_BASE_URL`      | Base de la API, sin barra final. Las rutas cuelgan de `/v1`.            |
| `NEXT_PUBLIC_TENANT_SLUG`       | Tenant de este Colegio. Valor de desarrollo: `colegio-podologos-jujuy`. |
| `NEXT_PUBLIC_SUPABASE_URL`      | Proyecto Supabase, para Supabase Auth (ingreso).                        |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Clave anónima de Supabase Auth. Nunca la service role.                  |

Supabase queda solo para Auth con `@supabase/ssr`; no se usa para tiempo real.

## Carpetas y rutas

```text
src/app/(publico)/          sitio abierto: /, /padron, /verificar, /verificar/[matricula]
                            (/verificar/[matricula] pasa a /verificar/[token] en la etapa 1), /cursos, /eventos,
                            /autoridades, /legislacion, /reservar
src/app/(panel)/panel/      Colegio: /panel, legajos, documentacion, credenciales,
                            agenda, cursos, historia-clinica, finanzas
src/app/(profesional)/profesional/   rol profesional: mi-legajo, mi-credencial, mi-agenda, mis-pacientes
src/components/             marca, navegación, aviso de rol, páginas pendientes, ui de shadcn
src/config/                 nombre del sitio, entorno, enlaces
src/lib/api/                cliente /v1 y rutas borrador
src/lib/auth/               roles y qué prefijo va a exigir cada uno
src/lib/supabase/           cliente público de Supabase, hoy sin uso; queda solo para Auth (T-0.26)
src/proxy.ts                marca las zonas privadas; no autentica
docs/                       specs, diseño, cerebro
.cursor/skills/cerebro/     habilidad para retomar el contexto
```

Los grupos entre paréntesis no salen en la URL. El mapa con roles está en [docs/mapa-del-sitio.md](docs/mapa-del-sitio.md).

## Relación con gestion-profesionales-api

Ese repositorio es el backend multi-tenant (NestJS, Postgres en Neon, Supabase Auth). Este sitio es un cliente más, el del Colegio de Jujuy. No duplica la base ni las reglas de habilitación: las pide a `/v1`.

El contrato objetivo del frontend está en [docs/integracion-api.md](docs/integracion-api.md). El contexto vivo del backend es [su cerebro](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/CEREBRO.md). Cuando ese archivo publique rutas y campos, se actualizan `src/lib/api/rutas.ts` y la doc de integración. Hasta entonces las respuestas del cliente quedan en `unknown` a propósito.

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
| [docs/etapas/05-gestion-economica.md](docs/etapas/05-gestion-economica.md)       | Etapa 5.                                                      |
| [docs/ux-reserva-de-turnos.md](docs/ux-reserva-de-turnos.md)                     | UX de la reserva.                                             |
| [docs/wireframes.md](docs/wireframes.md)                                         | Wireframes de baja fidelidad.                                 |
| [docs/sistema-de-diseno.md](docs/sistema-de-diseno.md)                           | Tokens, tipografía, componentes, accesibilidad.               |
| [docs/integracion-api.md](docs/integracion-api.md)                               | Endpoints esperados, sesión y tiempo real.                    |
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

Un agente que retome el repo lee el cerebro al empezar y lo actualiza al terminar: [`.cursor/skills/cerebro/SKILL.md`](.cursor/skills/cerebro/SKILL.md).

## Estado

- [x] Esqueleto que instala, lint, tipos, tests y build.
- [x] Tokens de la credencial y navegación por rol.
- [x] Specs de las cinco etapas y plan de una sexta, UX de turnos, diseño, integración y preguntas abiertas.
- [ ] Sesión real y guardias que bloqueen.
- [ ] Etapas 1 a 5.
