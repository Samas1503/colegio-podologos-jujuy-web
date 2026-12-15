export const SITIO = {
  nombre: "Colegio de Podólogos de la Provincia de Jujuy",
  nombreCorto: "Colegio de Podólogos de Jujuy",
  /**
   * Ley de creación del Colegio. 5784/18 quedó confirmada por el listado oficial del
   * Colegio en la reunión del 2026-12-13; si PA-3.13 la corrige, se cambia solo acá.
   */
  ley: "Ley 5784/18",
  ubicacion: "San Salvador de Jujuy",
  /** Cargo que firma el dorso de la credencial (RN-1.5). */
  firmaCredencial: "Presidencia",
  /** Datos de contacto oficiales publicados por el Colegio. */
  contacto: {
    telefono: "388 3145450",
    email: "colegiodepodologosjujuy@gmail.com",
    direccion: "Saavedra N.º 9 – B° San Pedrito, San Salvador de Jujuy",
  },
} as const;
