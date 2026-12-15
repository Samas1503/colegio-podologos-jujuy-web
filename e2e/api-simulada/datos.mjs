// Datos 100 % ficticios para los e2e. Nunca copiar acá datos de planillas reales.
// Claves y UUID de usuarios iguales al plan del backend (§5) para que los tests se parezcan al seed.

export const TENANT = {
  id: "10000000-0000-4000-8000-000000000001",
  slug: "colegio-podologos-jujuy",
  nombre: "Colegio de Podólogos de la Provincia de Jujuy",
};

/** Profesional vinculado al usuario `profesional`. */
export const ID_PROFESIONAL_VINCULADO = "30000000-0000-4000-8000-000000000001";
/** Legajo cuya ficha responde 500 para probar el estado de error. */
export const ID_PROFESIONAL_CON_ERROR = "30000000-0000-4000-8000-000000000500";
/** Legajo sin credencial vigente. */
/** El legajo 6 está no habilitado y tiene credencial vigente (TOKEN_NO_HABILITADO). */
export const ID_PROFESIONAL_NO_HABILITADO = "30000000-0000-4000-8000-000000000006";
export const ID_PROFESIONAL_SIN_CREDENCIAL = "30000000-0000-4000-8000-000000000002";
/** Archivos del legajo de Ana Ejemplo (foto + documentos simulados). */
export const ID_ARCHIVO_FOTO = "90000000-0000-4000-8000-000000000001";
export const ID_ARCHIVO_TITULO = "90000000-0000-4000-8000-000000000002";
/** Contenido publicado de cada tipo y un borrador (no visible en público). */
export const ID_CONTENIDO_AUTORIDAD = "80000000-0000-4000-8000-000000000001";
export const ID_CONTENIDO_LEGISLACION = "80000000-0000-4000-8000-000000000002";
export const ID_CURSO_ABIERTO = "80000000-0000-4000-8000-000000000003";
/** Curso vigente sin portada (muestra la ilustrada de marca). */
export const ID_CURSO_TALLER = "80000000-0000-4000-8000-000000000004";
export const ID_CURSO_TERMINADO = "80000000-0000-4000-8000-000000000005";
export const ID_EVENTO = "80000000-0000-4000-8000-000000000006";
export const ID_CONTENIDO_BORRADOR = "80000000-0000-4000-8000-000000000007";
/** Búsqueda que hace fallar el listado con 500. */
export const Q_CON_ERROR = "falla";

/** Tokens de verificación (43 caracteres base64url, como los del backend). */
export const TOKEN_HABILITADO = "tokenHabilitadoDePrueba00000000000000000001";
export const TOKEN_NO_HABILITADO = "tokenNoHabilitadoDePrueba000000000000000002";
export const TOKEN_LIMITE = "tokenQueSuperaElLimiteDePrueba0000000000429";

export const USUARIOS = {
  presidencia: {
    userId: "20000000-0000-4000-8000-000000000001",
    roles: ["presidencia"],
    profesionalId: null,
  },
  secretaria: {
    userId: "20000000-0000-4000-8000-000000000002",
    roles: ["secretaria"],
    profesionalId: null,
  },
  tesoreria: {
    userId: "20000000-0000-4000-8000-000000000003",
    roles: ["tesoreria"],
    profesionalId: null,
  },
  profesional: {
    userId: "20000000-0000-4000-8000-000000000005",
    roles: ["profesional"],
    profesionalId: ID_PROFESIONAL_VINCULADO,
  },
  "profesional-sin-legajo": {
    userId: "20000000-0000-4000-8000-000000000006",
    roles: ["profesional"],
    profesionalId: null,
  },
  paciente: {
    userId: "20000000-0000-4000-8000-000000000007",
    roles: ["paciente"],
    profesionalId: null,
  },
  "administrador-institucion": {
    userId: "20000000-0000-4000-8000-000000000010",
    roles: ["administrador_institucion"],
    profesionalId: null,
  },
};

