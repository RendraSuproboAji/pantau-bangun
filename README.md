# Pantau Bangun — Dokumentasi Arsitektur & UML 2.0+ Lengkap

**Pantau Bangun** adalah platform digital monitoring progres pembangunan dan renovasi rumah yang dirancang khusus bagi **Homeowner (Pemilik Rumah)**. Sistem ini mengintegrasikan pengendalian **waktu (jadwal & milestone)**, **biaya (RAB, pengeluaran material, termin, & kerja tambah/kurang)**, **mutu (laporan harian berfoto & snag list)**, serta **legalitas/dokumen proyek (gambar kerja, SPK, PBG/IMB, BAST 1 & BAST 2, serta masa retensi)**.

---

## Ruang Lingkup Domain Konstruksi Rumah Tinggal

Dalam praktik pembangunan rumah di Indonesia (baik sistem **Borongan Penuh**, **Borongan Tenaga**, maupun **Swakelola**), Homeowner menghadapi 5 risiko utama yang dijawab langsung oleh arsitektur **Pantau Bangun**:

1. **Ketidaksinkronan Progres Fisik vs Pembayaran**: Diatasi dengan mengunci pengajuan **Pembayaran Termin** pada pencapaian bobot **Milestone** yang diverifikasi melalui **Laporan Harian & Foto Geo-Tagged**.
2. **Pembengkakan Biaya (*Cost Overrun*)**: Diatasi dengan pemantauan **RAB vs Realisasi**, pencatatan **Pengeluaran & Nota Material**, peringatan dini (*overbudget alert* pada 90%), serta indikator **EVM (SPI & CPI)**.
3. **Kerja Tambah/Kurang (*Change Order*) yang Tidak Tercatat**: Diatasi dengan alur formal **Change Order** yang menghitung dampak biaya & waktu sebelum disetujui Homeowner.
4. **Cacat Mutu Tersembunyi (*Snag / Defect*)**: Diatasi dengan **Issue / Snag List** *closed-loop* yang hanya bisa ditutup oleh Homeowner setelah verifikasi foto perbaikan.
5. **Risiko Pasca-Selesai (Bocor, Retak, Kelistrikan)**: Diatasi dengan mekanisme **BAST 1 (Serah Terima Sementara)**, **Masa Retensi / Pemeliharaan (30–90 hari)**, dan pencairan dana retensi pada **BAST 2 (Serah Terima Final)**.

---

## Peta Lengkap Dokumentasi (14 Diagram UML 2.0+, ERD, & Aturan Bisnis)

