# Etapa 4 (anexo C) — Código interno de afecciones del Colegio: íconos, leyenda, selector e integración con el mapa

Estado: spec, sin implementar. Fecha: 2026-12-09. Origen: pedido del responsable del 2026-12-09 («código interno de afecciones que manejan en el colegio de podólogos, para usarlo de manera interna con los profesionales que sean parte del colegio»). La lámina original con los símbolos es material de referencia privado y **no se copia a ningún repositorio**.

Etapa base: [etapa 4 — historia clínica](etapa-4-historia-clinica.md). Anexo A: [mapa corporal interactivo y afecciones codificadas](etapa-4-anexo-mapa-corporal-y-afecciones.md). Anexo B: [historia clínica configurable](etapa-4-historia-clinica-podologica.md). Seguridad transversal: [etapa 0 — anexo de seguridad](etapa-0-anexo-seguridad.md). Decisión de diseño: [ADR 0006 — Íconos del código interno de afecciones](../adr/0006-iconos-del-codigo-interno-de-afecciones.md). Spec del backend: `etapa-4-anexo-c-codigo-interno-afecciones.md` en el repositorio de la API (work item C1).

Convenciones del anexo: `H-4C.n` historia, `RN-4C.n` regla visible, `T-4C.Fn` tarea del frontend, `PA-4C.n` pregunta abierta. Ejemplos ficticios: profesional `Ana Ejemplo`, documento `00000000`.

## 1. Objetivo y alcance

El Colegio de Podólogos de Jujuy usa una simbología propia de charting podológico (30 códigos con símbolos) que se **suma** al CIE-10 del anexo A: no lo reemplaza ni se mapea por ahora (PA-4C.4). Este anexo especifica el frontend: el set de íconos SVG de los 30 símbolos, la vista de leyenda/catálogo, el selector reutilizable y la integración con el mapa 3D de la historia clínica.

**Dentro.** Componentes de ícono `IconoAfeccionInterna`; vista de leyenda `/profesional/codigo-afecciones` con búsqueda e impresión; `SelectorAfeccionInterna` (picker) accesible; capa de marcas internas sobre el `MapaCorporal3D` del anexo A (capa distinta de la de CIE-10); marca de ámbito paciente en la cabecera de la historia; anulación con motivo; propuesta de uso en plantillas del anexo B.

**Fuera.** Implementación del catálogo, migraciones y endpoints (backend, C1); equivalencias CIE-10; exportación con leyenda impresa (PA-4C.5); cualquier visibilidad pública o del paciente (prohibida por la decisión del 2026-12-09; PA-4C.3 cerrada).

## 2. Interfaz obligatoria (consumo, no propuesta)

El frontend consume exactamente lo fijado en el plan de specs del backend. **No inventa endpoints ni campos.**

- `GET /v1/catalogos/afecciones-internas` — catálogo completo. DTO `AfeccionInterna { codigo, nombre, descripcion_simbolo, icono_clave, orden, activo, ambito }`, con `codigo` 1–30 (extensible por migración), `icono_clave` `afi-01` … `afi-30` y `ambito` `zona` | `paciente`.
- `GET /v1/historias-clinicas/{historiaId}/afecciones-internas` — marcas de la historia.
- `POST /v1/historias-clinicas/{historiaId}/afecciones-internas` — crear marca (`codigo`, `lateralidad` `izquierdo`/`derecho`, `zona_codigo` de `catalogo_zonas` cuando el ámbito es `zona`, `nota` opcional, `encuentro_id` opcional).
- `DELETE /v1/historias-clinicas/{historiaId}/afecciones-internas/{marcaId}` — borrado lógico (**anulación**) con **motivo obligatorio** en el cuerpo.

Permisos: `afeccion_interna.leer` (profesional miembro activo del Colegio; `administrador_institucion` solo el catálogo, nunca marcas clínicas) y `afeccion_interna.marcar` (profesional tratante, alcance propio). Nunca público. Errores `problem+json` con `requestId`; el servidor de Next propaga `X-Request-Id` según el anexo de seguridad.

## 3. La tabla de los 30 códigos (transcripción fiel de la lámina)

