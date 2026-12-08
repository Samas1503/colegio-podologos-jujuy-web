# ADR 0003 — Cliente de API en borrador

- Fecha: 2026-12-08
- Estado: aceptado

## Contexto

La API multi-tenant se documenta en paralelo y todavía no publica el esquema. El frontend igual necesita un lugar único para llamarla.

## Decisión

`crearClienteApi` arma la URL bajo la base configurada, manda `X-Tenant-Slug` y, si hay token, `Authorization: Bearer`. Las rutas de `src/lib/api/rutas.ts` son un borrador en español bajo `/v1`. Las respuestas quedan en `unknown` hasta que exista el contrato. Supabase en el navegador usa solo la clave anónima y devuelve `null` si no está configurado.

## Consecuencias

Cuando la API fije nombres de campos o de rutas, se actualizan el cliente, `docs/integracion-api.md` y el cerebro. No se generan tipos definitivos antes.
