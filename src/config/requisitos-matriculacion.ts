export type RequisitoMatriculacion = {
  numero: number;
  titulo: string;
  codigoTipoDocumento?: string;
};

/** Requisitos textuales del PDF 2026. Los importes no se publican en el frontend. */
export const REQUISITOS_MATRICULACION: RequisitoMatriculacion[] = [
  { numero: 1, titulo: "Nota solicitando la admisión en el Colegio de Podólogos de Jujuy." },
  {
    numero: 2,
    titulo: "Título habilitante para el ejercicio de la profesión, original y copia autenticada.",
    codigoTipoDocumento: "titulo",
  },
  { numero: 3, titulo: "DNI original y copia.", codigoTipoDocumento: "documento_identidad" },
  { numero: 4, titulo: "Constancia de CUIL/CUIT." },
  {
    numero: 5,
    titulo: "Planilla Prontuarial actualizada, expedida dentro de los últimos seis meses.",
  },
  {
    numero: 6,
    titulo: "Certificado de antecedentes penales: registro nacional de reincidencia.",
    codigoTipoDocumento: "certificado_antecedentes",
  },
  { numero: 7, titulo: "Carnet sanitario vigente." },
  { numero: 8, titulo: "Dos fotos tipo carnet.", codigoTipoDocumento: "foto_carnet" },
  { numero: 9, titulo: "Certificado de residencia expedido por la policía de la provincia." },
  { numero: 10, titulo: "Constituir domicilio laboral." },
  { numero: 11, titulo: "Contrato de alquiler." },
  { numero: 12, titulo: "Constancia de monotributo." },
  { numero: 13, titulo: "Constancia de AFIP." },
  { numero: 14, titulo: "Seguro de mala praxis." },
  { numero: 15, titulo: "Carpeta colgante para fichero." },
];

export const URL_REQUISITOS_PDF = "/documentos/requisitos-matriculacion-2026.pdf";
