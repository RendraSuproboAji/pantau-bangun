import { defineConfig, devices } from '@playwright/test';

/**
 * E2E mobile-first PantauBangun.
 * Jalankan: npm run build && npm run test:e2e
 * State proyek disimpan in-memory di server, jadi test dijalankan serial (1 worker).
 */
const PORT = Number(process.env.E2E_PORT || 3100);

export default defineConfig({
  testDir: './e2e',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 60_000,
  reporter: [['list'], ['html', { open: 'never', outputFolder: 'playwright-report' }]],
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'off',
    locale: 'id-ID',
    timezoneId: 'Asia/Jakarta',
  },
  projects: [
    // Ponsel Android kelas menengah (412 x 915) — target utama & sumber screenshot dokumentasi
    { name: 'mobile-android', use: { ...devices['Pixel 7'] } },
    // Layar terkecil yang umum dipakai (375 x 667, iPhone SE) — uji kepadatan layout
    { name: 'mobile-small', use: { ...devices['iPhone SE'], browserName: 'chromium' } },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}/api/projects`,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