const NOMBRES = [
  "Ana",
  "Bruno",
  "Carla",
  "Diego",
  "Elena",
  "Federico",
  "Gabriela",
  "Hugo",
  "Inés",
  "Julián",
];
const APELLIDOS = ["Ejemplo", "Ficticio", "Prueba", "Muestra", "Modelo", "Simulado"];
const ESTADOS = ["habilitado", "habilitado", "no_habilitado", "pendiente"];

export const TIPOS_DOCUMENTO = [
  {
    id: "40000000-0000-4000-8000-000000000001",
    codigo: "TITULO",
    nombre: "Copia del título",
    obligatorio: true,
  },
  {
    id: "40000000-0000-4000-8000-000000000002",
    codigo: "SEGURO",
    nombre: "Seguro de mala praxis",
    obligatorio: true,
  },
  {
    id: "40000000-0000-4000-8000-000000000004",
    codigo: "DNI",
    nombre: "DNI original y copia",
    obligatorio: true,
  },
  {
    id: "40000000-0000-4000-8000-000000000003",
    codigo: "FOTO",
    nombre: "Foto carnet",
    obligatorio: false,
  },
];

export const ID_TIPO_DNI = "40000000-0000-4000-8000-000000000004";
export const ID_TIPO_TITULO = "40000000-0000-4000-8000-000000000001";
export const ID_TIPO_SEGURO = "40000000-0000-4000-8000-000000000002";

function idProfesional(n) {
  return `30000000-0000-4000-8000-${String(n).padStart(12, "0")}`;
}

