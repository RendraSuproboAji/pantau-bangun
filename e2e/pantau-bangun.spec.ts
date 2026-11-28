import { test, expect } from '@playwright/test';
import {
  expectNoHorizontalScroll,
  gotoLogin,
  loginAs,
  nav,
  shot,
} from './helpers';

/**
 * Skenario end-to-end PantauBangun (mobile-first).
 * Setiap login memanggil SWITCH_SCENARIO sehingga data demo di-reset ke preset persona.
 */

test.describe('01 · Login & pemilihan persona', () => {
  test('halaman login tampil rapi di ponsel untuk kedua peran', async ({ page }, ti) => {
    await gotoLogin(page);
    await expectNoHorizontalScroll(page);
    await expect(page.getByRole('button', { name: /Masuk sebagai/ })).toHaveCount(4);
    await shot(page, ti, '01-login-pemilik');

    await page.getByRole('button', { name: 'Mandor Lapangan' }).click();
    await expect(page.getByRole('button', { name: /Buka Dasbor Mandor/ })).toHaveCount(4);
    await expectNoHorizontalScroll(page);
    await shot(page, ti, '02-login-mandor');
  });

  test('sesi tersimpan setelah reload dan bisa Ganti Akun', async ({ page }) => {
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await page.reload();
    await expect(page.getByText('Rumah Pertama Pak Dedy - Grand Galaxy City')).toBeVisible();
    await page.getByRole('button', { name: 'Ganti Akun' }).click();
    await expect(page.getByRole('button', { name: /Masuk sebagai/ }).first()).toBeVisible();
  });

  test('nama proyek konsisten dengan persona yang dipilih', async ({ page }) => {
    await loginAs(page, 'OWNER', 'Ibu Susi');
    await expect(page.locator('h1')).toContainText('Ibu Susi');
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await expect(page.locator('h1')).toContainText('Pak Dedy');
  });
});

