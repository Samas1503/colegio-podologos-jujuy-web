import { describe, expect, it } from "vitest";
import type { Formacion, FormacionPublica, PerfilPublico } from "@/lib/api/tipos";
import {
  aPerfilPublico,
  formacionInternaDe,
  formacionUnificada,
  tituloPrincipal,
} from "@/lib/legajos/perfil";

const FORMACION_INTERNA: Formacion = {
  titulos: [
    {
      id: "t1",
      titulo: "Podóloga",
      institucion: "Instituto Ficticio de Podología",
      anio: 2019,
      documentoId: "doc-1",
    },
  ],
  certificaciones: [
    {
      id: "c1",
      nombre: "Especialización en pie diabético",
      institucion: "Universidad Ejemplo",
      fecha: "2022-06-15",
      anio: 2022,
      detalle: "Formación de posgrado ficticia.",
      documentoId: null,
    },
  ],
  cursos: [
    {
      id: "cu1",
      nombre: "Curso de ortesis plantares",
      institucion: "Colegio de Podólogos de la Provincia de Jujuy",
      fecha: "2024-09-20",
      horas: 20,
      documentoId: null,
    },
    {
      id: "cu2",
      nombre: "Bioseguridad en el consultorio",
      institucion: "Asociación Ejemplo",
      fecha: "2023-04-10",
      horas: 8,
      documentoId: "doc-2",
    },
  ],
};

describe("aPerfilPublico", () => {
  it("copia solo los campos públicos y descarta todo lo demás de una respuesta contaminada", () => {
    // Respuesta «contaminada»: la API nunca debería mandar esto, pero si lo hace no se filtra.
    const contaminada = {
      id: "30000000-0000-4000-8000-000000000001",
      nombreCompleto: "Ana Ejemplo",
      fotoUrl: null,
      matricula: "MP-0001",
      estadoHabilitacion: "habilitado",
      especialidades: ["Pie diabético", "Ortesis plantares"],
      formacion: {
        titulos: [
          {
            id: "t1",
            titulo: "Podóloga",
            institucion: "Instituto Ficticio de Podología",
            anio: 2019,
            documentoId: "50000000-0000-4000-8000-000000000001",
            respaldoDocumental: true,
          },
        ],
        certificaciones: [],
        cursos: [],
      },
      dni: "00.000.001",
      fechaNacimiento: "1990-01-01",
      telefono: "+540000000000",
      email: "persona@ejemplo.invalid",
      domicilio: "Calle Ficticia 123, Localidad Ficticia",
      datosPersonales: {
        dni: "00.000.001",
        fechaNacimiento: "1990-01-01",
        telefono: "+540000000000",
        email: "persona@ejemplo.invalid",
        domicilio: "Calle Ficticia 123, Localidad Ficticia",
      },
      lugarAtencion: "Consultorio ficticio, Localidad Ficticia",
      datos: { dni: "00000000", correoElectronico: "persona@ejemplo.invalid" },
      userId: "usuario-interno",
    };

    const perfil = aPerfilPublico(contaminada);
    expect(perfil).not.toBeNull();

    const serializado = JSON.stringify(perfil);
    expect(serializado).not.toContain("00.000.001");
    expect(serializado).not.toContain('"dni"');
    expect(serializado).not.toContain('"datos"');
    expect(serializado).not.toContain("persona@ejemplo.invalid");
    expect(serializado).not.toContain("+540000000000");
    expect(serializado).not.toContain("Calle Ficticia");
    expect(serializado).not.toContain("1990");
    expect(serializado).not.toContain("documentoId");
    expect(serializado).not.toContain("50000000-0000-4000-8000-000000000001");
    expect(serializado).not.toContain("lugarAtencion");
    expect(serializado).not.toContain("Consultorio ficticio");
    expect(serializado).not.toContain("usuario-interno");

    expect(perfil).toEqual({
      id: "30000000-0000-4000-8000-000000000001",
      nombreCompleto: "Ana Ejemplo",
      fotoUrl: null,
      matricula: "MP-0001",
      estadoHabilitacion: "habilitado",
      especialidades: ["Pie diabético", "Ortesis plantares"],
      formacion: {
        titulos: [
          {
            id: "t1",
            titulo: "Podóloga",
            institucion: "Instituto Ficticio de Podología",
            anio: 2019,
            respaldoDocumental: true,
          },
        ],
        certificaciones: [],
        cursos: [],
      },
    } satisfies PerfilPublico);
  });

  it("devuelve null si falta la forma mínima", () => {
    expect(aPerfilPublico(null)).toBeNull();
    expect(aPerfilPublico({})).toBeNull();
    expect(
      aPerfilPublico({ id: "x", nombreCompleto: "Ana Ejemplo", estadoHabilitacion: "habilitado" }),
    ).toBeNull();
    expect(
      aPerfilPublico({
        id: "x",
        nombreCompleto: "Ana Ejemplo",
        matricula: "MP-0001",
        estadoHabilitacion: "inventado",
      }),
    ).toBeNull();
  });

  it("tolera una respuesta sin formación ni especialidades", () => {
    const perfil = aPerfilPublico({
      id: "x",
      nombreCompleto: "Ana Ejemplo",
      matricula: "MP-0001",
      estadoHabilitacion: "pendiente",
    });
    expect(perfil?.especialidades).toEqual([]);
    expect(perfil?.formacion).toEqual({ titulos: [], certificaciones: [], cursos: [] });
  });
});

