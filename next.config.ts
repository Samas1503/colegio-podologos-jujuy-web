import type { NextConfig } from "next";

const esDesarrollo = process.env.NODE_ENV === "development";

function origen(url: string | undefined) {
  try {
    return url ? new URL(url).origin : null;
  } catch {
    return null;
  }
}

// La verificación del QR llama a la API desde el navegador (P-42): su origen va en connect-src.
const origenApi = origen(process.env.NEXT_PUBLIC_API_BASE_URL) ?? "http://localhost:3001";

const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${esDesarrollo ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  `connect-src 'self' ${origenApi}${esDesarrollo ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(esDesarrollo ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const cabecerasDeSeguridad = [
  { key: "Content-Security-Policy", value: csp },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
];

const sinIndexar = [{ key: "X-Robots-Tag", value: "noindex, nofollow" }];

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // Solo desarrollo: la preview proxifía localhost con un puerto efímero en 127.0.0.1.
      // Next no documenta comodines de puerto; en IPv4 el puerto queda dentro del último
      // segmento, así que `127.0.0.*` cubre cualquier preview loopback sin afectar producción.
      allowedOrigins: esDesarrollo ? ["127.0.0.*"] : [],
    },
    // En e2e no se valida la navegación instantánea: en `next dev` corre en cada carga de
    // página, suma renders al servidor y en CI hace que las esperas de carga venzan.
    // Ninguna ruta exporta `instant`, así que `manual-warning` la apaga solo acá.
    ...(process.env.NEXT_DIST_DIR === ".next-e2e"
      ? { instantInsights: { validationLevel: "manual-warning" as const } }
      : {}),
  },
  cacheComponents: true,
  partialPrefetching: true,
  // Los e2e usan otro directorio para no chocar con `npm run dev` en el puerto 3000.
  distDir: process.env.NEXT_DIST_DIR || ".next",
  // Playwright abre 127.0.0.1 y el servidor de desarrollo anuncia localhost.
  allowedDevOrigins: ["127.0.0.1"],
  // En e2e el indicador de devtools queda oculto: su portal tapa botones del pie del
  // formulario en viewport de celular e intercepta los clicks de Playwright. En desarrollo va
  // abajo a la derecha para no tapar el bloque de sesión de la barra lateral.
  devIndicators: process.env.NEXT_DIST_DIR === ".next-e2e" ? false : { position: "bottom-right" },
  poweredByHeader: false,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  async headers() {
    return [
      { source: "/:path*", headers: cabecerasDeSeguridad },
      { source: "/panel/:path*", headers: sinIndexar },
      { source: "/profesional/:path*", headers: sinIndexar },
      { source: "/ingresar", headers: sinIndexar },
      {
        source: "/verificar/:token",
        headers: [...sinIndexar, { key: "Referrer-Policy", value: "no-referrer" }],
      },
    ];
  },
};

export default nextConfig;