test.describe('02 · Pemilik Rumah (Owner)', () => {
  test('beranda: ringkasan EWS, KPI, Kurva-S, dan pintasan', async ({ page }, ti) => {
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await expect(page.getByText('EWS: GREEN')).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, ti, '03-owner-beranda');

    await page.getByText('Tugas & Verifikasi Menunggu').scrollIntoViewIfNeeded();
    await page.waitForTimeout(1200);
    await shot(page, ti, '04-owner-beranda-tugas');

    // Bottom nav: target sentuh minimal 44px (pedoman HIG/Material)
    for (const label of ['Beranda', 'WBS', 'Keuangan', 'Komplain'] as const) {
      const box = await nav(page, label).boundingBox();
      expect(box!.height).toBeGreaterThanOrEqual(44);
    }
  });

  test('verifikasi opname WBS menaikkan progres fisik', async ({ page }, ti) => {
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await page.getByRole('button', { name: /Opname WBS menunggu cek Owner/ }).click();
    const approve = page.getByRole('button', { name: /Setujui Opname \(50%\)/ });
    await expect(approve).toBeVisible();
    await expectNoHorizontalScroll(page);
    await approve.scrollIntoViewIfNeeded();
    await shot(page, ti, '05-owner-wbs-verifikasi');

    await approve.click();
    await expect(approve).toHaveCount(0);
    await expect(page.getByRole('button', { name: 'Dicek (0)' })).toBeVisible();
    await page.getByRole('button', { name: 'Semua' }).click();
    await page.evaluate(() => window.scrollTo(0, 0));
    // 20% + (50% × bobot task 1.3.1) — progres harus naik dari 20%
    const progressText = await page.getByText(/^\d+(\.\d+)?%$/).first().textContent();
    expect(parseFloat(progressText!)).toBeGreaterThan(20);
    await shot(page, ti, '06-owner-wbs-setelah-verifikasi');
  });

  test('katalog material dapat dibuka dari tab WBS', async ({ page }, ti) => {
    await loginAs(page, 'OWNER', 'Ibu Susi');
    await nav(page, 'WBS').click();
    await page.getByRole('button', { name: /Katalog Material/ }).click();
    await expectNoHorizontalScroll(page);
    await shot(page, ti, '07-owner-katalog-material');
  });

  test('keuangan: setujui nota material, lihat termin & upah', async ({ page }, ti) => {
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await nav(page, 'Keuangan').click();
    await page.waitForTimeout(1500); // animasi grafik batang
    await expectNoHorizontalScroll(page);
    await shot(page, ti, '08-owner-keuangan-grafik');

    const pendingCard = page.locator('div.rounded-2xl', { hasText: 'Kayu Kaso 4x6' });
    await pendingCard.scrollIntoViewIfNeeded();
    await shot(page, ti, '09-owner-keuangan-nota');
    await pendingCard.getByRole('button', { name: 'Setujui' }).click();
    await expect(pendingCard).toContainText('APPROVED');

    await page.getByRole('button', { name: /Termin \(/ }).click();
    await expect(page.getByText('Termin 1 - Pondasi & Sloof Selesai')).toBeVisible();
    await page.getByRole('button', { name: /Termin \(/ }).scrollIntoViewIfNeeded();
    await shot(page, ti, '10-owner-termin');

    await page.getByRole('button', { name: /Upah \(/ }).click();
    await expectNoHorizontalScroll(page);
    await page.getByRole('button', { name: /Upah \(/ }).scrollIntoViewIfNeeded();
    await shot(page, ti, '11-owner-upah');
  });

  test('gatekeeper: termin terkunci menolak klaim dengan pesan jelas', async ({ page }, ti) => {
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await nav(page, 'Keuangan').click();
    await page.getByRole('button', { name: /Termin \(/ }).click();
    const t2 = page.locator('div.rounded-2xl', { hasText: 'Termin 2 - Struktur Dak' });
    await t2.getByRole('button', { name: /Uji Klaim/ }).click();
    await expect(page.getByTestId('error-toast')).toContainText(/belum mencapai syarat minimal 50%/);
    await shot(page, ti, '12-owner-termin-ditolak-gatekeeper');
  });

  test('komplain baru tidak bisa ditutup sebelum ada foto perbaikan', async ({ page }, ti) => {
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await nav(page, 'Komplain').click();
    await page.getByPlaceholder(/Temuan cacat/).fill('Keramik kopong area dapur');
    await page.getByPlaceholder(/Lokasi ruang/).fill('Dapur');
    await page.getByRole('button', { name: '+ Komplain' }).click();
    const item = page.locator('div.rounded-xl', { hasText: 'Keramik kopong area dapur' });
    await expect(item).toContainText('OPEN');
    await expect(item.getByText('Menunggu perbaikan')).toBeVisible();
    await expect(item.getByRole('button', { name: 'Verifikasi Selesai' })).toHaveCount(0);
    await expectNoHorizontalScroll(page);
    await shot(page, ti, '13-owner-komplain-baru');
  });

  test('menu Aksi (tombol tengah) membuka bottom sheet', async ({ page }, ti) => {
    await loginAs(page, 'OWNER', 'Pak Dedy');
    await nav(page, 'Aksi').click();
    await expect(page.getByText('Pilih tindakan cepat Pemilik Rumah:')).toBeVisible();
    await shot(page, ti, '14-owner-aksi-cepat');
  });
});

test.describe('03 · Mandor Lapangan', () => {
  test('beranda mandor & menu lapor', async ({ page }, ti) => {
    await loginAs(page, 'MANDOR', 'Pak Wardi');
    await expect(page.getByText('Mandor Lapangan', { exact: false }).first()).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, ti, '20-mandor-beranda');

    await nav(page, 'Lapor').click();
    await expect(page.getByText('Pilih jenis pelaporan lapangan hari ini:')).toBeVisible();
    await shot(page, ti, '21-mandor-menu-lapor');
  });

  test('catat nota material: validasi 2 foto wajib lalu terkirim', async ({ page }, ti) => {
    await loginAs(page, 'MANDOR', 'Pak Wardi');
    await nav(page, 'Lapor').click();
    await page.getByRole('button', { name: /Catat Belanja Material/ }).click();
    await page.getByPlaceholder('Contoh: 50 Sak Semen & Pasir').fill('50 Sak Semen Gresik');
    await page.getByPlaceholder('3500000').fill('3500000');
    await page.getByRole('button', { name: 'Kirim Pengeluaran Material' }).click();
    // Tanpa foto -> server menolak, modal tetap terbuka dan banner error muncul
    const toast = page.getByTestId('error-toast');
    await expect(toast).toBeVisible();
    await expect(toast).toContainText(/foto/i);
    // Toast harus berada di atas overlay modal (benar-benar bisa disentuh)
    await toast.getByRole('button', { name: 'Tutup pesan' }).click({ trial: true });
    await shot(page, ti, '22-mandor-nota-validasi');

    const photoInputs = page.getByPlaceholder('https://...');
    await photoInputs.nth(0).fill('https://img.test/nota-semen.webp');
    await photoInputs.nth(1).fill('https://img.test/semen-tiba.webp');
    await shot(page, ti, '23-mandor-nota-form');
    await page.getByRole('button', { name: 'Kirim Pengeluaran Material' }).click();
    const card = page.locator('div.rounded-2xl', { hasText: '50 Sak Semen Gresik' });
    await expect(card).toContainText('PENDING');
  });

  test('opname fisik dengan AI (mode simulasi) dikirim untuk dicek owner', async ({ page }, ti) => {
    await loginAs(page, 'MANDOR', 'Pak Wardi');
    await nav(page, 'Lapor').click();
    await page.getByRole('button', { name: /Lapor Opname Fisik Proyek/ }).click();
    await page.getByRole('button', { name: /Hitung Otomatis Pakai AI/ }).click();
    await expect(page.getByText(/Rekomendasi AI:/)).toBeVisible({ timeout: 15_000 });
    await shot(page, ti, '24-mandor-opname-ai');
    const submit = page.getByRole('button', { name: /Kirim Laporan Progres/ });
    await submit.scrollIntoViewIfNeeded();
    await shot(page, ti, '25-mandor-opname-kirim');
    await submit.click();
    await expect(submit).toHaveCount(0);
    const { project } = await (await page.request.get('/api/projects')).json();
    const pending = project.stages.flatMap((s: { tasks: { status: string }[] }) => s.tasks)
      .filter((t: { status: string }) => t.status === 'PENDING_REVIEW');
    expect(pending.length).toBeGreaterThanOrEqual(1);
  });

  test('log harian cuaca & presensi tersimpan', async ({ page }, ti) => {
    await loginAs(page, 'MANDOR', 'Pak Wardi');
    await page.getByRole('button', { name: 'Update Log & Tally' }).click();
    await page.getByPlaceholder(/Tulis atau rekam aktivitas/).fill('Pemasangan bekisting kolom lantai 2');
    await shot(page, ti, '26-mandor-log-harian');
    await page.getByRole('button', { name: 'Simpan Log Lapangan' }).click();
    await expect(page.getByRole('button', { name: 'Simpan Log Lapangan' })).toHaveCount(0);
    const { project } = await (await page.request.get('/api/projects')).json();
    expect(project.siteLogs[0].quickNote).toBe('Pemasangan bekisting kolom lantai 2');
  });

  test('permintaan material SOS terkirim ke pemilik', async ({ page }, ti) => {
    await loginAs(page, 'MANDOR', 'Pak Wardi');
    await page.getByRole('button', { name: '+ Ajukan Material SOS' }).click();
    await page.getByRole('button', { name: '+ Order' }).click();
    await page.getByPlaceholder('Misal: Semen Gresik 40kg').fill('Pasir Lumajang');
    await page.getByRole('button', { name: '🚨 Hari Ini' }).click();
    await shot(page, ti, '27-mandor-material-sos');
    await page.getByRole('button', { name: 'Kirim ke Pemilik' }).click();
    await expect(page.getByPlaceholder('Misal: Semen Gresik 40kg')).toHaveCount(0);
    const { project } = await (await page.request.get('/api/projects')).json();
    expect(project.materialRequisitions[0]).toMatchObject({
      materialName: 'Pasir Lumajang',
      urgency: 'HARI_INI',
      status: 'PENDING',
    });
  });
});

test.describe('04 · Alur lintas peran (closed-loop)', () => {
  test('komplain: owner buat → mandor perbaiki → owner tutup', async ({ page }, ti) => {
    // Persona Pak Adrian: proyek serah terima dengan punch list aktif
    await loginAs(page, 'OWNER', 'Pak Adrian');
    await nav(page, 'Komplain').click();
    await shot(page, ti, '30-owner-retensi-punchlist');

    // Mandor (skenario sama) mengunggah perbaikan — tanpa reset skenario,
    // jadi login mandor via localStorage agar state server tetap.
    await page.evaluate(() =>
      localStorage.setItem(
        'pantaubangun_user_session',
        JSON.stringify({
          role: 'MANDOR',
          personaId: 'mandor-maryadi',
          scenarioId: 'RETENTION_LOCKED',
          personaName: 'Pak Maryadi',
        })
      )
    );
    await page.reload();
    await nav(page, 'Komplain').click();
    const fixBtn = page.getByRole('button', { name: 'Upload Perbaikan' }).first();
    await expect(fixBtn).toBeVisible();
    await shot(page, ti, '31-mandor-upload-perbaikan');
    await fixBtn.click();
    await expect(page.getByText('FIXED_BY_CONTRACTOR').first()).toBeVisible();

    await page.evaluate(() =>
      localStorage.setItem(
        'pantaubangun_user_session',
        JSON.stringify({
          role: 'OWNER',
          personaId: 'owner-adrian',
          scenarioId: 'RETENTION_LOCKED',
          personaName: 'Pak Adrian Soebroto',
        })
      )
    );
    await page.reload();
    await nav(page, 'Komplain').click();
    const verify = page.getByRole('button', { name: 'Verifikasi Selesai' }).first();
    await expect(verify).toBeVisible();
    await expect(page.getByText('Lihat foto perbaikan').first()).toBeVisible();
    await shot(page, ti, '32-owner-verifikasi-perbaikan');
    const before = await page.getByText('VERIFIED_CLOSED').count();
    await verify.click();
    await expect(page.getByText('VERIFIED_CLOSED')).toHaveCount(before + 1);
  });
});

test.describe('05 · Panel Admin', () => {
  test('panel admin token AI dapat dibuka & ditutup', async ({ page }, ti) => {
    await gotoLogin(page);
    await page.getByRole('button', { name: /Panel Admin & Token AI/ }).click();
    await expect(page.getByRole('button', { name: /Simpan Pengaturan/ })).toBeVisible();
    await expectNoHorizontalScroll(page);
    await shot(page, ti, '40-admin-panel');
    await page.getByRole('button', { name: 'Tutup', exact: true }).click();
    await expect(page.getByRole('button', { name: /Simpan Pengaturan/ })).toHaveCount(0);
  });
});
