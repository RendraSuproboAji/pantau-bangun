import { expect, Page, TestInfo } from '@playwright/test';
import path from 'path';

/** Placeholder foto lapangan agar test deterministik & tidak bergantung jaringan luar. */
const PLACEHOLDER_SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400">
<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#64748b"/><stop offset="1" stop-color="#334155"/></linearGradient></defs>
<rect width="600" height="400" fill="url(#g)"/>
<g fill="#cbd5e1" opacity=".55"><rect x="60" y="240" width="480" height="24"/><rect x="90" y="120" width="22" height="120"/><rect x="290" y="120" width="22" height="120"/><rect x="490" y="120" width="22" height="120"/><rect x="60" y="100" width="480" height="20"/></g>
<text x="300" y="330" font-family="sans-serif" font-size="22" fill="#e2e8f0" text-anchor="middle">Foto lapangan (placeholder E2E)</text></svg>`;

/** Semua request ke host luar dialihkan: gambar -> placeholder, lainnya diblok. */
export async function isolateNetwork(page: Page) {
  await page.route(
    (url) => url.hostname !== 'localhost',
    (route) => {
      const type = route.request().resourceType();
      if (type === 'image') {
        return route.fulfill({ contentType: 'image/svg+xml', body: PLACEHOLDER_SVG });
      }
      return route.abort();
    }
  );
}

export async function gotoLogin(page: Page) {
  await isolateNetwork(page);
  await page.goto('/');
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await expect(page.getByRole('heading', { name: 'PantauBangun' })).toBeVisible();
}

export async function loginAs(
  page: Page,
  role: 'OWNER' | 'MANDOR',
  shortName: string
) {
  await gotoLogin(page);
  if (role === 'MANDOR') {
    await page.getByRole('button', { name: 'Mandor Lapangan' }).click();
  }
  const prefix = role === 'OWNER' ? 'Masuk sebagai ' : 'Buka Dasbor Mandor \\(';
  await page.getByRole('button', { name: new RegExp(prefix + shortName) }).click();
  await expect(page.getByText('Plafon Anggaran RAB Akhir')).toBeVisible();
}

export function nav(page: Page, label: 'Beranda' | 'WBS' | 'Keuangan' | 'Komplain' | 'Aksi' | 'Lapor') {
  return page.locator('nav').getByRole('button', { name: label, exact: false });
}

/** Tidak boleh ada scroll horizontal di layar ponsel (syarat mobile-first). */
export async function expectNoHorizontalScroll(page: Page) {
  const { sw, cw } = await page.evaluate(() => ({
    sw: document.documentElement.scrollWidth,
    cw: document.documentElement.clientWidth,
  }));
  expect(sw, `scrollWidth ${sw} > clientWidth ${cw}`).toBeLessThanOrEqual(cw);
}

/**
 * Simpan screenshot dokumentasi. Project `mobile-android` -> docs/screenshots/,
 * project `mobile-small` -> docs/screenshots/small/.
 */
export async function shot(page: Page, testInfo: TestInfo, name: string) {
  const sub = testInfo.project.name === 'mobile-small' ? 'small' : '';
  await page.waitForTimeout(350); // biarkan animasi/transisi selesai
  await page.screenshot({
    path: path.join(__dirname, '..', 'docs', 'screenshots', sub, `${name}.png`),
    animations: 'disabled',
  });
}