describe("formacionInternaDe", () => {
  it("agrupa la lista plana del backend por tipo sin perder fecha, horas ni respaldo", () => {
    const formacion = formacionInternaDe([
      {
        id: "f1",
        tipo: "titulo",
        titulo: "Podólogo Universitario",
        institucion: "Universidad Ejemplo",
        fecha: null,
        anio: 2017,
        horas: null,
        detalle: null,
        documentoId: "doc-1",
        tieneRespaldo: true,
      },
      {
        id: "f2",
        tipo: "curso",
        titulo: "Curso de ortesis",
        institucion: "Instituto Ejemplo",
        fecha: "2024-05-20",
        anio: null,
        horas: 20,
        detalle: null,
        documentoId: null,
        tieneRespaldo: false,
      },
      {
        id: "f3",
        tipo: "certificacion",
        titulo: "Certificación en pie diabético",
        institucion: "Asociación Ejemplo",
        fecha: null,
        anio: 2023,
        horas: null,
        detalle: "Detalle ficticio",
        documentoId: "doc-2",
        tieneRespaldo: true,
      },
    ]);

    expect(formacion.titulos[0]).toMatchObject({
      titulo: "Podólogo Universitario",
      anio: 2017,
      documentoId: "doc-1",
    });
    expect(formacion.cursos[0]).toMatchObject({
      nombre: "Curso de ortesis",
      fecha: "2024-05-20",
      horas: 20,
      documentoId: null,
    });
    expect(formacion.certificaciones[0]).toMatchObject({
      nombre: "Certificación en pie diabético",
      anio: 2023,
      detalle: "Detalle ficticio",
      documentoId: "doc-2",
    });
  });
});

describe("formacionUnificada", () => {
  it("ordena por fecha descendente, con el año cuando no hay fecha exacta", () => {
    const items = formacionUnificada(FORMACION_INTERNA);
    expect(items.map((i) => i.titulo)).toEqual([
      "Curso de ortesis plantares", // 2024-09
      "Bioseguridad en el consultorio", // 2023-04
      "Especialización en pie diabético", // 2022-06
      "Podóloga", // 2019
    ]);
  });

  it("marca el respaldo desde documentoId en la formación interna, sin exponer el id", () => {
    const items = formacionUnificada(FORMACION_INTERNA);
    const porTitulo = Object.fromEntries(items.map((i) => [i.titulo, i]));
    expect(porTitulo["Podóloga"].respaldoDocumental).toBe(true);
    expect(porTitulo["Bioseguridad en el consultorio"].respaldoDocumental).toBe(true);
    expect(porTitulo["Curso de ortesis plantares"].respaldoDocumental).toBe(false);
    expect(JSON.stringify(items)).not.toContain("documentoId");
    expect(JSON.stringify(items)).not.toContain("doc-1");
  });

  it("acepta la formación pública con respaldoDocumental booleano", () => {
    const publica: FormacionPublica = {
      titulos: [
        {
          id: "t1",
          titulo: "Podóloga",
          institucion: "Instituto Ficticio",
          anio: 2019,
          respaldoDocumental: true,
        },
      ],
      certificaciones: [],
      cursos: [],
    };
    const items = formacionUnificada(publica);
    expect(items).toHaveLength(1);
    expect(items[0]).toMatchObject({ tipo: "titulo", respaldoDocumental: true });
  });

  it("asigna el tipo correcto y conserva horas y detalle", () => {
    const items = formacionUnificada(FORMACION_INTERNA);
    const porTipo = items.map((i) => i.tipo);
    expect(porTipo).toContain("titulo");
    expect(porTipo).toContain("certificacion");
    expect(porTipo).toContain("curso");
    const curso = items.find((i) => i.titulo === "Curso de ortesis plantares");
    expect(curso?.horas).toBe(20);
    const cert = items.find((i) => i.tipo === "certificacion");
    expect(cert?.detalle).toBe("Formación de posgrado ficticia.");
  });

  it("los ítems sin fecha van al final y el orden es estable a igual fecha", () => {
    const formacion: Formacion = {
      titulos: [
        { id: "t1", titulo: "Título sin año", institucion: "A", anio: null, documentoId: null },
      ],
      certificaciones: [
        {
          id: "c1",
          nombre: "Certificación sin fecha",
          institucion: "B",
          fecha: null,
          anio: null,
          detalle: null,
          documentoId: null,
        },
      ],
      cursos: [
        {
          id: "cu1",
          nombre: "Curso con fecha",
          institucion: "C",
          fecha: "2020-01-10",
          horas: null,
          documentoId: null,
        },
      ],
    };
    const items = formacionUnificada(formacion);
    expect(items.map((i) => i.titulo)).toEqual([
      "Curso con fecha",
      // Estable a igual clave (sin fecha): primero títulos, después certificaciones.
      "Título sin año",
      "Certificación sin fecha",
    ]);
  });
});

describe("tituloPrincipal", () => {
  const titulo = (t: string, anio: number | null) => ({
    id: t,
    titulo: t,
    institucion: "Institución",
    anio,
    documentoId: null,
  });

  it("elige el título de año más antiguo y deja al final los que no tienen año", () => {
    expect(
      tituloPrincipal({
        cursos: [],
        certificaciones: [],
        titulos: [
          titulo("Especialización", 2020),
          titulo("Sin año", null),
          titulo("Podólogo", 2012),
        ],
      }),
    ).toBe("Podólogo");
  });

  it("sin títulos devuelve null", () => {
    expect(tituloPrincipal({ cursos: [], certificaciones: [], titulos: [] })).toBeNull();
    expect(tituloPrincipal(null)).toBeNull();
  });
});
