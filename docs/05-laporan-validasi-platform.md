# 05. Laporan Validasi Dokumentasi UML terhadap Platform Aktual Pantau Bangun

Dokumen ini merupakan hasil audit dan validasi kesesuaian (*Gap Analysis*) antara dokumentasi arsitektur **UML 2.0+** (`docs/01` s/d `docs/04`) dengan kode sumber aktual platform **Pantau Bangun** (`Next.js 15 + React 19 + TypeScript 5.6 + Recharts + Vitest`).

---

## 1. Ringkasan Eksekutif Validasi

| Aspek Evaluasi | Status | Ringkasan Temuan |
| --- | :---: | --- |
| **Visi & Konsep Inti Domain** | ✅ **Sesuai** | Konsep monitoring untuk Homeowner, bobot progres, termin berbasis progres fisik, retensi 5% (60 hari), Change Order, dan Punch List selaras dengan platform aktual. |
| **Model Entitas & Enum** | ⚠️ **Perlu Penyelarasan** | Penamaan entitas & enum di kode aktual lebih spesifik mengikuti standar konstruksi Indonesia (WBS/AHSP PUPR, `ConstructionStage`, `StageTask`, `FinancialTx`, `PunchListItem`). |
| **Fitur Unik Platform Aktual** | 🔴 **Belum Tercakup di UML Awal** | 8 fitur kunci yang sudah berjalan di platform (AI VLM Inspector OpenRouter, Opname Volume WBS, Absensi & Kasbon Sabtuan, Material Requisition SOS, Material Selection -> Auto CO, Daily Story Digest, Dual-Photo Material Tx, Kompresor Foto 300 KB) belum ada di diagram awal. |
| **Formula Keuangan & EWS** | ⚠️ **Perlu Penyelarasan** | Platform aktual memakai **EWS Amortisasi DP + Gap Progres** (`finance-engine.ts`), bukan rumus generik EVM SPI/CPI. |
| **Arsitektur & Infrastruktur** | ℹ️ **As-Is (MVP) vs To-Be (Prod)** | MVP aktual berjalan sebagai **Next.js 15 Fullstack Monolith + In-Memory Store + OpenRouter API**. Arsitektur PostgreSQL/S3/Redis/K8s di `02-structural-diagrams.md` valid sebagai **Target Produksi (To-Be)**. |

---

## 2. Pemetaan Detail: Dokumentasi Awal vs Kode Sumber Aktual

### 2.1 Perbandingan Entitas & Enum (`src/domain/types.ts`)

