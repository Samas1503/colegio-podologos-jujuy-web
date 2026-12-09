# Guía para agentes

Leer esto junto con [`docs/CEREBRO.md`](CEREBRO.md) y [`docs/GLOSARY.md`](GLOSARY.md) antes de modificar el repo. Al cerrar la sesión, actualizar el cerebro como pide [`.cursor/skills/cerebro/SKILL.md`](../.cursor/skills/cerebro/SKILL.md).

Next.js 16 no es la versión de la memoria del modelo. Antes de usar una API de framework, leer `node_modules/next/dist/docs/`. En particular: `params` es una promesa, la protección de rutas va en `src/proxy.ts` y no en `middleware.ts`, y `cacheComponents` está activo.

## Contexto

Frontend del Colegio de Podólogos de la Provincia de Jujuy. Consume la API genérica [gestion-profesionales-api](https://github.com/Samas1503/gestion-profesionales-api), versionada en `/v1`. El cerebro de ese repo es [`docs/CEREBRO.md`](https://github.com/Samas1503/gestion-profesionales-api/blob/main/docs/CEREBRO.md).

Las cinco etapas están especificadas y sin implementar. La sexta (cuotas y auditoría de pagos) es solo un plan: no implementarla ni crear registros de cuotas. No completar una etapa “de paso”.

## Grupos de rutas y roles

| Grupo           | URL                                                                                                                                                                              | Roles previstos                                      |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| `(publico)`     | `/`, `/padron`, `/verificar`, `/verificar/[token]`, `/cursos`, `/cursos/[id]`, `/eventos`, `/eventos/[id]`, `/autoridades`, `/legislacion`, `/reservar`, `/ingresar` (`noindex`) | Nadie. El paciente no inicia sesión.                 |
| `(panel)`       | `/panel/...`                                                                                                                                                                     | `presidencia`, `secretaria`, `tesoreria`, `comision` |
| `(profesional)` | `/profesional/...`                                                                                                                                                               | `profesional`                                        |

La lista vive en `src/config/navegacion.ts` y la política en `src/lib/auth/politica-rutas.ts`. Los permisos finos son una pregunta abierta: no cerrarlos en código.

El código de rol es `profesional`, igual que en el backend; «profesional matriculado» es solo la etiqueta visible. Hoy `src/lib/auth/roles.ts` todavía dice matriculado y se corrige en T-0.01 de la etapa 0.

## Cómo llamar a la API

```ts
import { crearClienteApi } from "@/lib/api/cliente";
import { rutasApi } from "@/lib/api/rutas";

const cliente = crearClienteApi({
  baseUrl: "http://localhost:3001",
  tenantSlug: "colegio-podologos-jujuy",
  obtenerToken: async () => null,
});

// `rutas.ts` se alinea con el contrato objetivo en T-0.10;
// hasta entonces no copiar rutas viejas del borrador en pantallas nuevas.
```

- La base sale de `entornoPublico()` en `src/config/entorno.ts`.
- Toda ruta cuelga de `/v1`. El mapa borrador está en `src/lib/api/rutas.ts` y se alinea con el contrato objetivo en T-0.10; el contrato se explica en [`docs/integracion-api.md`](integracion-api.md).
- La sesión se consulta con `GET /v1/auth/me`; los roles salen de esa respuesta, nunca de `user_metadata`.
- El cliente manda `Accept: application/json` y `X-Tenant-Slug` como selector de tenant, no como prueba de identidad.
- El token, si existe, va en `Authorization: Bearer` solo del lado del servidor. No guardarlo en el repo.
- Tiempo real: el único stream del contrato es el de afecciones y pasa por un route handler del servidor de Next que reenvía SSE con eventos mínimos; la disponibilidad de turnos se actualiza por sondeo y el 409 decide. Si PA-2.4 define otro stream, usa el mismo patrón de proxy.
- Supabase queda solo para Auth con `@supabase/ssr` y cookies httpOnly. `crearClienteSupabaseNavegador()` ya no aplica como mecanismo de tiempo real; se retira o se reduce a Auth en una tarea de la etapa 0.
- No congelar tipos de respuesta hasta que la API publique el esquema. Hoy los recursos devuelven `unknown` a propósito.

## Diseño y accesibilidad

Leer [`docs/sistema-de-diseno.md`](sistema-de-diseno.md). Reglas que no se negocian en una pantalla nueva:

- Mobile-first. El personal y los pacientes usan el teléfono.
- Texto de cuerpo a 18px o más. Un control principal mide al menos 48px de alto.
- Contraste WCAG AA. El oro `#C9A24A` no se usa como texto sobre blanco: no llega al contraste.
- Español claro, de a una decisión por paso. Sin jerga de interfaz.
- El foco visible es un anillo de 3px. No borrarlo.
- No activar modo oscuro. El sitio sale en claro.
- Botón `default` de shadcn ya está agrandado. No volver a `h-8` en una acción principal.
- «Activo» ya no aplica en la credencial impresa ni como estado impreso: la habilitación se consulta por QR.

## Convenciones

- TypeScript estricto. Alias `@/` hacia `src/`.
- Componentes de servidor por defecto. `"use client"` solo si hace falta estado o un evento.
- Textos de interfaz en español (Argentina), trato de usted en instrucciones.
- Identificadores de código en español cuando son del dominio (`matricula`, `legajo`) y en el estilo del archivo vecino.
- Commits convencionales. Ver [`CONTRIBUTING.md`](../CONTRIBUTING.md).
- No crear un `index.ts` que reexporte todo un directorio.

## Comandos

```bash
npm run dev
npm run lint
npm run typecheck
npm run test
npm run build
npm run format
npm run e2e
```

`typecheck` corre `next typegen` y después `tsc`. CI corre formato, lint, tipos, test y build. `e2e` es Playwright y no está en CI: pide los navegadores con `npx playwright install`.

Node.js 22. Vitest queda en la versión 3 porque Vitest 5 pide Node 24.

## Cómo agregar una página

1. Elegir el grupo: `(publico)`, `(panel)/panel` o `(profesional)/profesional`.
2. Crear `page.tsx` con `metadata.title` y un solo `h1`.
3. Si la página todavía no tiene lógica, usar `PaginaPendiente` y escribir las tareas en infinitivo.
4. Sumar el enlace en `src/config/navegacion.ts`.
5. Si la ruta es privada, el prefijo `/panel` o `/profesional` ya entra en la política. No duplicar la regla.
6. Si la página lee `params` o `searchParams`, envolver ese acceso en `<Suspense>`. Con `cacheComponents`, si no, el build falla.
7. Agregar o actualizar la spec de la etapa. No dejar la pantalla solo en el código.

## Cómo agregar un componente

Los de shadcn se instalan con `npx shadcn@latest add <nombre>` y después se revisa el tamaño táctil. Los de producto van en `src/components/<zona>/`, sin lógica de red si pueden recibir datos por props.

## Qué no hacer

- No implementar una etapa entera sin que se pida. Este esqueleto es la base.
- No inventar campos, estados o permisos que la propuesta no nombra. Anotar la pregunta.
- No poner secretos, precios, presupuestos, acuerdos ni datos personales.
- No commitear un `.env` real ni la `service role` de Supabase.
- No usar el proxy como si ya autenticara.
- No mostrar en la verificación pública otra cosa que nombre, matrícula, habilitación y Colegio.
- No mostrar el próximo turno de un DNI.
- No tratar un placeholder como un comprobante de habilitación.
- No copiar al repo la credencial de muestra si trae una persona real, un teléfono o un correo.

## Dónde están las specs

Índice en [`docs/README.md`](README.md). Specs detalladas en [`docs/specs/`](specs/README.md). Etapas resumidas en `docs/etapas/`. Flujo de turnos en `docs/ux-reserva-de-turnos.md`. Contrato objetivo de la API en `docs/integracion-api.md`.
