# 🏗️ Pantau Bangun

**Platform Monitoring Progres Pembangunan Rumah Anti-Boncos untuk Pemilik Rumah (*Homeowner*) & Mandor Lapangan**

![Next.js 15](https://img.shields.io/badge/Next.js-15-black?logo=next.js)
![React 19](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript 5.6](https://img.shields.io/badge/TypeScript-5.6-3178C6?logo=typescript&logoColor=white)
![Vitest](https://img.shields.io/badge/Tests-34%2F34%20Passing-22C55E?logo=vitest&logoColor=white)
![E2E Mobile](https://img.shields.io/badge/E2E%20Playwright-34%2F34%20Mobile-2EAD33?logo=playwright&logoColor=white)
![UML 2.0+](https://img.shields.io/badge/UML-2.0%2B%20(14%20Diagrams)-6366F1)

**Pantau Bangun** adalah aplikasi web *mobile-first* berbasis **Next.js 15 + TypeScript** yang dirancang untuk membantu **Pemilik Rumah (*Homeowner*)** mengawasi pembangunan atau renovasi rumah secara transparan, objektif, dan terukur — mengintegrasikan **WBS & AHSP standar SNI/PUPR**, **Inspektur AI Vision (VLM)**, **Early Warning System (EWS) Amortisasi DP**, **Gatekeeper Pembayaran Termin**, serta **Pengunci Dana Retensi 5% berbasis Punch List**.

---

## 📸 Tangkapan Layar Aplikasi

### Alur Pemilik Rumah (*Homeowner*)

| 1. Login & 4 Studi Kasus Persona | 2. Beranda Owner & EWS | 3. Pohon WBS & Opname AHSP |
| :---: | :---: | :---: |
| <img src="docs/screenshots/01-login-personas.png" alt="Login Persona Pantau Bangun" width="260"/> | <img src="docs/screenshots/02-owner-dashboard.png" alt="Dashboard Pemilik Rumah" width="260"/> | <img src="docs/screenshots/03-owner-wbs.png" alt="Struktur WBS dan Opname Task" width="260"/> |
| Pemilihan peran **Pemilik Rumah** atau **Mandor Lapangan** lengkap dengan 4 skenario kasus nyata (*On-Track*, *Cost Overrun*, *Weather Delay*, *Retention Locked*) & panel Admin AI. | Ringkasan **Plafon RAB Akhir**, indikator kesehatan **EWS (`GREEN`/`YELLOW`/`RED`)**, **Daily Story Digest**, serta metrik **Progres Fisik & SPI/CPI**. | Hirarki 7 tahapan WBS (`1.1`–`1.7`) dan 16 item kerja berstandar **AHSP PUPR** lengkap dengan volume BoQ (`m¹`, `m²`, `m³`, `titik`) dan verifikasi klaim opname Mandor. |

### Alur Keuangan, Mandor Lapangan, & AI Vision Inspector

| 4. Keuangan, Termin, & Addendum | 5. Beranda Mandor Lapangan | 6. Opname Volume + AI VLM |
| :---: | :---: | :---: |
| <img src="docs/screenshots/04-owner-finance-termin.png" alt="Serapan Biaya dan Termin" width="260"/> | <img src="docs/screenshots/05-mandor-dashboard.png" alt="Dashboard Mandor Lapangan" width="260"/> | <img src="docs/screenshots/06-mandor-opname-ai.png" alt="Modal Opname AI VLM" width="260"/> |
| Grafik **Serapan Biaya per Tahap WBS** (*Pagu RAB vs Realisasi Kas*), pengelolaan **Termin Pembayaran** (*Bayar Lunas / Tolak*), serta **Addendum / Change Order**. | Ringkasan kehadiran tukang harian (*Batu, Besi, Kayu, Kenek*), kondisi cuaca kerja, stok **Material SOS**, serta akses cepat **Buku Kasbon & Upah Sabtuan**. | Kalkulator opname lapangan berbantuan **AI Vision (OpenRouter Gemini 2.0 Flash)** untuk mendeteksi elemen konstruksi dari foto dan mengestimasi progres serta volume terpasang. |

---

## ✨ Fitur Utama Platform

1. **WBS & AHSP PUPR 2-Tahap (`ConstructionStage` → `StageTask`)**
   - 7 tahapan konstruksi standar (`1.1 Persiapan` hingga `1.7 Finishing`) dengan total bobot terkunci 100%.
   - Alur **Opname Dua-Tahap**: Mandor mengajukan volume terpasang (`PENDING_REVIEW`) dengan bukti foto terkompresi (≤ 300 KB), lalu Homeowner memverifikasi (`VERIFIED`) sebelum masuk ke progres resmi.
2. **AI VLM Construction Inspector (`/api/ai/analyze-progress`)**
   - Menganalisis foto lapangan berdasarkan konteks kode WBS, AHSP, dan volume BoQ menggunakan **OpenRouter (`google/gemini-2.0-flash-001`)** (dilengkapi fallback `DEMO_SIMULATED` bila offline/tanpa API key).
   - Konfigurasi API Key terpusat di **Panel Admin (`AdminSettingsModal`)** agar Mandor dan Homeowner tidak terbebani pengaturan token.
3. **Early Warning System (EWS) dengan Amortisasi DP (`finance-engine.ts`)**
   - Menghitung serapan dana efektif secara adil tanpa *false alarm* saat DP 20% dibayarkan di Hari-1:
     $$\text{Effective Spend} = \text{Non-DP Spend} + \left(\text{DP Total} \times \frac{\text{Physical Progress}}{100}\right)$$
   - Status **GREEN** (gap ≤ 5%), **YELLOW** (gap 5%–15%), dan **RED** (gap > 15% atau ada tahap *over-budget*).
   - **Aturan 2 Foto Material**: Setiap transaksi `MATERIAL` wajib melampirkan **Foto Nota Toko** dan **Foto Material Tiba di Lokasi**.
4. **Gatekeeper Termin & Pengunci Retensi 5% (`gatekeeper.ts`)**
   - Klaim termin otomatis terkunci hingga progres fisik mencapai `requiredPhysicalProgress`.
   - Pencairan **Dana Retensi 5%** otomatis terkunci hingga **BAST-1** ditandatangani, masa pemeliharaan selesai (default 60 hari), dan **0 item Punch List** terbuka.
5. **Katalog Material → Auto-Addendum (`ChangeOrder`)**
   - Jika Homeowner memilih material finishing di atas pagu RAB dasar (`baseAllowancePerUnit`), sistem otomatis menerbitkan dan menerapkan **Change Order**, memperbarui `approvedAddendumAmount`, serta menormalisasi ulang bobot seluruh tahapan ke 100%.
6. **Perangkat Kerja Mandor Lapangan**
   - **Buku Kasbon & Upah Sabtuan** (`WorkerPayrollCard`), **Daily Site Log** cuaca & tally tukang (`DailySiteLogCard`), dan **Permintaan Material Darurat / SOS** (`MaterialRequisitionCard`).

---

## 🏛️ Arsitektur Sistem & Diagram Inti (UML 2.0+)

### 1. Component Diagram (Arsitektur Platform Aktual)

Diagram berikut memperlihatkan hubungan antara antarmuka **React 19 + Recharts**, dua *Route Handler* **Next.js 15 App Router**, empat mesin domain murni (`src/domain`), dan integrasi eksternal **OpenRouter VLM API**.

```mermaid
flowchart LR
    subgraph Client["«component» Browser (React 19 + Recharts)"]
        LoginUI["LoginPage\n(4 Owner & 4 Mandor Personas)"]
        OwnerUI["Owner Workspace\n(DailyStoryDigest, MaterialSelectionSheet,\nSCurveChart, BudgetVsActualChart, KpiMetricsGrid)"]
        MandorUI["Mandor Workspace\n(OpnameCalculatorModal, DailySiteLogCard,\nWorkerPayrollCard, MaterialRequisitionCard)"]
        AdminUI["AdminSettingsModal\n(OpenRouter Key)"]
        ImgComp["image-compressor.ts\n(Target <= 300 KB)"]
    end

    subgraph NextServer["«executionEnvironment» Next.js 15 App Router"]
        ProjAPI["«component»\n/api/projects\n(GET / POST Action Dispatcher)"]
        AI_API["«component»\n/api/ai/analyze-progress\n(VLM QS Inspector)"]

        subgraph DomainLayer["«package» src/domain"]
            ProgEng["progress-engine.ts\n(WBS/AHSP Opname & CO Reweight)"]
            FinEng["finance-engine.ts\n(EWS Amortisasi DP & 2-Photo Rule)"]
            Gate["gatekeeper.ts\n(Termin & Retention Lock)"]
            Templates["templates.ts & scenario-presets.ts"]
        end

        Store[("«storage»\nsrc/lib/store.ts")]
    end

    OpenRouter["«external»\nOpenRouter API\n(gemini-2.0-flash-001)"]

    OwnerUI --> ProjAPI
    MandorUI --> ImgComp --> ProjAPI
    MandorUI --> AI_API
    AdminUI -. "apiKey + model" .-> AI_API

    ProjAPI --> Store
    Store --> ProgEng
    Store --> FinEng
    Store --> Gate
    Store --> Templates

    AI_API -- "HTTPS (Fallback: DEMO_SIMULATED)" --> OpenRouter
```

### 2. Sequence Diagram — Opname WBS Berbantuan AI VLM & Verifikasi Homeowner

Alur interaksi dari pengambilan foto lapangan oleh Mandor, analisis visual oleh AI QS Inspector, pengajuan opname (`PENDING_REVIEW`), hingga verifikasi akhir oleh Homeowner (`VERIFIED`) yang otomatis memperbarui Kurva-S dan kelayakan termin.

```mermaid
sequenceDiagram
    actor Mandor as Mandor Lapangan
    actor Owner as Pemilik Rumah (OWNER)
    participant UI as OpnameCalculatorModal
    participant Comp as image-compressor.ts
    participant AI as POST /api/ai/analyze-progress
    participant OR as OpenRouter (Gemini 2.0 Flash)
    participant API as POST /api/projects
    participant Eng as progress-engine.ts

    Mandor->>+UI: Pilih StageTask (WBS/AHSP) & foto lapangan
    UI->>Comp: validateAndEstimateCompression(fileSize)
    Comp-->>UI: targetKb <= 300 KB

    opt Analisis Otomatis AI VLM
        UI->>+AI: POST (photoUrl, wbsCode, ahspCode, plannedVolume)
        alt API Key tersedia
            AI->>+OR: Vision Prompt Senior QS PUPR
            OR-->>-AI: JSON (detectedElements, estimatedProgress%, estimatedVolume)
        else Tanpa API Key / Fallback
            AI->>AI: DEMO_SIMULATED VLM Engine
        end
        AI-->>-UI: Return hasil inspeksi + reasoning
    end

    Mandor->>UI: Kirim Opname Volume Terpasang
    UI->>+API: POST { type: "SUBMIT_MANDOR_OPNAME" }
    API->>Eng: submitMandorTaskOpname() -> status: PENDING_REVIEW
    API-->>-UI: Return { project, ews, physicalProgress }
    deactivate UI

    Owner->>+API: POST { type: "VERIFY_MANDOR_OPNAME" }
    API->>Eng: verifyMandorTaskOpname() -> status: VERIFIED
    API-->>-Owner: Return { project, ews, physicalProgress }
```

### 3. State Machine Diagram — Gatekeeper Pembayaran Termin & Retensi

```mermaid
stateDiagram-v2
    [*] --> LOCKED : Jadwal Termin Dibuat
    LOCKED --> CLAIMABLE : syncTerminStatuses() [physicalProgress >= required && syaratRetensiTerpenuhi]
    CLAIMABLE --> PENDING_APPROVAL : claimTermin() [by Mandor / Owner]
    PENDING_APPROVAL --> CLAIMABLE : rejectTerminClaim() [by Owner]
    PENDING_APPROVAL --> PAID : approveTerminPayment() [by Owner -> Auto-Catat FinancialTx]
    PAID --> [*]
```

---

## 📚 Indeks Lengkap Dokumentasi UML 2.0+ (14 Diagram + ERD)

Dokumentasi rekayasa perangkat lunak lengkap tersedia di folder [`docs/`](docs/):

| Dokumen | Cakupan Diagram & Spesifikasi |
| --- | --- |
| **[01 - Overview, Use Case, Activity, & Interaction Overview](docs/01-overview-dan-use-case.md)** | Use Case Diagram (16 UC + spesifikasi Pre/Post/Exception), 4 Activity Diagrams (Progres Harian, RAB & Material, Change Order, BAST & Retensi), & Interaction Overview Diagram |
| **[02 - Structural UML 2.0+ Diagrams & ERD](docs/02-structural-diagrams.md)** | 7 Structural Diagrams (Class, Object, Package, Component, Composite Structure, Deployment, Profile) + ERD 16 tabel PostgreSQL (*To-Be* Produksi) |
| **[03 - Behavioral UML 2.0+ Diagrams](docs/03-behavioral-diagrams.md)** | 5 Sequence Diagrams (`loop`, `par`, `opt`, `alt`, `critical`), 2 Communication Diagrams, 5 State Machine Diagrams, Timing Diagram, Kurva-S, & Kurva Realisasi Biaya |
| **[04 - Aturan Bisnis, Formula EVM, & Matriks RBAC](docs/04-aturan-bisnis-dan-metrik.md)** | Formula Progres Tertimbang & EVM (`SPI`/`CPI`), 6 Aturan Bisnis Kunci (`BR-01`–`BR-06`), Matriks RBAC, & Persyaratan Non-Fungsional |
| **[05 - Laporan Validasi terhadap Platform Aktual](docs/05-laporan-validasi-platform.md)** | Audit *Gap Analysis* antara dokumentasi awal dengan kode sumber aktual Next.js 15 + TypeScript (`As-Is` vs `To-Be`) |
| **[06 - Review Ulang, Uji E2E, & Audit Mobile-First](docs/06-review-e2e-mobile-first.md)** | Temuan & perbaikan bug hasil review (Nov 2026), cakupan uji E2E Playwright di 2 profil ponsel (Android 412 px & 375 px), galeri 26 screenshot alur Owner & Mandor, serta daftar celah yang belum ditangani (RBAC server, penyimpanan API key, persistensi). |

---

## 🚀 Cara Menjalankan Aplikasi Secara Lokal

### Prasyarat
- **Node.js 20+** (disarankan Node.js 22) & **npm**

### Instalasi & Menjalankan Server Pengembangan

```bash
# 1. Clone repositori
git clone https://github.com/RendraSuproboAji/pantau-bangun.git
cd pantau-bangun

# 2. Instal dependensi
npm install

# 3. (Opsional) Konfigurasi API Key OpenRouter untuk AI VLM Live
# Bisa juga diatur langsung melalui tombol "Panel Admin & Token AI" di halaman login
export OPENROUTER_API_KEY="sk-or-v1-..."

# 4. Jalankan mode development
npm run dev
```

Aplikasi dapat diakses pada `http://localhost:3000`.

### Pengujian & Build Produksi

```bash
# Jalankan seluruh 34 unit & workflow tests (Vitest)
npm test

# Validasi tipe TypeScript
npx tsc --noEmit

# Build produksi Next.js
npm run build

# Uji end-to-end mobile (Playwright: Pixel 7 & iPhone SE) — butuh build terlebih dulu
# Screenshot hasil uji otomatis tersimpan ke docs/screenshots/ (dan docs/screenshots/small/)
npm run test:e2e
```

Hasil review, cakupan E2E, dan galeri screenshot lengkap: **[docs/06-review-e2e-mobile-first.md](docs/06-review-e2e-mobile-first.md)**.

---

## 📂 Struktur Direktori Proyek

```text
pantau-bangun/
├── docs/                           # Dokumentasi UML 2.0+ lengkap & screenshot
│   ├── screenshots/                # Tangkapan layar aplikasi (hasil uji E2E + small/ 375 px)
│   ├── 01-overview-dan-use-case.md
│   ├── 02-structural-diagrams.md
│   ├── 03-behavioral-diagrams.md
│   ├── 04-aturan-bisnis-dan-metrik.md
│   ├── 05-laporan-validasi-platform.md
│   └── 06-review-e2e-mobile-first.md
├── e2e/                            # Uji end-to-end mobile (Playwright)
├── src/
│   ├── app/
│   │   ├── api/
│   │   │   ├── ai/analyze-progress/route.ts  # AI VLM Construction Inspector (OpenRouter)
│   │   │   └── projects/route.ts             # GET/POST Action Dispatcher
│   │   └── page.tsx                          # Aplikasi utama (Owner & Mandor Workspace)
│   ├── components/
│   │   ├── admin/                  # AdminSettingsModal (Konfigurasi OpenRouter)
│   │   ├── auth/                   # LoginPage (4 Owner & 4 Mandor Personas)
│   │   ├── charts/                 # SCurveChart, BudgetVsActualChart, KpiMetricsGrid
│   │   ├── mandor/                 # OpnameCalculatorModal, DailySiteLogCard, Payroll, SOS
│   │   ├── owner/                  # DailyStoryDigest, MaterialSelectionSheet
│   │   └── ui/                     # SafeImage (gambar dengan fallback)
│   ├── domain/                     # Pure TypeScript Domain Engines (WBS, EWS, Gatekeeper)
│   └── lib/                        # In-memory store & client image compressor (300 KB)
└── tests/                          # 11 test suites (34 tests passing dengan Vitest)
```
