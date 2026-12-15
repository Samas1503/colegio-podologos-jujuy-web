# Wireframes

Dibujos de baja fidelidad para las pantallas principales. No son el diseño final. Los nombres son ficticios.

## Inicio

```text
┌─────────────────────────────┐
│ LEY 5784/13                 │
│ Colegio de Podólogos de     │
│ la Provincia de Jujuy       │
│ [ Profesionales habilitados ]│
│ [ Verificar matrícula      ]│
│ [ Reservar turno           ]│
├─────────────────────────────┤
│ Título grande               │
│ Una frase de qué se puede   │
│ hacer hoy.                  │
│ [ Ver habilitados ]         │
│ [ Verificar matrícula ]     │
│ [ Reservar un turno ]       │
├─────────────────────────────┤
│ Cursos · Eventos            │
│ Autoridades · Legislación   │
└─────────────────────────────┘
```

## Padrón público

```text
┌─────────────────────────────┐
│ Profesionales habilitados   │
│ Buscar por nombre o         │
│ matrícula                   │
│ [ Ana Ejemplo    MP-0000 ]  │
│ [ Lic. en Podología      ]  │
│ [ Leo Ejemplo    MP 0001 ]  │
└─────────────────────────────┘
```

Solo habilitados. Sin teléfono, sin dirección, sin documentos.

## Verificar matrícula

```text
┌─────────────────────────────┐
│ Verificación de matrícula   │
│ Ana Ejemplo                 │
│ Matrícula MP-0000           │
│ ┌─────────────────────────┐ │
│ │ HABILITADO              │ │
│ │ en el Colegio de        │ │
│ │ Podólogos de Jujuy      │ │
│ └─────────────────────────┘ │
│ Nada más.                   │
└─────────────────────────────┘
```

La entrada alcanzable por QR es `/verificar/[token]`, con token opaco. `/verificar` no es entrada manual: explica que la credencial se verifica con el QR. Si el token es inválido o la credencial fue dada de baja, la pantalla dice que no puede confirmarse y no muestra datos de la persona. Mientras la API no esté conectada, la pantalla dice que no consultó el servicio. No muestra «habilitado» de mentira.

## Reserva de turno

El recorrido completo está en [ux-reserva-de-turnos.md](ux-reserva-de-turnos.md).

## Agenda del día

```text
escritorio
┌──────────┬──────────────────────────┐
│ Agenda   │ Agenda — martes 9        │
│ Profes.  │ Act. 09:00               │
│ Horarios │ 09:00 Ana  Libre         │
│ Avisos   │ 09:30 Leo  Reservado     │
└──────────┴──────────────────────────┘

teléfono del profesional
┌─────────────────────────────┐
│ Hoy                         │
│ 09:30 · Reservado           │
│ Leo Ejemplo                 │
│ 10:00 · Confirmado          │
│ Ana Ejemplo                 │
└─────────────────────────────┘
```

## Legajo y credencial

```text
legajo, solo con sesión
┌─────────────────────────────┐
│ Lic. Ana Ejemplo            │
│ Matrícula MP-0000           │
│ Habilitado                  │
│ Documentación               │
│ [x] Título                  │
│ [ ] Prontuario de este año  │
└─────────────────────────────┘

credencial impresa, 85 × 55 mm
┌─────────────────────────────┐
│ verde oscuro                │
│ COLEGIO DE PODÓLOGOS        │
│ DE LA PROVINCIA DE JUJUY    │
│ Ley 5784/13     [Credencial]│
│ foto          Nombre        │
│               Título        │
│ MP-0000                     │
│ Emitida dd/mm/aaaa          │
│ línea oro                   │
└─────────────────────────────┘
```

El frente no lleva estado impreso ni palabra equivalente, ni DNI ni vencimiento. El dorso lleva la acreditación en tres frases, el QR con token opaco, «Verificación de matrícula» y la firma de la presidencia. El estado vigente solo se consulta en la verificación. La versión vertical apila foto, nombre y matrícula, y en la otra cara el texto y el QR; si se imprime desde el sistema y con qué medidas es la [pregunta 41](preguntas-abiertas.md). Esas piezas ya están diseñadas; este esquema solo fija qué bloques tiene que respetar la pantalla.

## Ficha gráfica

```text
┌─────────────────────────────┐
│ Paciente (foto y teléfono)  │
│ [ silueta pie izquierdo ]   │
│ [ silueta pie derecho   ]   │
│ Zona marcada: sin definir   │
│ Nota de la consulta         │
│ [ Guardar ]                 │
└─────────────────────────────┘
```

La silueta y las zonas se definen con los profesionales. No se inventa una nomenclatura clínica en el código antes de eso.

## Solicitud de matriculación

```text
┌─────────────────────────────┐
│ Solicitud de matriculación  │
│ Para recién egresados       │
│ Nombre y apellido           │
│ Documento                   │
│ Correo y teléfono           │
│ Título y universidad        │
│ [ Adjuntar respaldo ]       │
│ [ Enviar solicitud ]        │
│ Aviso: el Colegio revisa    │
│ cada solicitud.             │
└─────────────────────────────┘
```

Pública, sin cuenta. De a un paso por pantalla en el teléfono, como la reserva. Al enviar, muestra el número de seguimiento y qué pasa después. La lista exacta de documentos queda en PA-3.17.

## Panel de inicio

```text
┌─────────────────────────────┐
│ Inicio del panel            │
│ ┌───────┐ ┌───────┐         │
│ │  30   │ │  24   │         │
│ │registr│ │habilit│         │
│ └───────┘ └───────┘         │
│ ┌───────┐                   │
│ │   6   │ pendientes        │
│ └───────┘                   │
│ Documentación faltante      │
│ · Ana Ejemplo — 2 documentos│
│ · Leo Ejemplo — 1 documento │
└─────────────────────────────┘
```

Los números del dibujo son ficticios. Presidencia y secretaría. Cada tarjeta enlaza a la vista filtrada correspondiente. Tesorería: pendiente en PA-1.15.

## Documentación del legajo

```text
┌─────────────────────────────┐
│ Documentación de Ana E.     │
│ ✓ Título — aprobado         │
│ ⚠ Prontuario — observado    │
│   «Falta la firma, vuelva   │
│   a presentarlo»            │
│ ✗ Foto — rechazada          │
│ ○ Certificado — sin presentar│
│ [ Presentar documento ]     │
└─────────────────────────────┘
```

Estados: presentado, aprobado, observado, rechazado y sin presentar. El profesional ve el mismo estado en `/profesional/mi-documentacion` y puede corregir lo observado o rechazado. Observar y rechazar siempre muestran el motivo.

## Quejas y sugerencias

```text
┌─────────────────────────────┐
│ Quejas y sugerencias        │
│ (solo directivos)           │
│ ┌─────────────────────────┐ │
│ │ «Tema de la sugerencia» │ │
│ │ recibida el dd/mm/aaaa  │ │
│ │ estado: nueva           │ │
│ │ [ Ver ] [ Responder ]   │ │
│ └─────────────────────────┘ │
└─────────────────────────────┘
```

Nunca hay exposición pública. El profesional ve las suyas en `/profesional/sugerencias` con su estado y la respuesta cuando exista.