Se respeta la ortografía de la lámina («HALLUS» incluido; ver PA-4C.2). La tabla es la fuente única de verdad para nombres y símbolos hasta su validación (PA-4C.1).

| codigo | nombre                         | descripcion_simbolo                                 | icono_clave | notas de dibujo                                                                                                |
| -----: | ------------------------------ | --------------------------------------------------- | ----------- | -------------------------------------------------------------------------------------------------------------- |
|      1 | HELOMA                         | ○ círculo vacío                                     | afi-01      | Solo contorno circular.                                                                                        |
|      2 | HELOMA CON HELOSIS             | ⊙ círculo con punto central                         | afi-02      | Igual que afi-01 más punto centrado relleno.                                                                   |
|      3 | HIPERQUERATOSIS                | elipse horizontal vacía                             | afi-03      | Elipse achatada, más ancha que alta.                                                                           |
|      4 | HELOMA VASCULAR                | círculo con una diagonal (⊘)                        | afi-04      | Una sola diagonal.                                                                                             |
|      5 | HELOMA NEUROVASCULAR           | círculo con dos diagonales                          | afi-05      | Dos diagonales paralelas; no es una X (ese es afi-07).                                                         |
|      6 | ONICOMICOSIS                   | dos trazos verticales cruzados por uno horizontal   | afi-06      |                                                                                                                |
|      7 | HELOMA SÉPTICO                 | ⊗ círculo con X                                     | afi-07      | X dentro del círculo; se distingue de afi-05 por diagonales cruzadas.                                          |
|      8 | VERRUGA PLANTAR                | círculo relleno de puntos                           | afi-08      | Puntos ordenados dentro del círculo.                                                                           |
|      9 | HELOMA MILIAR                  | grupo irregular de puntos                           | afi-09      | Puntos sin contorno, distribución irregular.                                                                   |
|     10 | HALLUS VALGUS INCIPIENTE       | gancho en forma de J                                | afi-10      | Se distingue de afi-11 **solo por la barra superior**: el 11 la tiene y el 10 no.                              |
|     11 | HALLUS VALGUS PRONUNCIADO      | J con barra superior                                | afi-11      | Ver afi-10.                                                                                                    |
|     12 | HEMATOMA                       | ● círculo relleno                                   | afi-12      | Relleno sólido en `currentColor`.                                                                              |
|     13 | PACIENTE DIABÉTICO             | elipse con «XD» adentro                             | afi-13      | **Ámbito `paciente`**: no se dibuja sobre una zona del mapa; se muestra en la cabecera de la historia.         |
|     14 | DEDO EN GARRA DISTAL           | ¬                                                   | afi-14      | Horizontal con el extremo derecho hacia abajo.                                                                 |
|     15 | DEDO EN GARRA TOTAL            | arco angular (barra con ambos extremos hacia abajo) | afi-15      | Se distingue de afi-14 porque **ambos** extremos bajan.                                                        |
|     16 | DEDO EN MARTILLO               | ∧                                                   | afi-16      | Punta hacia arriba.                                                                                            |
|     17 | DEDO EN GARRA INVERTIDO        | zigzag tipo N                                       | afi-17      |                                                                                                                |
|     18 | ONICOCRIPTOSIS                 | / trazo diagonal                                    | afi-18      | Diagonal simple, sin muesca (la muesca es afi-25).                                                             |
|     19 | ONICOFOSIS                     | cruz con horizontal larga (┼)                       | afi-19      | Horizontal claramente más larga que la vertical.                                                               |
|     20 | UÑA INVOLUTA O ENVOLUTA        | ∩                                                   | afi-20      | Arco más amplio y profundo que afi-28.                                                                         |
|     21 | ONICOGRIFOSIS                  | una vertical cruzada por dos horizontales (tipo ‡)  | afi-21      |                                                                                                                |
|     22 | ONICOCAUSIS                    | ≠                                                   | afi-22      |                                                                                                                |
|     23 | HIPERTROFIA UNGUEAL            | # (dos verticales y dos horizontales)               | afi-23      |                                                                                                                |
|     24 | HERIDA                         | círculo con cruz y un cuadrante relleno             | afi-24      | El cuadrante relleno lo distingue del resto de los círculos.                                                   |
|     25 | HELOMA INTERDIGITAL            | trazo diagonal con una muesca pequeña               | afi-25      | Como afi-18 con una muesca.                                                                                    |
|     26 | DEDO ACABALGADO                | } curva tipo llave                                  | afi-26      |                                                                                                                |
|     27 | PIE PLANO LONGITUDINAL         | ( )                                                 | afi-27      | Dos paréntesis enfrentados.                                                                                    |
|     28 | PIE PLANO ANTERIOR             | arco pequeño ⌒                                      | afi-28      | Arco pequeño y suave; comparar con afi-20.                                                                     |
|     29 | HALLUS DEL 5° VARO PRONUNCIADO | «JV» en negrita                                     | afi-29      | Se distingue de afi-30 **por grosor y tamaño**: el 29 es en negrita y más grande; el 30 es más fino y pequeño. |
|     30 | HALLUS DEL 5° VARO INCIPIENTE  | «JV» más fino/pequeño                               | afi-30      | Ver afi-29.                                                                                                    |

