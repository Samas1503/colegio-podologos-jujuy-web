import { defineConfig, devices } from "@playwright/test";

// Los e2e corren contra la API simulada (datos ficticios) y un Next propio en el 3100,
// así no chocan con `npm run dev` (3000) ni con el backend real (3001).
// Configurables por entorno: varias sesiones de desarrollo comparten la misma
// máquina y los puertos fijos chocan entre worktrees. CI usa los valores por defecto.
const PUERTO_WEB = Number(process.env.E2E_PUERTO_WEB ?? 3100);
const PUERTO_API = Number(process.env.E2E_PUERTO_API ?? 3999);
const URL_WEB = `http://127.0.0.1:${PUERTO_WEB}`;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 2 : 4,
  use: {
    baseURL: URL_WEB,
    trace: "retain-on-failure",
    // Opcional: usar un Chromium ya instalado si `npx playwright install` no puede descargar.
    launchOptions: process.env.E2E_CHROMIUM_PATH
      ? { executablePath: process.env.E2E_CHROMIUM_PATH }
      : undefined,
  },
  webServer: [
    {
      command: "node e2e/api-simulada/servidor.mjs",
      url: `http://127.0.0.1:${PUERTO_API}/salud`,
      reuseExistingServer: !process.env.CI,
      env: { PUERTO_API_SIMULADA: String(PUERTO_API), BASE_VERIFICACION: `${URL_WEB}/verificar` },
    },
    {
      command: `npx next dev --port ${PUERTO_WEB} --hostname 127.0.0.1`,
      url: URL_WEB,
      reuseExistingServer: !process.env.CI,
      timeout: 180_000,
      env: {
        NEXT_DIST_DIR: ".next-e2e",
        NEXT_PUBLIC_APP_URL: URL_WEB,
        NEXT_PUBLIC_API_BASE_URL: `http://127.0.0.1:${PUERTO_API}`,
        API_BASE_URL: `http://127.0.0.1:${PUERTO_API}`,
        NEXT_PUBLIC_TENANT_SLUG: "colegio-podologos-jujuy",
        AUTH_PROVEEDOR: "dev",
      },
    },
  ],
  projects: [
    { name: "preparacion", testMatch: /preparacion\.spec\.ts/ },
    { name: "celular", use: { ...devices["Pixel 5"] }, dependencies: ["preparacion"] },
    {
      name: "tablet",
      use: { ...devices["Desktop Chrome"], viewport: { width: 768, height: 1024 } },
      testMatch: /(accesibilidad|responsive)\.spec\.ts/,
      dependencies: ["preparacion"],
    },
    { name: "escritorio", use: { ...devices["Desktop Chrome"] }, dependencies: ["preparacion"] },
  ],
});
