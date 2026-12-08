# Cerebro

Última actualización: 2026-12-08.

Contexto corto para retomar el trabajo. Las specs largas están enlazadas. No copiarlas acá.

## Qué es

Sitio web del Colegio de Podólogos de la Provincia de Jujuy (Ley 5784/13). Legajos, credencial con QR, turnos, portal, historia clínica y finanzas, en cinco etapas. Mobile-first, para adultos mayores y para el personal con el teléfono en la atención.

## Relación con el backend

La API genérica y multi-tenant es [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api) (NestJS, Supabase/Postgres, `/v1`).

Cerebro del backend: [docs/CEREBRO.md](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/CEREBRO.md).

Este frontend es un tenant (`colegio-podologos-jujuy`). No reimplementa reglas de negocio que correspondan al servidor. El contrato que espera está en [integracion-api.md](integracion-api.md) y es un borrador.

## Etapas

| #   | Etapa                                                        | Estado                                             |
| --- | ------------------------------------------------------------ | -------------------------------------------------- |
| 1   | [Legajos y credencial QR](etapas/01-legajos-y-credencial.md) | Spec lista. Código: pantallas vacías.              |
| 2   | [Agenda de turnos](etapas/02-agenda-de-turnos.md)            | Spec y UX listas. Sin reservas.                    |
| 3   | [Portal público](etapas/03-portal-publico.md)                | Spec lista. Falta decidir Google Sites.            |
| 4   | [Historia clínica](etapas/04-historia-clinica.md)            | Spec lista. Zonas del pie sin definir.             |
| 5   | [Gestión económica](etapas/05-gestion-economica.md)          | Spec lista. Sin importes y sin conceptos cerrados. |

## Decisiones

Índice en [adr/README.md](adr/README.md).

- 0001: App Router, grupos `(publico)`, `(panel)`, `(profesional)`, URLs `/panel` y `/profesional`.
- 0002: Tokens de la credencial, Atkinson Hyperlegible, oro sin texto sobre claro, botones de 48px.
- 0003: Cliente `/v1` borrador, encabezado `X-Tenant-Slug`, respuestas `unknown`.
- 0004: Las guardias avisan y no autentican.

## Convenciones

Español claro en la interfaz, trato de usted. Commits convencionales. Node 22. Vitest 3. Nada de secretos, precios ni datos personales. Detalle en [AGENT.md](AGENT.md) y [CONTRIBUTING.md](../CONTRIBUTING.md).

## Estado del código

Esqueleto Next.js 16 que instala, lint, tipos, tests y build. Páginas de las tres zonas, sin datos. Cliente de API y cliente público de Supabase preparados y sin usar en las pantallas. CI en `.github/workflows/ci.yml`. No hay despliegue productivo.

## Registro de decisiones

- **2026-12-08.** Se funda el repo como frontend de un solo colegio sobre una API multi-tenant. Las cinco etapas se documentan y no se implementan. Ver ADR 0001 a 0004.

## Preguntas abiertas

Lista completa en [preguntas-abiertas.md](preguntas-abiertas.md). Las que traban el próximo paso:

- Si la primera entrega es solo la etapa 1.
- Si el portal reemplaza a Google Sites.
- Permisos de comisión y del matriculado.
- Contrato real de `/v1`, cuando el otro repo lo publique.

## Próximos pasos

1. Alinear `src/lib/api/rutas.ts` con el cerebro de la API cuando exista el contrato.
2. Recién ahí, implementar la etapa 1: sesión, legajos, documentación y verificación pública.
3. No cargar datos reales mientras la guardia siga en modo aviso.

## Bitácora de sesiones

### 2026-12-08 — Fundación

Se armó el esqueleto (Next.js, Tailwind, shadcn, Vitest, Playwright, CI) y la documentación de las cinco etapas, la UX de turnos, el diseño y el contrato borrador de la API. Quedó este cerebro y la habilidad `.cursor/skills/cerebro`. El smoke de Playwright recorrió portada, padrón, verificación, reserva y legajos en celular y escritorio. No hay funcionalidad de negocio. Pendiente: el contrato publicado por gestion-profesionales-api.