**Todo el set está PENDIENTE DE VALIDACIÓN por María C. Pardo (tesorera del Colegio)**: PA-4C.1. Mientras tanto, ningún ícono se considera definitivo.

## 4. Set de íconos SVG (especificación, no código)

Componente único `IconoAfeccionInterna` que recibe `icono_clave` (o `codigo`) y tamaño, y renderiza el trazo correspondiente. Reglas:

- **Un `viewBox` común**: `0 0 24 24` para los 30 íconos. Todos los trazos se dibujan dentro de esa caja con margen interno de 2 unidades.
- **Trazo monocromo en `currentColor`**: rellenos solo donde el símbolo lo exige (afi-12, punto de afi-02, cuadrante de afi-24); ningún color propio, heredan el color del texto que los contiene.
- **Grosor común**: `stroke-width` 2 (en unidades del viewBox), extremos redondeados (`stroke-linecap="round"`), salvo afi-29 en negrita (`stroke-width` 2.8) para sostener la distinción 29/30 por grosor.
- **Tamaño mínimo legible**: 24 px en pantalla; en el mapa 3D los marcadores internos no bajan de 28 px de etiqueta; en la leyenda impresa, mínimo 6 mm.
- **Accesibilidad**: cada ícono lleva `role="img"` y `aria-label` = «Código N: NOMBRE» (por ejemplo «Código 13: PACIENTE DIABÉTICO»). Cuando el ícono va acompañado de un texto visible con el mismo contenido, el SVG lleva `aria-hidden="true"` y el texto hace de nombre.
- **RN-4C.1 — el símbolo nunca transmite información solo.** Toda marca, ítem de leyenda y opción del picker muestra el símbolo **junto con el número de código o el nombre** (o ambos). Esto es obligatorio por accesibilidad (lectores de pantalla, daltonismo, baja visión) y porque los pares 10/11 y 29/30 se distinguen solo por forma o grosor.
- **Sin color como único discriminador**: la distinción entre incipiente y pronunciado se apoya en la forma/grosor del trazo y en el número de código visible, nunca en color.
- Los íconos se generan una sola vez como componentes React en `src/components/afecciones-internas/` (propuesta de ubicación), indexados por `icono_clave` en un mapa `Record<IconoClave, ComponentType>`; un `icono_clave` desconocido (por ejemplo códigos nuevos > 30, PA-4C.4) muestra un respaldo genérico (círculo punteado con «?») más el número de código, nunca falla en silencio.

## 5. Validación por María C. Pardo (pantalla de revisión)

**H-4C.1 — revisar y validar los símbolos.**

- **Dado** una sesión de María C. Pardo (tesorera del Colegio) con permiso `afeccion_interna.leer`
- **Cuando** abre `/profesional/codigo-afecciones` y activa `getByRole('button', { name: 'Revisar símbolos' })`
- **Entonces** se abre una vista de revisión que muestra los 30 símbolos en grilla, cada uno en grande (mínimo 96 px), con su número, nombre y descripción del trazo, uno por uno navegable con teclado, y un aviso permanente «Símbolos pendientes de validación». Ella recorre y anota por fuera del sistema; la validación se registra como decisión en PA-4C.1, no hay flujo de aprobación en la aplicación en esta etapa.

