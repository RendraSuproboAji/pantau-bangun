# 06 — Review Ulang, Uji End-to-End, & Audit Mobile-First

> Tanggal review: 28 November 2026 · Basis kode: Next.js 15 + React 19 + TypeScript · Target utama: ponsel (Android 412 px & layar kecil 375 px)

Dokumen ini merangkum hasil review ulang aplikasi **PantauBangun**, perbaikan yang dilakukan, cakupan uji end-to-end (E2E) di perangkat mobile, galeri screenshot, dan daftar celah yang **belum** ditangani.

---

## 1. Ringkasan Hasil

| Pemeriksaan | Hasil |
| --- | --- |
| Unit & integration test (Vitest) | ✅ **34/34 lulus** (30 lama + 4 baru untuk guard hasil review) |
| Type check (`tsc --noEmit`) | ✅ Bersih |
| Production build (`next build`) | ✅ Sukses — halaman utama 270 kB First Load JS |
| E2E Playwright — Android (Pixel 7, 412×915) | ✅ **17/17 lulus** |
| E2E Playwright — layar kecil (iPhone SE, 375×667) | ✅ **17/17 lulus** |
| Scroll horizontal di semua layar utama | ✅ Tidak ada (diuji otomatis di tiap tab) |
| Tinggi target sentuh bottom nav | ✅ ≥ 44 px (diuji otomatis) |

---

## 2. Temuan & Perbaikan

### 2.1 Bug yang diperbaiki

| # | Area | Temuan | Dampak | Perbaikan |
| --- | --- | --- | --- | --- |
| B1 | Styling / mobile | Tailwind dimuat dari **CDN runtime** (`cdn.tailwindcss.com`) — skrip khusus *development*, bukan untuk produksi. | Halaman tampil polos tanpa gaya saat CDN lambat/terblokir/offline (umum di sinyal lapangan); tambahan skrip besar + kompilasi CSS berjalan di perangkat pengguna. | Tailwind 3.4 dipasang lokal via PostCSS (`tailwind.config.js`, `postcss.config.js`, `src/app/globals.css`). CSS kini di-*bundle* & di-*purge* saat build. |
| B2 | Konsistensi data | Login sebagai **Pak Dedy** menampilkan proyek "Rumah Tinggal **Pak Hendra** - Grand Galaxy City"; login **Ibu Susi** menampilkan "Ibu **Sheila**". | Pemilik melihat nama proyek orang lain — membingungkan & merusak kepercayaan. | Nama proyek preset diselaraskan dengan persona (`src/domain/scenario-presets.ts`). Diuji E2E. |
| B3 | Aturan bisnis (closed-loop Punch List) | Pemilik bisa menekan **"Verifikasi Selesai"** pada komplain berstatus `OPEN` — menutup komplain **tanpa foto perbaikan**. Melanggar BR snag list (dok. 04). | Dana retensi bisa terbuka padahal cacat belum diperbaiki. | Server menolak `VERIFY_PUNCH_ITEM` bila status ≠ `FIXED_BY_CONTRACTOR` atau foto perbaikan kosong. UI menampilkan label "Menunggu perbaikan" + tautan "Lihat foto perbaikan". |
| B4 | Validasi input | `RECORD_WORKER_KASBON` menerima nominal 0/negatif; `UPDATE_WORKER_ATTENDANCE` menerima hari kerja negatif / > 31. | Data upah & kasbon bisa korup. | Validasi di `src/lib/store.ts` + unit test `tests/api/review-guards.test.ts`. |
| B5 | UX mobile | Banner error dirender di bawah konten utama, **tertutup modal/bottom sheet**. Contoh: mandor menekan "Kirim Pengeluaran Material" tanpa foto → tidak ada umpan balik yang terlihat. | Pengguna mengira tombol tidak berfungsi. | Error kini berupa **toast melayang** (`role="alert"`) di atas bottom nav & modal, memperhitungkan *safe-area*. |
| B6 | Teks rusak (mojibake) | Karakter rusak seperti `Ââ€  Termin`, `â€¢`, `ðŸ’¡`, `ðŸ—ï¸` di tab Keuangan & halaman login. | Tampilan tidak profesional. | Dikoreksi ke `📑`, `•`, `💡`, `🏗️`, `⚙️`. |
| B7 | Gambar gagal dimuat | Avatar persona & foto *Daily Digest* menampilkan ikon rusak + alt-text yang meluber keluar kotak saat gambar gagal dimuat. | Tata letak kartu rusak saat sinyal lemah. | Komponen baru `SafeImage` (lazy-load, decode async, fallback inisial/gradasi). |
| B8 | Grafik Keuangan | Judul "Serapan Biaya" menampilkan 32,5% sementara kartu ringkasan menampilkan "Serapan Dana 16,5%" — dua definisi berbeda dengan label mirip; badge "Terpakai" pecah baris; label sumbu terpotong di tengah kata. | Pemilik bingung angka mana yang benar. | Judul diganti "Kas Keluar per Tahap WBS" + keterangan "termasuk DP & termin"; badge `nowrap`; label sumbu diberi elipsis. |
| B9 | UX Termin | Tombol klaim termin `LOCKED` tampil sama mencoloknya dengan termin yang `CLAIMABLE`. | Ajakan bertindak yang menyesatkan. | Termin terkunci tampil sebagai tombol sekunder "🔒 Uji Klaim". |
| B10 | Mobile polish | Tombol "+ Order" pecah 2 baris; tombol tutup modal hanya ikon tanpa label aksesibilitas; tidak ada `viewport-fit`/`theme-color`; tidak ada perlindungan *zoom* otomatis iOS saat fokus input. | Kenyamanan & aksesibilitas. | `whitespace-nowrap`, `aria-label`, `export const viewport` (device-width, `viewport-fit=cover`, `themeColor`), bottom nav `pb-safe`, input ≥ 16 px di layar ≤ 640 px. |