| Dokumen | Cakupan Diagram & Materi |
| --- | --- |
| **[01 - Overview, Use Case, Activity, & Interaction Overview](docs/01-overview-dan-use-case.md)** | • Use Case Diagram (16 Use Case + relasi `<<include>>` / `<<extend>>`)<br>• Spesifikasi Detail Use Case (Pre/Post-Condition, Main & Exception Flow)<br>• 4 Activity Diagrams (Progres Harian, Kontrol RAB, Change Order, BAST & Retensi)<br>• Interaction Overview Diagram lengkap dengan jalur *exception* |
| **[02 - Structural UML 2.0+ Diagrams & ERD](docs/02-structural-diagrams.md)** | • Class Diagram (Entitas Inti, Value Objects, Interfaces, Enumerations)<br>• Object Diagram (*Runtime Snapshot* lengkap dengan Change Order & Dokumen)<br>• Package Diagram (*Modular Clean Architecture* & Bounded Contexts)<br>• Component Diagram (7 Komponen Backend, EVM Engine, Document Vault, Audit)<br>• Composite Structure Diagram (`ProjectMonitoringModule` & `FinancialControlModule`)<br>• Deployment Diagram (Production Cloud, DR/PITR, Image CDN, Observability)<br>• Profile Diagram (Ekstensi Stereotype & Constraints Domain Konstruksi)<br>• Entity Relationship Diagram (ERD — 16 Tabel PostgreSQL Ternormalisasi) |
| **[03 - Behavioral UML 2.0+ Diagrams](docs/03-behavioral-diagrams.md)** | • 5 Sequence Diagrams (Laporan Harian, Termin, Snag List, Change Order, BAST & Retensi)<br>• 2 Communication Diagrams (Evaluasi Progres & Kalkulasi EVM SPI/CPI)<br>• 5 State Machine Diagrams (Project w/ Retention, Milestone, Termin, Issue, Change Order)<br>• Timing Diagram Multi-Lifeline, Kurva-S Progres, & Kurva Realisasi Anggaran |
| **[04 - Aturan Bisnis, Formula EVM, & Matriks RBAC](docs/04-aturan-bisnis-dan-metrik.md)** | • Formula Progres Tertimbang & Earned Value Management (PV, EV, AC, SPI, CPI)<br>• Kebijakan Change Order & Masa Retensi (BAST 1 -> BAST 2)<br>• Matriks Hak Akses (RBAC) Homeowner vs Kontraktor/Mandor vs Pengawas<br>• Persyaratan Non-Fungsional (Keamanan, Audit Trail, Performa, Backup) |
| **[05 - Laporan Validasi terhadap Platform Aktual](docs/05-laporan-validasi-platform.md)** | • Audit & Gap Analysis terhadap kode sumber aktual Next.js 15 + TypeScript (`src/`)<br>• Pemetaan entitas aktual (WBS/AHSP, AI VLM Inspector, EWS Amortisasi DP, Payroll, SOS Material)<br>• Component & Sequence Diagram tervalidasi (*As-Is* MVP vs *To-Be* Produksi) |
| **[06 - Review Ulang, Uji E2E, & Audit Mobile-First](docs/06-review-e2e-mobile-first.md)** | • Temuan & perbaikan bug hasil review (Nov 2026)<br>• Cakupan uji E2E Playwright di 2 profil ponsel (Android 412 px & 375 px)<br>• Galeri screenshot seluruh alur Owner & Mandor<br>• Daftar celah yang belum ditangani (RBAC server, penyimpanan API key, persistensi) |

---

## Menjalankan Aplikasi & Pengujian

```bash
npm install
npm run dev          # http://localhost:3000 — buka di ponsel / mode perangkat DevTools
npm test             # unit & integration test (Vitest)
npm run build        # build produksi
npm run test:e2e     # E2E Playwright mobile (butuh build), screenshot → docs/screenshots/
```

<p align="center">
  <img src="docs/screenshots/01-login-pemilik.png" width="200">
  <img src="docs/screenshots/03-owner-beranda.png" width="200">
  <img src="docs/screenshots/20-mandor-beranda.png" width="200">
</p>

---

## Ringkasan Aktor Sistem

| Aktor | Tipe | Peran & Tanggung Jawab |
| --- | --- | --- |
| **Homeowner (Pemilik Rumah)** | Aktor Utama | Pemilik proyek dan pengambil keputusan tertinggi: menyusun/meninjau proyek, RAB, jadwal, mengawasi progres harian, mencatat belanja material, membuka/memverifikasi kendala, serta menyetujui termin, Change Order, dan BAST. |
| **Kontraktor / Mandor** | Kolaborator (Opsional) | Pelaksana lapangan dengan akses terbatas yang diundang Homeowner untuk mengirim laporan harian berfoto, menindaklanjuti kendala, mengajukan Change Order, dan mengajukan pencairan termin. |
| **Pengawas / Arsitek (Inspector)** | Kolaborator (Opsional) | Pihak independen (jika digunakan) untuk membantu memverifikasi kualitas teknis di lapangan sebelum Homeowner memberikan persetujuan akhir. |
| **External Systems** | Aktor Sistem | Object Storage (S3), Notification Gateway (FCM/Email/WhatsApp), dan PDF/Document Engine. |