| Dokumentasi Awal (`02-structural`) | Implementasi Aktual (`src/domain/types.ts`) | Status & Catatan Validasi |
| --- | --- | --- |
| `UserRole`: `HOMEOWNER`, `CONTRACTOR`, `INSPECTOR` | `UserRole`: `'OWNER' \| 'MANDOR' \| 'INSPECTOR'` + `AdminSettingsModal` | ⚠️ Sesuaikan penamaan role & tambahkan peran Admin AI Config. |
| `Project` (`baselineBudget`, `revisedBudget`) | `Project` (`contractType`: `'TURNKEY' \| 'COST_PLUS' \| 'HYBRID'`, `initialBudget`, `approvedAddendumAmount`, `dpPercentage`, `retentionPercentage`, `retentionPeriodDays`, `bast1CompletedAt`) | ⚠️ Tambahkan `ContractType` & penamaan field aktual. |
| `Milestone` (1 level) | **`ConstructionStage` (7 Tahapan WBS `1.1`–`1.7`)** + **`StageTask` (16 item WBS & kode `AHSP` PUPR)** dengan `plannedVolume`, `actualVolume`, `uom`, `pendingMandorProgress`, `status`: `'PENDING_REVIEW' \| 'VERIFIED'` | 🔴 **Gap Kritis**: Struktur aktual 2-level (Stage -> Task WBS/AHSP) dengan alur opname volume 2 tahap. |
| `BudgetItem` + `Expense` + `MaterialOrder` | **`FinancialTx`** (`txType`: `'DP' \| 'TERMIN' \| 'MATERIAL' \| 'LABOR' \| 'CASH_ADVANCE'`, `status`: `'PENDING' \| 'APPROVED' \| 'NEEDS_REVISION'`, `receiptPhotoUrl`, `deliveryPhotoUrl`) | ⚠️ Disatukan dalam entitas `FinancialTx` + validasi **wajib 2 foto** khusus `MATERIAL`. |
| `PaymentTermin` (`SCHEDULED`, `PENDING_APPROVAL`, `APPROVED`, `REVISION_NEEDED`, `PAID`) | `PaymentTermin` (`requiredPhysicalProgress`, `percentageOfContract`, `isRetention`, `status`: `'LOCKED' \| 'CLAIMABLE' \| 'PENDING_APPROVAL' \| 'PAID'`) | ⚠️ Sesuaikan state machine termin dengan `gatekeeper.ts`. |
| `IssueSnag` (`OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`) | **`PunchListItem`** (`areaLocation`, `defectPhotoUrl`, `fixedPhotoUrl`, `status`: `'OPEN' \| 'FIXED_BY_CONTRACTOR' \| 'VERIFIED_CLOSED'`) | ⚠️ Sesuaikan nama kelas & 3 status aktual Punch List. |
| `ChangeOrder` (`DRAFT`, `SUBMITTED`, `UNDER_REVIEW`, `APPROVED`, `REJECTED`) | `ChangeOrder` (`stageId`, `costDelta`, `scheduleDaysDelta`, `status`: `'PROPOSED' \| 'APPROVED' \| 'REJECTED'`) | ⚠️ Saat disetujui (`applyApprovedChangeOrder`), bobot `weightPercentage` seluruh stage **otomatis direkalkulasi** agar tetap 100%! |
| *(Belum ada)* | **`WorkerAttendance`** (`TUKANG_BATU`, `TUKANG_BESI`, `TUKANG_KAYU`, `KENEK`, `dailyRate`, `daysWorked`, `kasbonAmount`) | 🔴 **Missing in Docs**: Fitur payroll mingguan & kasbon sabtuan Mandor. |
| *(Belum ada)* | **`DailySiteLog`** (`weather`: `CERAH \| MENDUNG \| HUJAN_RINGAN \| HUJAN_LEBAT`, `weatherDelayHours`, jumlah tukang per keahlian) | 🔴 **Missing in Docs**: Log cuaca & tenaga kerja harian lapangan. |
| *(Belum ada)* | **`MaterialRequisition`** (`urgency`: `HARI_INI \| BESOK_PAGI \| LUSA`, `status`: `PENDING \| APPROVED \| DELIVERED`) | 🔴 **Missing in Docs**: Tiket permintaan material darurat (SOS) dari Mandor. |
| *(Belum ada)* | **`MaterialSelectionItem`** (`LANTAI \| CAT_DINDING \| SANITAIR`, `baseAllowancePerUnit`, `selectedPricePerUnit`, `volume`, `status`: `PENDING \| APPROVED_BY_OWNER`) | 🔴 **Missing in Docs**: Approval di atas *base allowance* **otomatis menghasilkan `ChangeOrder` `APPROVED`**. |
| *(Belum ada)* | **`DailyStory`** (`title`, `narration`, `beforePhotoUrl`, `afterPhotoUrl`, `progressHighlight`) | 🔴 **Missing in Docs**: Ringkasan progres harian visual untuk Homeowner. |

---

### 2.2 Perbandingan Mesin Logika & Aturan Bisnis