### 2.2 Celah yang BELUM ditangani (rekomendasi)

| Prioritas | Celah | Rekomendasi |
| --- | --- | --- |
| 🔴 Tinggi | **Tidak ada autentikasi & RBAC di server.** Peran (Owner/Mandor) hanya disimpan di `localStorage`; endpoint `POST /api/projects` menerima aksi apa pun (mis. mandor/anonim bisa `APPROVE_TERMIN`). | Tambah autentikasi (mis. NextAuth/Supabase Auth) dan cek peran per aksi di server sesuai matriks RBAC dok. 04. |
| 🔴 Tinggi | **Panel Admin tanpa login** dapat dibuka dari halaman login; **API key OpenRouter disimpan di `localStorage`** dan dikirim dari browser. | Simpan key hanya di env server (`OPENROUTER_API_KEY`), lindungi panel admin dengan autentikasi. |
| 🟠 Sedang | **State in-memory & global**: semua pengguna berbagi satu proyek, dan data hilang saat server restart. | Persistensi ke PostgreSQL sesuai ERD dok. 02. |
| 🟠 Sedang | **"Foto" berupa input URL teks**, bukan kamera/galeri. Utilitas `src/lib/image-compressor.ts` belum dipakai di UI. Tombol "Upload Perbaikan" mengirim URL contoh tetap. | Gunakan `<input type="file" accept="image/*" capture="environment">` + kompresi sebelum unggah ke object storage. |
| 🟡 Rendah | Status mentah (`APPROVED`, `FIXED_BY_CONTRACTOR`, `PENDING_APPROVAL`) tampil ke pengguna. | Petakan ke label Bahasa Indonesia + chip warna. |
| 🟡 Rendah | Banyak teks 10–11 px. | Naikkan minimum ke 12 px untuk teks isi. |
| 🟡 Rendah | Belum ada PWA (manifest, ikon, mode offline). | Tambah `app/manifest.ts` & service worker agar bisa dipasang di layar utama ponsel. |

---

## 3. Cakupan Uji End-to-End

Lokasi: `e2e/pantau-bangun.spec.ts` · Konfigurasi: `playwright.config.ts`

Setiap test dijalankan di **2 profil ponsel**: `mobile-android` (Pixel 7) dan `mobile-small` (iPhone SE). Semua request ke host luar diisolasi (gambar diganti placeholder) agar hasil deterministik tanpa internet.

| Kelompok | Skenario | Yang diverifikasi |
| --- | --- | --- |
| 01 Login | Halaman login kedua peran | 4 persona per peran, tanpa scroll horizontal |
| | Sesi tersimpan & Ganti Akun | Reload mempertahankan sesi; logout kembali ke login |
| | Konsistensi nama proyek | Header proyek sesuai persona (regresi B2) |
| 02 Owner | Beranda | EWS, KPI, Kurva-S, target sentuh bottom nav ≥ 44 px |
| | Verifikasi opname WBS | Tombol "Setujui Opname" → antrian kosong, progres fisik > 20% |
| | Katalog material | Tab katalog terbuka tanpa overflow |
| | Keuangan | Setujui nota PENDING → APPROVED; tab Termin & Upah |
| | Gatekeeper termin | Klaim termin terkunci ditolak dengan pesan syarat progres (toast) |
| | Komplain baru | Item OPEN tidak bisa diverifikasi sebelum diperbaiki (regresi B3) |
| | Tombol Aksi tengah | Bottom sheet tindakan cepat |
| 03 Mandor | Beranda & menu Lapor | 4 jenis pelaporan |
| | Nota material | Tanpa foto → toast error terlihat di atas modal (regresi B5); dengan 2 foto → PENDING |
| | Opname + AI (simulasi) | Rekomendasi AI muncul; laporan tersimpan `PENDING_REVIEW` (dicek via API) |
| | Log harian | Catatan tersimpan (dicek via API) |
| | Material SOS | Permintaan "Pasir Lumajang" urgensi HARI_INI tersimpan (dicek via API) |
| 04 Lintas peran | Closed-loop komplain | Owner → Mandor upload perbaikan → Owner verifikasi → `VERIFIED_CLOSED` |
| 05 Admin | Panel token AI | Buka & tutup modal |