Mientras PA-4C.1 esté abierta, la leyenda y el picker muestran la nota «Símbolos en revisión por el Colegio».

## 6. Vista de leyenda/catálogo — `/profesional/codigo-afecciones`

**H-4C.2 — consultar la leyenda con búsqueda.**

- **Dado** un profesional miembro activo del Colegio con sesión y permiso `afeccion_interna.leer`
- **Cuando** abre `/profesional/codigo-afecciones` y escribe «heloma» o «7» en `getByRole('searchbox', { name: 'Buscar por número o nombre' })`
- **Y** la API simulada responde 200 en `GET /v1/catalogos/afecciones-internas` con los 30 ítems
- **Entonces** la grilla filtra en vivo y cada tarjeta muestra símbolo grande, número de código, nombre y descripción del símbolo, con texto de cuerpo a 18 px o más y contraste WCAG 2.2 AA.
- Test e2e: `e2e/etapa-4c/leyenda.spec.ts › «filtra la leyenda por número y nombre»`.

Reglas:

- **RN-4C.2 — nunca pública.** La ruta vive bajo `/profesional`, exige sesión (sin sesión, el proxy redirige a `/ingresar?volver=/profesional/codigo-afecciones`) y exige el permiso `afeccion_interna.leer` (deny by default, ADR 0005). Sin permiso: aviso 403 «No tiene permiso para ver esto. Código para soporte: `<requestId>`» según el anexo de seguridad. `administrador_institucion` puede ver el catálogo (lectura del catálogo, nunca marcas de pacientes). Ningún otro rol —incluidos presidencia, secretaria, tesoreria, paciente y el público— ve esta vista en esta etapa (paciente: PA-4C.3).
- **RN-4C.2b — nunca para el paciente (decidido por Samuel 2026-12-09).** Las rutas, menús, leyenda, selector y capas del código interno no aparecen ni se pueden abrir con rol `paciente`; las vistas y exportaciones del paciente no incluyen marcas ni símbolos. Playwright: con sesión de `paciente`, `/profesional/codigo-afecciones` responde con el aviso de sin permiso y el menú no muestra el enlace.
- **RN-4C.3 — imprimible.** Un botón «Imprimir leyenda» (48 px de alto) abre la impresión del navegador con una hoja A4 de una cara: grilla de los 30 símbolos con número y nombre, encabezado «Código interno de afecciones — Colegio de Podólogos de Jujuy», fecha y la nota «Símbolos en revisión» mientras aplique. La impresión usa el layout de impresión, sin navegación ni controles.
- Los códigos inactivos (`activo: false`) no se ofrecen para marcas nuevas, pero aparecen en la leyenda marcados con texto «Fuera de uso» (no solo con color), porque las marcas históricas los siguen usando.
- Estados: cargando con skeleton; error de red con «Código para soporte» y botón «Reintentar» de 48 px; 403 como arriba.

## 7. Componente selector reutilizable `SelectorAfeccionInterna` (picker)

**H-4C.3 — elegir una afección interna solo con teclado.**

- **Dado** el picker abierto dentro del panel de marca del mapa
- **Cuando** la profesional escribe «onic» en `getByRole('combobox', { name: 'Afección interna' })`, baja con las flechas hasta «21 — ONICOGRIFOSIS» y confirma con `Enter`
- **Entonces** la opción queda elegida como tarjeta con símbolo, número y nombre, y acción «Cambiar»; `Escape` cierra la lista y devuelve el foco al campo.
- Test: Vitest con `userEvent` de teclado en `selector-afeccion-interna.test.tsx` y e2e en `e2e/etapa-4c/picker.spec.ts`.

Reglas:

- **RN-4C.4 — filtro por número o nombre** en el mismo campo, sin distinción de mayúsculas ni tildes.
- **RN-4C.5 — inactivos excluidos para marcas nuevas**: el picker no lista códigos con `activo: false` cuando el destino es una marca nueva. **En marcas viejas** (edición/lectura de una marca existente cuyo código fue desactivado) el código inactivo se muestra con su símbolo y el texto «Fuera de uso», sin poder elegirse para otra marca.
- **RN-4C.6 — accesible completo**: patrón combobox con listbox, `aria-expanded`, `aria-activedescendant`, anuncio de cantidad de resultados por `aria-live`, operable solo con teclado y lector de pantalla; cada opción muestra símbolo + número + nombre (RN-4C.1).
- El picker recibe el catálogo por props (sin lógica de red) para reusarse en el mapa, en plantillas y en la vista de revisión.

