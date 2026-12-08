# Cómo colaborar

Este repositorio es el frontend del Colegio de Podólogos de la Provincia de Jujuy. El código de negocio lo escribe el equipo sobre este esqueleto. La guía para agentes está en [`docs/AGENT.md`](docs/AGENT.md) y el contexto vivo en [`docs/CEREBRO.md`](docs/CEREBRO.md).

## Ramas

`main` se mantiene desplegable. El trabajo nuevo sale de `main` en una rama corta:

```text
<tipo>/<descripcion-corta>
```

Tipos: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`, `ci`.

Ejemplo: `feat/padron-publico`.

## Commits

[Conventional Commits](https://www.conventionalcommits.org/), en español o en inglés, con el tipo en inglés:

```text
feat: lista el padrón público de habilitados
docs: precisa el criterio de la etapa 2
```

Un commit, un cambio. No mezclar formato masivo con una funcionalidad.

## Pull request

1. Actualizar la spec si cambió el comportamiento.
2. Si se tomó una decisión de arquitectura o de producto, anotarla en `docs/CEREBRO.md` y, cuando corresponda, en `docs/adr/`.
3. Correr `npm run format:check`, `npm run lint`, `npm run typecheck`, `npm run test` y `npm run build`.
4. Abrir el PR contra `main` con la plantilla. Pedir revisión antes de mergear.

## Qué no entra al repositorio

- Secretos, claves de servicio, `.env` con valores reales.
- Precios, presupuestos, condiciones comerciales o acuerdos privados.
- Datos personales de matriculados, pacientes o autoridades. Los ejemplos se marcan como ficticios (matrícula `0000`).
- Credenciales o capturas que muestren una persona real, un teléfono o un correo.

## Agentes

Al empezar y al terminar una sesión, seguir [`.cursor/skills/cerebro/SKILL.md`](.cursor/skills/cerebro/SKILL.md).
