# ADR 0011 — Especialidades omitidas en la interfaz hasta la etapa 9

- Fecha: 2026-12-14
- Estado: aceptado

## Contexto

La reunión del 2026-12-13 decidió diferir las especialidades: al inicio todos los matriculados ejercen podología general y ninguna vista muestra especialidades. El backend lo fijó en su ADR 0022: conserva el campo físico como preparación inerte, pero quita la clave `especialidades` de respuestas y vistas hasta la etapa 9.

El frontend tenía la semilla contraria: el plan de la fase 1 incluyó `especialidades` entre los campos provisionales del legajo (P-46) y el perfil público de referencia las mostraba. Si una respuesta heredada o un adaptador deja pasar la clave, la interfaz podría exponer un dato que el Colegio decidió no mostrar —o peor, un valor vacío que se lea como «sin especialidad».

## Decisión

1. Ninguna vista pública, interna o propia muestra especialidades antes de la etapa 9: ni el padrón, ni el perfil público, ni la ficha del legajo, ni «Mi legajo», ni el alta ni la edición.
2. Tampoco se muestra una sección vacía, un valor fijo «podología general» ni un filtro por especialidad. La ausencia es total: mencionar «podología general» como si fuera un dato por profesional sería inventar contenido.
3. Los adaptadores del cliente descartan la clave si una respuesta la trae (selección campo por campo, sin spreads ciegos) y los componentes no aceptan la prop. El formulario de legajo preserva las claves inertes en el objeto de ida y vuelta sin mostrarlas, para que una edición no las borre en el backend.
4. Los tests verifican la ausencia: e2e de perfil público y de ficha, y tests unitarios de los adaptadores.

## Alternativas descartadas

- **Mostrar «Podología general» fijo:** es inventar un dato por profesional que el sistema no registra y suena a especialidad declarada.
- **Dejar el campo en el formulario «oculto pero editable»:** un control invisible editable es una trampa de accesibilidad y de mantenimiento.
- **Esperar a que el backend filtre sin hacer nada en el front:** la defensa en profundidad corresponde; el portal avala lo que muestra.

## Consecuencias

- La etapa 9 ([spec](../specs/etapa-9-especialidades-en-perfiles.md)) reintroduce la visualización con catálogo validado; este ADR quedará superado en esa parte cuando se apruebe.
- PA-9.1 (lista de especialidades que envía la presidencia) sigue abierta y no bloquea nada de lo vigente.