/** Estado inicial. `crearEstado()` devuelve una copia nueva para poder reiniciar. */
export function crearEstado() {
  const profesionales = [];
  for (let n = 1; n <= 60; n++) {
    const nombreCompleto =
      n === 1
        ? "Ana Ejemplo"
        : `${NOMBRES[n % NOMBRES.length]} ${APELLIDOS[n % APELLIDOS.length]} ${n}`;
    profesionales.push({
      id: idProfesional(n),
      nombreCompleto,
      matricula: `MP-${String(n).padStart(4, "0")}`,
      estadoHabilitacion: n === 1 ? "habilitado" : ESTADOS[n % ESTADOS.length],
      datos:
        n === 1
          ? {
              fechaDeIngreso: "2020-03-01",
              titulo_profesional: "Podólogo",
              dni: "00000000",
              correoElectronico: "persona@ejemplo.invalid",
              telefono: "+540000000000",
              observaciones: null,
              especialidades: ["Pie diabético", "Ortesis"],
              domicilio: { localidad: "Localidad Ficticia", codigoPostal: "0000" },
              aceptaTurnosEnLinea: true,
              _origen: "planilla-ficticia",
            }
          : { fechaDeIngreso: "2021-01-15", observaciones: "" },
      userId: n === 1 ? USUARIOS.profesional.userId : null,
      creadoEn: "2026-01-10T13:00:00.000Z",
      actualizadoEn: "2026-11-20T15:30:00.000Z",
    });
  }
  profesionales.push({
    id: ID_PROFESIONAL_CON_ERROR,
    nombreCompleto: "Zoe Error Simulado",
    matricula: "MP-0500",
    estadoHabilitacion: "pendiente",
    datos: {},
    userId: null,
    creadoEn: "2026-01-10T13:00:00.000Z",
    actualizadoEn: "2026-01-10T13:00:00.000Z",
  });

  // Circuito de la reunión 2026-12-13: sin filas «faltante» (se derivan) y con
  // respaldo digital, motivo y fecha de revisión. Ana Ejemplo cubre todo el circuito:
  // título aprobado con respaldo, DNI observado para re-presentar y seguro en revisión.
  // La emisión de su credencial queda bloqueada hasta aprobar los dos obligatorios.
  const documentos = [
    {
      id: "50000000-0000-4000-8000-000000000001",
      profesionalId: ID_PROFESIONAL_VINCULADO,
      tipoDocumento: TIPOS_DOCUMENTO[0],
      estado: "aprobado",
      anio: 2025,
      presentadoEn: "2025-04-02T12:00:00.000Z",
      archivoId: "90000000-0000-4000-8000-000000000002",
      motivoRevision: null,
      revisadoEn: "2025-04-05T12:00:00.000Z",
    },
    {
      id: "50000000-0000-4000-8000-000000000002",
      profesionalId: ID_PROFESIONAL_VINCULADO,
      tipoDocumento: TIPOS_DOCUMENTO[1],
      estado: "presentado",
      anio: 2026,
      presentadoEn: "2026-03-10T12:00:00.000Z",
      archivoId: "90000000-0000-4000-8000-000000000003",
      motivoRevision: null,
      revisadoEn: null,
    },
    {
      id: "50000000-0000-4000-8000-000000000003",
      profesionalId: ID_PROFESIONAL_VINCULADO,
      tipoDocumento: TIPOS_DOCUMENTO[2],
      estado: "observado",
      anio: 2026,
      presentadoEn: "2026-03-11T12:00:00.000Z",
      archivoId: null,
      motivoRevision: "La imagen está borrosa, súbala de nuevo.",
      revisadoEn: "2026-03-12T12:00:00.000Z",
    },
    // Un documento rechazado de otro profesional, para las situaciones derivadas.
    {
      id: "50000000-0000-4000-8000-000000000004",
      profesionalId: idProfesional(3),
      tipoDocumento: TIPOS_DOCUMENTO[2],
      estado: "rechazado",
      anio: 2026,
      presentadoEn: "2026-03-01T12:00:00.000Z",
      archivoId: null,
      motivoRevision: "El documento no es legible.",
      revisadoEn: "2026-03-02T12:00:00.000Z",
    },
  ]
    .map((d) => ({
      ...d,
      tipoDocumento: {
        id: d.tipoDocumento.id,
        codigo: d.tipoDocumento.codigo,
        nombre: d.tipoDocumento.nombre,
      },
    }))
    .concat(
      // El resto de los legajos ficticios tiene los tres obligatorios aprobados, así la
      // emisión de credencial de los tests no se bloquea. Quedan incompletos a propósito:
      // el 1 (circuito completo de Ana), el 2 (todo sin presentar y no habilitado, para
      // la bandeja y su filtro) y el 3 (con un rechazado, para el bloqueo de emisión).
      profesionales
        .filter((p) => {
          const n = Number(p.matricula.replace("MP-", ""));
          return p.id !== ID_PROFESIONAL_CON_ERROR && n >= 2 && n <= 60 && n !== 2 && n !== 3;
        })
        .flatMap((p) => {
          const n = Number(p.matricula.replace("MP-", ""));
          return [TIPOS_DOCUMENTO[0], TIPOS_DOCUMENTO[1], TIPOS_DOCUMENTO[2]].map(
            (tipo, indiceTipo) => ({
              id: `50000000-0000-4000-a000-${String(n * 10 + indiceTipo).padStart(12, "0")}`,
              profesionalId: p.id,
              tipoDocumento: { id: tipo.id, codigo: tipo.codigo, nombre: tipo.nombre },
              estado: "aprobado",
              anio: 2025,
              presentadoEn: "2025-02-01T12:00:00.000Z",
              archivoId: null,
              motivoRevision: null,
              revisadoEn: "2025-02-05T12:00:00.000Z",
            }),
          );
        }),
    );

  // Credenciales vigentes por profesionalId. El token solo aparece al final de urlVerificacion.
  const credenciales = new Map([
    [
      ID_PROFESIONAL_VINCULADO,
      {
        id: "60000000-0000-4000-8000-000000000001",
        emitidaEn: "2026-02-01T13:00:00.000Z",
        token: TOKEN_HABILITADO,
      },
    ],
    [
      idProfesional(6),
      {
        id: "60000000-0000-4000-8000-000000000006",
        emitidaEn: "2026-02-01T13:00:00.000Z",
        token: TOKEN_NO_HABILITADO,
      },
    ],
  ]);

  // Adenda de campos del legajo (provisional): datos personales evidentemente falsos.
  for (const p of profesionales) {
    const n = Number(p.id.slice(-3));
    const [nombre, ...resto] = p.nombreCompleto.split(" ");
    Object.assign(p, {
      nombre,
      apellido: resto.join(" "),
      fechaAltaMatricula: "2020-03-01",
      fotoUrl: null,
      especialidades: n === 1 ? ["Pie diabético", "Ortesis plantares"] : [],
      lugarAtencion: n === 1 ? "Consultorio ficticio, Localidad Ficticia" : null,
      datosPersonales: {
        dni: `00.000.${String(n).padStart(3, "0")}`,
        fechaNacimiento: "1990-01-01",
        telefono: "+540000000000",
        email: "persona@ejemplo.invalid",
        domicilio: "Calle Ficticia 123, Localidad Ficticia",
      },
    });
  }

  // Lista plana por ítem con el enum de la reunión (especializacion, diploma, curso,
  // otro) y estado de validación. Ana: especialización y diploma validados contra
  // el título aprobado; un curso validable con respaldo aprobado y otro sin respaldo.
  const formacionItem = (n, profesionalId, tipo, titulo, extra = {}) => ({
    id: `70000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    profesionalId,
    tipo,
    titulo,
    institucion: "Institución Ejemplo",
    fecha: null,
    anio: null,
    horas: null,
    detalle: null,
    documentoId: null,
    tieneRespaldo: false,
    estadoValidacion: "pendiente",
    validadaEn: null,
    ...extra,
  });
  const formacion = new Map([
    [
      ID_PROFESIONAL_VINCULADO,
      [
        formacionItem(
          1,
          ID_PROFESIONAL_VINCULADO,
          "especializacion",
          "Especialización en pie diabético",
          {
            institucion: "Universidad Ejemplo",
            fecha: "2022-06-15",
            detalle: "Formación de posgrado ficticia.",
            documentoId: "50000000-0000-4000-8000-000000000001",
            tieneRespaldo: true,
            estadoValidacion: "validada",
            validadaEn: "2026-03-15T12:00:00.000Z",
          },
        ),
        formacionItem(2, ID_PROFESIONAL_VINCULADO, "diploma", "Podóloga", {
          institucion: "Instituto Ficticio de Podología",
          anio: 2019,
          documentoId: "50000000-0000-4000-8000-000000000001",
          tieneRespaldo: true,
          estadoValidacion: "validada",
          validadaEn: "2026-03-15T12:00:00.000Z",
        }),
        formacionItem(3, ID_PROFESIONAL_VINCULADO, "curso", "Curso de ortesis plantares", {
          institucion: "Colegio de Podólogos de la Provincia de Jujuy",
          fecha: "2024-09-20",
          horas: 20,
          documentoId: "50000000-0000-4000-8000-000000000001",
          tieneRespaldo: true,
        }),
        formacionItem(4, ID_PROFESIONAL_VINCULADO, "curso", "Bioseguridad en el consultorio", {
          institucion: "Asociación Ejemplo",
          fecha: "2023-04-10",
          horas: 8,
        }),
      ],
    ],
  ]);

  const ahora = Date.now();
  const dias = (d) => new Date(ahora + d * 86400000).toISOString();
  const contenido = (n, tipo, titulo, extra = {}) => ({
    id: `80000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    tipo,
    titulo,
    cuerpo: null,
    inicio: null,
    fin: null,
    abiertoOtrasProvincias: false,
    publicado: true,
    // Portada (imagen más reciente vinculada al contenido): solo cursos y eventos.
    portada: null,
    creadoEn: "2026-11-01T12:00:00.000Z",
    actualizadoEn: "2026-11-01T12:00:00.000Z",
    eliminadoEn: null,
    ...extra,
  });
  const contenidos = [
    contenido(1, "autoridad", "Comisión directiva", {
      cuerpo:
        "## Presidencia\n\nNombre a confirmar (dato ficticio).\n\n## Secretaría\n\nNombre a confirmar (dato ficticio).",
    }),
    contenido(2, "legislacion", "Ley 5784/18 del ejercicio de la podología", {
      cuerpo: "Texto de ejemplo. [Fuente oficial](https://ejemplo.invalid/ley-5784)",
    }),
    contenido(3, "curso", "Curso de pie diabético", {
      cuerpo: "Curso **ficticio** de actualización.",
      inicio: dias(10),
      fin: dias(12),
      abiertoOtrasProvincias: true,
      portada: {
        archivoId: "90000000-0000-4000-8000-000000000103",
        urlContenido: "/v1/archivos/90000000-0000-4000-8000-000000000103/contenido",
      },
    }),
    contenido(4, "curso", "Taller de ortesis", { inicio: dias(30), fin: dias(30) }),
    contenido(5, "curso", "Curso terminado de prueba", { inicio: dias(-60), fin: dias(-58) }),
    contenido(6, "evento", "Jornada provincial de podología", {
      cuerpo: "Evento ficticio. Lugar: Salón Ejemplo.",
      inicio: dias(20),
      fin: dias(20),
      abiertoOtrasProvincias: true,
      portada: {
        archivoId: "90000000-0000-4000-8000-000000000106",
        urlContenido: "/v1/archivos/90000000-0000-4000-8000-000000000106/contenido",
      },
    }),
    contenido(7, "curso", "Borrador sin publicar", { publicado: false }),
  ];

  // Archivos vinculados a fichas (metadata simulada; el contenido lo genera el servidor).
  const archivo = (n, contexto, nombreOriginal, mimeType, extra = {}) => ({
    id: `90000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
    contexto,
    entidadTipo: "profesional",
    entidadId: ID_PROFESIONAL_VINCULADO,
    nombreOriginal,
    mimeType,
    extension: nombreOriginal.split(".").pop(),
    tamanoBytes: 2048,
    sha256: `${"a".repeat(63)}${n}`,
    urlContenido: `/v1/archivos/90000000-0000-4000-8000-${String(n).padStart(12, "0")}/contenido`,
    creadoEn: "2026-02-05T13:00:00.000Z",
    actualizadoEn: "2026-02-05T13:00:00.000Z",
    ...extra,
  });
  const archivos = [
    archivo(1, "profesionales/foto", "foto-carnet.png", "image/png"),
    archivo(2, "documentos/legajo", "titulo-podologia.pdf", "application/pdf", {
      tamanoBytes: 1048576,
      creadoEn: "2026-03-01T13:00:00.000Z",
      actualizadoEn: "2026-03-01T13:00:00.000Z",
    }),
    archivo(3, "documentos/legajo", "nota-curso.txt", "text/plain", {
      tamanoBytes: 512,
      creadoEn: "2026-04-15T13:00:00.000Z",
      actualizadoEn: "2026-04-15T13:00:00.000Z",
    }),
    // Portadas de los contenidos 3 (curso) y 6 (evento).
    archivo(103, "contenidos/curso", "portada-curso.png", "image/png", {
      entidadTipo: "contenido",
      entidadId: "80000000-0000-4000-8000-000000000003",
    }),
    archivo(106, "contenidos/evento", "portada-evento.png", "image/png", {
      entidadTipo: "contenido",
      entidadId: "80000000-0000-4000-8000-000000000006",
    }),
  ];

  // Usuarios de la institución para validar registros y asignar roles (ficticios).
  const usuario = (clave, nombreVisible, email, roles, profesionalId = null) => ({
    id: USUARIOS[clave].userId,
    nombreVisible,
    email,
    estadoRegistro: "validado",
    roles,
    profesionalId,
    creadoEn: "2026-01-10T13:00:00.000Z",
  });
  const usuarios = [
    usuario("presidencia", "Presidencia Ejemplo", "presidencia@ejemplo.invalid", ["presidencia"]),
    usuario("secretaria", "Secretaría Ejemplo", "secretaria@ejemplo.invalid", ["secretaria"]),
    usuario("tesoreria", "Tesorería Ejemplo", "tesoreria@ejemplo.invalid", ["tesoreria"]),
    usuario("administrador-institucion", "Administración Ejemplo", "admin@ejemplo.invalid", [
      "administrador_institucion",
    ]),
    usuario(
      "profesional",
      "Ana Ejemplo",
      "persona@ejemplo.invalid",
      ["profesional"],
      ID_PROFESIONAL_VINCULADO,
    ),
    usuario("profesional-sin-legajo", "Bruno Ejemplo", "bruno@ejemplo.invalid", ["profesional"]),
    ...[1, 2, 3].map((n) => ({
      id: `21000000-0000-4000-8000-${String(n).padStart(12, "0")}`,
      nombreVisible: `Registro Pendiente ${n}`,
      email: `pendiente${n}@ejemplo.invalid`,
      estadoRegistro: "pendiente",
      roles: [],
      profesionalId: null,
      creadoEn: "2026-12-01T13:00:00.000Z",
    })),
  ];

  // Solicitudes de matriculación de recién egresados (ficticias), una por estado útil.
  const solicitudesMatriculacion = [
    {
      id: "a0000000-0000-4000-8000-000000000001",
      nombreCompleto: "Egresada Ficticia Nueva",
      email: "egresada@ejemplo.invalid",
      telefono: "+540000000001",
      documentos: [
        { tipo: "titulo", detalle: "Título habilitante original y copia autenticada" },
        { tipo: "diploma", detalle: null },
      ],
      estado: "nueva",
      motivoResolucion: null,
      profesionalId: null,
      creadoEn: "2026-12-10T13:00:00.000Z",
      resueltaEn: null,
    },
    {
      id: "a0000000-0000-4000-8000-000000000002",
      nombreCompleto: "Egresado Ficticio Observado",
      email: "observado@ejemplo.invalid",
      telefono: "+540000000002",
      documentos: [{ tipo: "titulo", detalle: null }],
      estado: "observada",
      motivoResolucion: "Falta acreditar el diploma.",
      profesionalId: null,
      creadoEn: "2026-12-08T13:00:00.000Z",
      resueltaEn: null,
    },
  ];

  // Quejas y sugerencias internas (ficticias), para la bandeja de directivos.
  const sugerencias = [
    {
      id: "b0000000-0000-4000-8000-000000000001",
      tipo: "queja",
      texto: "La última circular llegó fuera de término para renovar la documentación.",
      estado: "nueva",
      autorProfesionalId: ID_PROFESIONAL_VINCULADO,
      respuesta: null,
      creadoEn: "2026-12-11T13:00:00.000Z",
      respondidaEn: null,
    },
    {
      id: "b0000000-0000-4000-8000-000000000002",
      tipo: "sugerencia",
      texto: "Sería útil publicar el calendario de cursos del año completo.",
      estado: "en_revision",
      autorProfesionalId: ID_PROFESIONAL_VINCULADO,
      respuesta: null,
      creadoEn: "2026-12-09T13:00:00.000Z",
      respondidaEn: null,
    },
  ];

  // Actividad reciente del panel (eventos de dominio de la lista blanca de RN-1.22).
  const actividad = [
    {
      tipo: "documento.presentar",
      ocurridoEn: "2026-03-11T12:00:00.000Z",
      profesionalId: ID_PROFESIONAL_VINCULADO,
    },
    {
      tipo: "documento.aprobar",
      ocurridoEn: "2025-04-05T12:00:00.000Z",
      profesionalId: ID_PROFESIONAL_VINCULADO,
    },
    {
      tipo: "credencial.emitir",
      ocurridoEn: "2026-02-01T13:00:00.000Z",
      profesionalId: ID_PROFESIONAL_VINCULADO,
    },
  ];

  return {
    usuarios,
    profesionales,
    documentos,
    credenciales,
    formacion,
    contenidos,
    archivos,
    solicitudesMatriculacion,
    sugerencias,
    actividad,
    contadorCredenciales: 100,
    contadorContenidos: 100,
    contadorArchivos: 100,
    contadorDocumentos: 100,
    contadorSolicitudes: 100,
    contadorSugerencias: 100,
  };
}