## 8. Integración con el mapa 3D del anexo A

**H-4C.4 — marcar una afección interna en una zona del pie.**

- **Dado** un profesional tratante con `afeccion_interna.marcar` y la historia de un paciente ficticio abierta en el mapa
- **Cuando** toca la zona «Uña del dedo 1, pie derecho», abre «Marcar código interno» en el `PanelZona`, elige «6 — ONICOMICOSIS» en el picker, agrega una nota opcional y confirma
- **Y** la API simulada responde 201 en `POST /v1/historias-clinicas/{historiaId}/afecciones-internas` con `lateralidad: 'derecho'`, `zona_codigo` de `catalogo_zonas` y la nota
- **Entonces** aparece el marcador con el símbolo afi-06 en esa zona —en la **capa de códigos internos**, visualmente distinta de la capa CIE-10— y se anuncia «Marca interna registrada: código 6, uña del dedo 1, pie derecho» por `aria-live`.
- Test e2e: `e2e/etapa-4c/mapa.spec.ts › «marca y anula un código interno en el mapa»` con API simulada.

Reglas:

- **RN-4C.7 — capa separada.** Las marcas internas son una capa independiente del mapa 3D, activable con un interruptor «Códigos internos» (con texto, no solo color). Coexisten con la capa de afecciones CIE-10: una zona puede tener marcas de ambas capas. Los marcadores internos usan el símbolo SVG del código (nunca la forma de categoría CIE-10) y su etiqueta accesible incluye «código interno N».
- **RN-4C.8 — datos de la marca.** Toda marca de ámbito `zona` lleva pie (`lateralidad` izquierdo/derecho, precargado con el lado de la región visible), `zona_codigo` de `catalogo_zonas` según la zona tocada y nota opcional (máx. 1.000 caracteres, como en el anexo A).
- **RN-4C.9 — ámbito paciente.** El código 13 (PACIENTE DIABÉTICO) y cualquier código con `ambito: 'paciente'` **no se marca en una zona**: se marca en la **cabecera de la historia clínica**, con una acción «Marcar código general del paciente» que abre el picker filtrado a códigos de ámbito paciente. El símbolo queda visible junto al encabezado del paciente en todas las vistas clínicas de la historia, siempre con su número y nombre.
- **RN-4C.10 — anular con motivo.** Anular una marca exige un `AlertDialog` claro: «Va a anular la marca código N en <zona, pie>. La marca no se borra: queda registrada con el motivo.» con campo de motivo **obligatorio**; al confirmar se envía `DELETE …/{marcaId}` con el motivo en el cuerpo. La marca anulada deja de dibujarse en el mapa y queda en el historial con fecha, motivo y autor. Restaurar marcas anuladas sigue el patrón de eliminar/restaurar del anexo de seguridad solo si el backend lo habilita; si no, próximo entregable.
- **RN-4C.11 — leyenda junto al mapa.** Junto al mapa hay una leyenda visible de los códigos internos presentes en la historia (símbolo + número + nombre + cantidad), con enlace «Ver código completo» a `/profesional/codigo-afecciones`. La leyenda también existe en el respaldo de lista sin WebGL del anexo A.

### Flujo de marcar

```mermaid
flowchart TD
    A[Profesional toca una zona del mapa 3D] --> B[PanelZona abierto]
    B --> C{Ámbito del código}
    C -->|zona| D[SelectorAfeccionInterna filtrado a ambito zona]
    C -->|paciente| E[Acción en cabecera de la historia, picker filtrado a ambito paciente]
    D --> F[Confirmar con lateralidad, zona y nota opcional]
    E --> F
    F --> G[POST /v1/historias-clinicas/id/afecciones-internas]
    G -->|201| H[Marcador en la capa de códigos internos + aviso aria-live]
    G -->|403| I[«No tiene permiso para ver esto. Código para soporte: requestId»]
    H --> J{¿Anular?}
    J --> K[AlertDialog con motivo obligatorio]
    K --> L[DELETE marca con motivo → sale del mapa, queda en historial]
```

