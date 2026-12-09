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
  comision: {
    userId: "20000000-0000-4000-8000-000000000004",
    roles: ["comision"],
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
  "multi-tenant": {
    userId: "20000000-0000-4000-8000-000000000008",
    roles: ["secretaria"],
    profesionalId: null,
  },
  "secretaria-b": {
    userId: "20000000-0000-4000-8000-000000000009",
    roles: ["secretaria"],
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
    id: "40000000-0000-4000-8000-000000000003",
    codigo: "FOTO",
    nombre: "Foto carnet",
    obligatorio: false,
  },
];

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

  const documentos = [
    {
      id: "50000000-0000-4000-8000-000000000001",
      profesionalId: ID_PROFESIONAL_VINCULADO,
      tipoDocumento: TIPOS_DOCUMENTO[0],
      estado: "presentado",
      anio: 2025,
      presentadoEn: "2025-04-02T12:00:00.000Z",
    },
    {
      id: "50000000-0000-4000-8000-000000000002",
      profesionalId: ID_PROFESIONAL_VINCULADO,
      tipoDocumento: TIPOS_DOCUMENTO[1],
      estado: "presentado",
      anio: 2026,
      presentadoEn: "2026-03-10T12:00:00.000Z",
    },
    {
      id: "50000000-0000-4000-8000-000000000003",
      profesionalId: ID_PROFESIONAL_VINCULADO,
      tipoDocumento: TIPOS_DOCUMENTO[2],
      estado: "faltante",
      anio: 2026,
      presentadoEn: null,
    },
  ].map((d) => ({
    ...d,
    tipoDocumento: {
      id: d.tipoDocumento.id,
      codigo: d.tipoDocumento.codigo,
      nombre: d.tipoDocumento.nombre,
    },
  }));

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

  return { profesionales, documentos, credenciales, contadorCredenciales: 100 };
}