| Aturan di Dokumentasi Awal | Implementasi Aktual di Kode Sumber | Validasi |
| --- | --- | --- |
| Formula EVM (`SPI`, `CPI`) di `04-aturan-bisnis` | **`evaluateProjectEws`** (`src/domain/finance-engine.ts`): Menghitung **Amortisasi DP** (`amortizedDp = dpTotal * physicalProgress / 100`), `effectiveSpendAmount = nonDpTotal + amortizedDp`, dan `gapPercentage = effectiveSpendPercentage - physicalProgress`. Status: **GREEN** (`<= 5%`), **YELLOW** (`> 5%`), **RED** (`> 15%` atau ada stage over-budget). | ⚠️ Formula EWS aktual jauh lebih relevan dengan praktik DP konstruksi rumah di Indonesia; dokumentasi wajib disesuaikan. |
| Batas foto lapangan `<= 10 MB` + EXIF GPS | **`validateAndEstimateCompression`** (`src/lib/image-compressor.ts`): Target kompresi klien **`MAX_TARGET_KB = 300 KB`** (`qualityRatio` 0.15–0.92). | ⚠️ Sesuaikan constraint `<<MediaAsset>>` menjadi target kompresi 300 KB. |
| Validasi foto tunggal pada transaksi | **`validateFinancialTxSubmission`** (`src/domain/finance-engine.ts`): Transaksi `MATERIAL` **wajib melampirkan 2 foto**: `receiptPhotoUrl` (Nota Toko) **dan** `deliveryPhotoUrl` (Material Tiba di Lokasi). | 🔴 Tambahkan aturan bisnis wajib 2 foto material. |
| Syarat klaim termin: `Milestone == 100%` | **`canClaimTermin`** (`src/domain/gatekeeper.ts`): Syarat berdasarkan `physicalProgress >= termin.requiredPhysicalProgress`. Untuk termin retensi (`isRetention = true`): wajib **0 Punch List terbuka** (`!== 'VERIFIED_CLOSED'`) **dan** `now >= bast1CompletedAt + retentionPeriodDays`. | ✅ Selaras secara prinsip, perlu dispesifikkan ke ambang `requiredPhysicalProgress` & `bast1CompletedAt`. |
| *(Belum ada)* | **AI VLM Construction Inspector** (`POST /api/ai/analyze-progress`): Mengirim foto lapangan + metadata WBS/AHSP/BoQ ke **OpenRouter API** (`google/gemini-2.0-flash-001`) dengan prompt *Senior Quantity Surveyor PUPR* untuk mengestimasi `%` progres & volume terpasang (dengan fallback `DEMO_SIMULATED`). | 🔴 **Gap Terbesar**: Fitur unggulan AI Vision wajib masuk ke Use Case, Component, Sequence, dan Deployment Diagram. |

---

### 2.3 Perbandingan Arsitektur API & Persistensi

| Komponen | Dokumentasi Awal (Target Produksi / To-Be) | Platform Aktual (MVP / As-Is) |
| --- | --- | --- |
| **Framework** | Generic Web SPA / Mobile + Backend API | **Next.js 15 (App Router) + React 19 + TypeScript 5.6 + Recharts** |
| **API Endpoints** | REST multi-endpoint (`/reports`, `/termins/{id}/approve`, `/issues`, `/change-orders`) | **2 Route Handlers**:<br>1. `GET/POST /api/projects` (Action Dispatcher dengan **18 `ProjectAction` types** di `src/lib/store.ts`)<br>2. `POST /api/ai/analyze-progress` (AI VLM Inspector via OpenRouter) |
| **Persistensi Data** | PostgreSQL (Primary + Replica), S3 Bucket, Redis Queue | **In-Memory Store** (`src/lib/store.ts`) dengan 4 preset skenario (`ON_TRACK`, `COST_OVERRUN`, `WEATHER_DELAY`, `RETENTION_LOCKED`) + `localStorage` untuk konfigurasi OpenRouter Admin. |
| **Testing** | *(Belum disebutkan)* | **Vitest 2.1** (`tests/domain/*`, `tests/api/*`, `tests/ui/*`) |

---

## 3. Diagram UML Tervalidasi (As-Is Platform Aktual)

### 3.1 Component Diagram Aktual (Next.js 15 + Domain Engines + AI VLM Inspector)