## 9. Uso en plantillas del anexo B (propuesta)

Como **propuesta** (sujeta a confirmación del backend en C1 y de PA-4C.4), el renderizador dinámico del anexo B admite en los campos de tipo `zona_corporal` un atributo opcional `permiteCodigosInternos: true` en la definición de la versión de plantilla. Cuando está presente y el profesional tiene `afeccion_interna.marcar`, el campo ofrece además el picker de códigos internos junto al mapa, y las marcas se guardan como `marcas_afeccion_interna` vinculadas al encuentro (`encuentro_id`). No se agrega un tipo de campo nuevo: es una extensión del comportamiento de `zona_corporal`. Hasta que el anexo B lo adopte, esta sección es solo orientativa y **no se implementa**.

## 10. Pruebas

- **Vitest** (`src/components/afecciones-internas/`): los 30 íconos renderizan con `role="img"` y su `aria-label` «Código N: NOMBRE» exacto; el mapa por `icono_clave` cubre `afi-01`…`afi-30` y el respaldo genérico; el picker filtra por número y nombre, excluye inactivos en modo marca nueva y los muestra como «Fuera de uso» en marcas viejas; navegación completa por teclado (flechas, `Enter`, `Escape`).
- **Playwright con API simulada** (`e2e/etapa-4c/`): la leyenda exige sesión con permiso (sin sesión redirige a `/ingresar`; sin permiso muestra el aviso 403 con «Código para soporte»); marcar un código interno en el mapa y anularlo con motivo; el código de ámbito paciente se marca en la cabecera y no en una zona.
- **axe**: sin violaciones en leyenda, picker abierto y panel de marca del mapa.

## 11. Entrega 12/12 vs. próximo entregable

| Pieza                                                           | Entrega 12/12 | Próximo entregable      |
| --------------------------------------------------------------- | ------------- | ----------------------- |
| Esta spec y el ADR 0006                                         | —             | **Sí** (este documento) |
| Íconos SVG, leyenda, picker, capa del mapa, integración anexo B | No            | **Sí**                  |
| Catálogo, endpoints y permisos (backend)                        | No            | **Sí** (C1)             |

Todo este anexo es del próximo entregable. Excepción: el front puede adelantar el set de íconos y el picker **después** de terminada la base y las etapas 1 y 3, trabajando contra la API simulada, sin poner en riesgo el entregable.

## 12. Preguntas abiertas

- **PA-4C.1 — validación de los símbolos.** María C. Pardo (tesorera del Colegio) tiene que validar los trazos de los 30 íconos contra la lámina original. Hasta entonces todo el set está «en revisión». ¿Quién ajusta los trazos si ella pide cambios, y hay una segunda ronda?
- **PA-4C.2 — «HALLUS» vs «HALLUX».** La lámina escribe «HALLUS». Si la nomenclatura correcta es «hallux», ¿se corrige el nombre visible o se respeta la ortografía de la lámina por ser el uso interno del Colegio? Lo decide María; no se corrige por cuenta propia.
- ~~**PA-4C.3 — visibilidad para el paciente.**~~ **Cerrada el 2026-12-09:** paciente = No. **Decisión del 2026-12-09 (Samuel, responsable): los códigos son solo para los profesionales.** El rol `paciente` nunca ve el código interno (catálogo, símbolos, leyenda, selector ni marcas): ni en la API, ni en vistas del paciente, ni en exportaciones o impresión de su historia. Público y sin autenticar, nunca. Los roles administradores conservan solo el acceso ya especificado.
- **PA-4C.4 — códigos > 30 y equivalencia CIE-10.** El catálogo es extensible por migración: ¿el Colegio ya tiene códigos adicionales en uso? ¿Cada código interno tiene equivalencia CIE-10 (mapeo opcional) o conviven sin mapeo?
- **PA-4C.5 — impresión de la leyenda en la exportación.** ¿La exportación a PDF/impresión de la historia clínica del anexo B incluye la leyenda de los códigos internos usados, una página de leyenda completa o ninguna? Define el layout de impresión correspondiente.
