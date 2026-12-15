---
name: cerebro
description: Cargar y mantener el contexto vivo del frontend del Colegio de Podólogos de Jujuy. Usar al inicio y al final de cada sesión de trabajo en este repositorio.
allowed-tools:
  - read
  - grep
  - glob
permissions:
  allow:
    - Write(docs/CEREBRO.md)
    - Write(docs/preguntas-abiertas.md)
triggers:
  - user
  - model
---

# Cerebro del proyecto

Usar esta habilidad al inicio y al final de cada sesión de trabajo en este repositorio. La fuente de verdad está en `docs/`; esta habilidad orienta la lectura y el cierre, no reemplaza a las specs.

## Contexto fijo del proyecto

- Este repo es el frontend del Colegio de Podólogos de la Provincia de Jujuy (Ley 5784/18) y un tenant de la API multi-tenant `gestion-profesionales-api`.
- El tenant es `colegio-podologos-jujuy`. Toda ruta de API cuelga de `/v1` y el cliente envía `X-Tenant-Slug` como selector de tenant, no como credencial.
- El backend concentra las reglas de negocio. El frontend no reimplementa habilitación, legajos, turnos, historia clínica ni finanzas si eso corresponde al servidor.
- El producto es mobile-first, para personal administrativo y pacientes que usan el teléfono; hay adultos mayores entre los usuarios.
- El trabajo está dividido en cinco etapas más una etapa 6 planificada. No implementar una etapa completa “de paso”. La etapa 6 (comisión por uso del sistema) no se implementa hasta su aprobación expresa.
- Códigos de rol aceptados: `presidencia`, `secretaria`, `tesoreria`, `administrador_institucion`, `profesional`, `paciente`, `administrador_plataforma` y público sin código. El rol `comision` fue eliminado. En la interfaz se dice «profesional matriculado», pero el código de rol es `profesional`.
- La sesión y los permisos salen de `GET /v1/auth/me`, nunca de `user_metadata`. El token va solo del lado del servidor.
- La autenticación es propia del backend (credenciales por `POST /v1/auth/ingreso`); no hay Supabase (la base está en Neon). Tiempo real: SSE por proxy de Next para afecciones; turnos por sondeo y rechazo `409`.
- Interfaz en español claro de Argentina, con trato de usted. Accesibilidad WCAG AA, texto de cuerpo de al menos 18px, controles principales de al menos 48px, foco visible y solo modo claro.
- La verificación pública muestra solamente nombre, matrícula, habilitación y Colegio. No mostrar legajos, DNI, próximos turnos ni datos personales.

## Al empezar

1. Leer `docs/CEREBRO.md`, `docs/AGENT.md` y `docs/GLOSARY.md` antes de cambiar código.
2. Revisar rama y cambios existentes antes de editar; el estado documentado puede estar desactualizado respecto del worktree.
3. Si la tarea toca una etapa, leer su spec detallada en `docs/specs/` y, si hace falta contexto narrativo, el resumen en `docs/etapas/`.
4. Si la tarea toca API, sesión, permisos, tiempo real o contratos, leer `docs/integracion-api.md` y el cerebro del backend enlazado desde `docs/CEREBRO.md`.
5. Si la tarea toca una pantalla, leer `docs/sistema-de-diseno.md` y respetar los grupos de rutas `(publico)`, `(panel)` y `(profesional)`.
6. Si la tarea usa APIs de Next.js, no confiar en memoria del framework: leer la documentación instalada en `node_modules/next/dist/docs/` porque el proyecto usa Next.js 16.
7. Consultar `docs/preguntas-abiertas.md` antes de inventar campos, permisos, estados, importes o reglas. Lo que no esté decidido se anota como pregunta abierta.

## Reglas que no se negocian

- No escribir secretos, claves, precios, presupuestos, acuerdos privados ni datos personales reales de matriculados, pacientes o autoridades.
- No commitear `.env` real ni credenciales de servicio. Los ejemplos deben ser ficticios.
- No activar modo oscuro ni usar el oro `#C9A24A` como texto sobre blanco.
- No tratar placeholders como comprobantes de habilitación.
- No copiar credenciales o capturas con personas, teléfonos o correos reales.
- No cerrar en código permisos finos que todavía sean preguntas abiertas.
- No agregar reexportaciones tipo `index.ts` para todo un directorio.

## Al terminar

1. Actualizar `docs/CEREBRO.md`:
   - estado del código, si cambió;
   - registro de decisiones con fecha `AAAA-MM-DD`, si hubo una decisión;
   - entrada breve en «Bitácora de sesiones» con fecha, qué se hizo y qué quedó pendiente.
2. Si la decisión es de arquitectura o producto duradera, crear o enlazar el ADR correspondiente en `docs/adr/`.
3. Si cambió comportamiento visible o contratos, actualizar también la spec de la etapa correspondiente.
4. Mantener el cerebro breve: enlazar specs y ADR, no copiar su contenido.
5. Antes de dar por cerrada la sesión, releer el diff de documentación para comprobar que no haya secretos, precios ni datos personales.

Formato breve para la bitácora:

```md
### AAAA-MM-DD — Título corto

Qué se hizo. Qué quedó pendiente o qué debe revisarse en la próxima sesión.
```