### Cara menjalankan

```bash
npm install
npm test                 # unit & integration (Vitest)
npm run build            # wajib sebelum E2E (E2E memakai `next start`)
npm run test:e2e         # Playwright, 2 profil ponsel; screenshot → docs/screenshots/
npx playwright test --project=mobile-android   # hanya profil Android
```

> Catatan: state proyek disimpan in-memory di server, sehingga E2E berjalan serial (1 worker). Screenshot yang dihasilkan ulang berresolusi penuh; versi di repo telah diperkecil ke lebar 640 px.

---

## 4. Galeri Screenshot (Android 412 px)

Versi layar kecil (375 px) tersedia di [`docs/screenshots/small/`](screenshots/small/).

### Login
| Pemilik Rumah | Mandor Lapangan |
| :-: | :-: |
| <img src="screenshots/01-login-pemilik.png" width="280"> | <img src="screenshots/02-login-mandor.png" width="280"> |

### Pemilik Rumah — Beranda & WBS
| Beranda | Kurva-S & tugas | Verifikasi opname | Setelah verifikasi |
| :-: | :-: | :-: | :-: |
| <img src="screenshots/03-owner-beranda.png" width="200"> | <img src="screenshots/04-owner-beranda-tugas.png" width="200"> | <img src="screenshots/05-owner-wbs-verifikasi.png" width="200"> | <img src="screenshots/06-owner-wbs-setelah-verifikasi.png" width="200"> |

### Pemilik Rumah — Katalog & Keuangan
| Katalog material | Grafik kas keluar | Nota material | Termin |
| :-: | :-: | :-: | :-: |
| <img src="screenshots/07-owner-katalog-material.png" width="200"> | <img src="screenshots/08-owner-keuangan-grafik.png" width="200"> | <img src="screenshots/09-owner-keuangan-nota.png" width="200"> | <img src="screenshots/10-owner-termin.png" width="200"> |

| Upah & kasbon | Gatekeeper termin | Komplain baru | Aksi cepat |
| :-: | :-: | :-: | :-: |
| <img src="screenshots/11-owner-upah.png" width="200"> | <img src="screenshots/12-owner-termin-ditolak-gatekeeper.png" width="200"> | <img src="screenshots/13-owner-komplain-baru.png" width="200"> | <img src="screenshots/14-owner-aksi-cepat.png" width="200"> |

### Mandor Lapangan
| Beranda mandor | Menu lapor | Validasi 2 foto | Form nota |
| :-: | :-: | :-: | :-: |
| <img src="screenshots/20-mandor-beranda.png" width="200"> | <img src="screenshots/21-mandor-menu-lapor.png" width="200"> | <img src="screenshots/22-mandor-nota-validasi.png" width="200"> | <img src="screenshots/23-mandor-nota-form.png" width="200"> |

| Opname + AI | Kirim opname | Log harian | Material SOS |
| :-: | :-: | :-: | :-: |
| <img src="screenshots/24-mandor-opname-ai.png" width="200"> | <img src="screenshots/25-mandor-opname-kirim.png" width="200"> | <img src="screenshots/26-mandor-log-harian.png" width="200"> | <img src="screenshots/27-mandor-material-sos.png" width="200"> |

### Alur lintas peran (Punch List & Retensi) + Admin
| Owner: daftar komplain | Mandor: upload perbaikan | Owner: verifikasi | Panel admin |
| :-: | :-: | :-: | :-: |
| <img src="screenshots/30-owner-retensi-punchlist.png" width="200"> | <img src="screenshots/31-mandor-upload-perbaikan.png" width="200"> | <img src="screenshots/32-owner-verifikasi-perbaikan.png" width="200"> | <img src="screenshots/40-admin-panel.png" width="200"> |

---

## 5. Daftar File yang Berubah

| File | Perubahan |
| --- | --- |
| `src/app/layout.tsx`, `src/app/globals.css`, `tailwind.config.js`, `postcss.config.js` | Tailwind lokal, viewport mobile, safe-area, anti-zoom iOS |
| `src/app/page.tsx` | Toast error, status Punch List, tombol termin terkunci, aria-label, perbaikan teks |
| `src/lib/store.ts` | Guard verifikasi komplain, validasi kasbon & presensi |
| `src/domain/scenario-presets.ts` | Nama proyek selaras persona |
| `src/components/ui/SafeImage.tsx` (baru) | Gambar dengan fallback |
| `src/components/auth/LoginPage.tsx`, `owner/*`, `mandor/*`, `admin/*`, `charts/BudgetVsActualChart.tsx` | Mojibake, fallback gambar, label grafik, nowrap, aria-label |
| `tests/api/review-guards.test.ts` (baru) | 4 unit test guard |
| `e2e/*`, `playwright.config.ts` (baru) | Suite E2E mobile + generator screenshot |