```mermaid
flowchart LR
    subgraph Client["«component» Browser (React 19 + Recharts)"]
        LoginUI["LoginPage\n(4 Owner & 4 Mandor Personas)"]
        OwnerUI["Owner Workspace\n(DailyStoryDigest, MaterialSelectionSheet,\nSCurveChart, BudgetVsActualChart, KpiMetricsGrid)"]
        MandorUI["Mandor Workspace\n(OpnameCalculatorModal, DailySiteLogCard,\nWorkerPayrollCard, MaterialRequisitionCard)"]
        AdminUI["AdminSettingsModal\n(OpenRouter Key in localStorage)"]
        ImgComp["image-compressor.ts\n(Target <= 300 KB)"]
    end

    subgraph NextServer["«executionEnvironment» Next.js 15 App Router"]
        ProjAPI["«component»\n/api/projects\n(GET / POST 18 Actions)"]
        AI_API["«component»\n/api/ai/analyze-progress\n(VLM QS Inspector)"]

        subgraph DomainLayer["«package» src/domain"]
            ProgEng["progress-engine.ts\n(WBS/AHSP Opname & CO Reweight)"]
            FinEng["finance-engine.ts\n(EWS DP-Amortization & 2-Photo Rule)"]
            Gate["gatekeeper.ts\n(Termin & Retention Lock)"]
            Templates["templates.ts & scenario-presets.ts"]
        end

        Store[("«storage»\nsrc/lib/store.ts\n(In-Memory State)")]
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

### 3.2 Sequence Diagram Aktual — Opname WBS Berbantuan AI VLM & Verifikasi Owner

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

    Mandor->>+UI: Pilih StageTask (WBS/AHSP) & ambil foto lapangan
    UI->>Comp: validateAndEstimateCompression(fileSize)
    Comp-->>UI: targetKb <= 300 KB

    opt Mandor menekan "Analisis Foto dengan AI"
        UI->>+AI: POST (photoUrl, wbsCode, ahspCode, plannedVolume, apiKey)
        alt API Key tersedia
            AI->>+OR: Chat Completions (Vision Prompt QS PUPR)
            OR-->>-AI: JSON (detectedElements, estimatedProgress%, estimatedVolume)
        else Tanpa API Key / Fallback
            AI->>AI: Jalankan DEMO_SIMULATED VLM Engine
        end
        AI-->>-UI: Return hasil inspeksi AI + reasoning
    end

    Mandor->>UI: Konfirmasi actualVolume & kirim Opname
    UI->>+API: POST { type: "SUBMIT_MANDOR_OPNAME", stageId, taskId, actualVolume, photoUrl }
    API->>Eng: submitMandorTaskOpname() -> status: PENDING_REVIEW
    Eng-->>API: Updated Stage (pendingMandorProgress)
    API-->>-UI: Return { project, ews, physicalProgress }
    deactivate UI

    Owner->>+API: POST { type: "VERIFY_MANDOR_OPNAME", stageId, taskId }
    API->>Eng: verifyMandorTaskOpname() -> status: VERIFIED
    Eng-->>API: Updated Stage (progressPercentage = verifiedPct)
    API-->>-Owner: Return { project, ews, physicalProgress }
```

---

## 4. Rekomendasi Tindak Lanjut

1. **Sinkronisasi Dokumentasi UML (`01` s/d `04`)**: Memperbarui diagram pada `01-overview-dan-use-case.md`, `02-structural-diagrams.md`, `03-behavioral-diagrams.md`, dan `04-aturan-bisnis-dan-metrik.md` agar memakai entitas aktual (`ConstructionStage`, `StageTask` WBS/AHSP, `FinancialTx`, `PunchListItem`, `WorkerAttendance`, `DailySiteLog`, `MaterialRequisition`, `MaterialSelectionItem`, `DailyStory`), rumus **EWS Amortisasi DP**, serta fitur **AI VLM Inspector**.
2. **Pemisahan Eksplisit As-Is vs To-Be**: Menandai diagram infrastruktur PostgreSQL/S3/Redis/K8s serta Document Vault PDF BAST sebagai **Target Arsitektur Produksi (Fase 2 / To-Be)**, sementara arsitektur Next.js + In-Memory Store + OpenRouter sebagai **Implementasi MVP (As-Is)**.
