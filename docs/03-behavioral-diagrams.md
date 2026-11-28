# 03. Behavioral UML 2.0+ Diagrams

Dokumen ini memodelkan perilaku dinamis sistem **Pantau Bangun** secara menyeluruh menggunakan standar **UML 2.0+ (UML 2.5.1)** — mencakup **5 Sequence Diagrams** (dengan *Combined Fragments*: `loop`, `par`, `opt`, `alt`, `critical`), **2 Communication Diagrams**, **5 State Machine Diagrams** (dengan *Composite State* & *Guard Conditions*), serta **Timing Diagram Multi-Lifeline**, **Kurva-S Progres**, dan **Kurva Realisasi Anggaran**.

---

## 1. Sequence Diagrams

### 1.1 Input & Review Laporan Progres Harian + Foto Geo-Tagged (`loop`, `par`, `opt`)

```mermaid
sequenceDiagram
    actor Pelaksana as Pelaksana / Homeowner
    participant UI as Web/Mobile UI
    participant API as Progress API
    participant S3 as Object Storage (S3)
    participant DB as PostgreSQL
    participant Queue as Redis Event Queue
    participant Notif as Notification & Audit Service

    Pelaksana->>+UI: Isi laporan harian & pilih batch foto lapangan
    UI->>+API: POST /projects/{id}/reports

    loop Untuk setiap foto bukti lapangan
        API->>API: Validasi MIME, ukuran <= 10MB & ekstrak EXIF GPS
        API->>+S3: uploadPhoto(fileBytes)
        S3-->>-API: return fileUrl + thumbnailUrl
    end

    par Persistensi & Kalkulasi Progres
        API->>+DB: INSERT DailyReport & PhotoEvidence
        DB-->>-API: return reportId
    and
        API->>+DB: Recalculate actualProgress & bobot proyek
        DB-->>-API: return updatedProgress
    end

    opt Jika Milestone == 100% dan nol Issue CRITICAL
        API->>+DB: UPDATE PaymentTermin -> PENDING_APPROVAL
        DB-->>-API: return terminId
    end

    API-)Queue: publish(ReportCreatedEvent)
    Queue-)Notif: consume(ReportCreatedEvent)
    activate Notif
    Notif->>DB: INSERT AuditLog & Notification
    Notif-->>Pelaksana: Push / WA / Email Notifikasi terkirim
    deactivate Notif

    API-->>-UI: 201 Created (Detail Laporan + Progres Terbaru)
    UI-->>-Pelaksana: Tampilkan kartu laporan & Kurva-S terbaru
```

**Narasi Penjelasan Sequence 1.1:**
Setiap unggahan foto dalam blok `loop` melewati ekstraksi metadata EXIF (koordinat GPS & waktu pengambilan) sebelum disimpan ke S3. Penyimpanan laporan dan penghitungan progres berjalan paralel (`par`), dan bila syarat kelayakan termin terpenuhi (`opt`), status termin otomatis berpindah ke `PENDING_APPROVAL`. Pengiriman notifikasi dan pencatatan *audit log* diproses asinkron melalui `Redis Event Queue` agar pengalaman pengguna tetap responsif.

---

### 1.2 Pengajuan & Persetujuan Pembayaran Termin (`alt`, `opt`, `critical`)

```mermaid
sequenceDiagram
    actor HO as Homeowner
    participant UI as Budget & Termin UI
    participant FinAPI as Finance & Approval API
    participant DB as PostgreSQL
    participant Queue as Redis Event Queue

    HO->>+UI: Buka detail pengajuan Termin
    UI->>+FinAPI: GET /termins/{id}
    FinAPI->>+DB: Query Termin, Milestone, Issue CRITICAL & Sisa RAB
    DB-->>-FinAPI: return detailTerminDTO
    FinAPI-->>-UI: 200 OK
    UI-->>-HO: Tampilkan tagihan, bukti progres & ringkasan RAB

    alt Homeowner Menyetujui Termin
        HO->>+UI: Klik "Setujui & Tandai Dibayar" + unggah bukti transfer
        UI->>+FinAPI: POST /termins/{id}/approve

        critical Transaksi Atomik (ACID)
            FinAPI->>+DB: INSERT Approval (APPROVED)
            FinAPI->>DB: UPDATE PaymentTermin -> PAID (immutable)
            FinAPI->>DB: INSERT Expense (auto-link ke BudgetItem)
            FinAPI->>DB: Recalculate actualAmount & CPI
            DB-->>-FinAPI: COMMIT OK
        end

        opt Jika Realisasi RAB >= 90% atau CPI < 0.90
            FinAPI-)Queue: publish(OverbudgetAlertEvent)
        end

        FinAPI-)Queue: publish(TerminPaidEvent)
        FinAPI-->>-UI: 200 OK (Status PAID)
        UI-->>-HO: Tampilkan status Lunas & grafik cashflow terbaru
    else Homeowner Menolak / Meminta Revisi
        HO->>+UI: Klik "Tolak" + isi alasan penolakan wajib
        UI->>+FinAPI: POST /termins/{id}/reject
        FinAPI->>+DB: INSERT Approval (REJECTED) & UPDATE Termin -> REVISION_NEEDED
        DB-->>-FinAPI: OK
        FinAPI-)Queue: publish(TerminRejectedEvent)
        FinAPI-->>-UI: 200 OK (Status REVISION_NEEDED)
        UI-->>-HO: Tampilkan status Menunggu Revisi
    end
```

**Narasi Penjelasan Sequence 1.2:**
Diagram ini menambahkan fragmen **`critical`** (UML 2.0+) untuk menandakan transaksi ACID pada PostgreSQL: pencatatan `Approval`, pengubahan status termin menjadi `PAID`, dan pembukuan `Expense` harus berhasil bersama-sama (*all-or-nothing*) guna menjamin integritas data keuangan Homeowner.

---

### 1.3 Pelaporan & Penyelesaian Kendala (*Issue / Snag List*)

```mermaid
sequenceDiagram
    actor HO as Homeowner
    actor KT as Kontraktor / Pelaksana
    participant UI as Snag List UI
    participant IssueAPI as Issue API
    participant DB as PostgreSQL
    participant Queue as Redis Event Queue

    HO->>+UI: Laporkan kendala + foto temuan + prioritas (HIGH/CRITICAL)
    UI->>+IssueAPI: POST /projects/{id}/issues
    IssueAPI->>+DB: INSERT IssueSnag (status: OPEN)
    DB-->>-IssueAPI: return issueId
    IssueAPI-)Queue: publish(IssueOpenedEvent)
    IssueAPI-->>-UI: 201 Created
    UI-->>-HO: Kendala tampil di Snag List

    KT->>+UI: Ubah status -> IN_PROGRESS lalu unggah foto perbaikan
    UI->>+IssueAPI: PATCH /issues/{id}/resolve
    IssueAPI->>+DB: UPDATE IssueSnag (status: RESOLVED)
    DB-->>-IssueAPI: OK
    IssueAPI-)Queue: publish(IssueResolvedEvent)
    IssueAPI-->>-UI: 200 OK
    UI-->>-KT: Menunggu verifikasi Homeowner

    HO->>+UI: Tinjau foto sebelum vs sesudah perbaikan
    alt Perbaikan Sesuai Standar
        HO->>UI: Klik "Verifikasi & Tutup"
        UI->>+IssueAPI: PATCH /issues/{id}/verify
        IssueAPI->>+DB: UPDATE IssueSnag (status: CLOSED, resolvedAt: now)
        DB-->>-IssueAPI: OK
        IssueAPI-->>-UI: 200 OK (CLOSED)
    else Perbaikan Belum Memadai
        HO->>UI: Klik "Buka Kembali" + komentar
        UI->>+IssueAPI: PATCH /issues/{id}/reopen
        IssueAPI->>+DB: UPDATE IssueSnag (status: OPEN)
        DB-->>-IssueAPI: OK
        IssueAPI-->>-UI: 200 OK (OPEN)
    end
    deactivate UI
```

**Narasi Penjelasan Sequence 1.3:**
Menjamin kontrol mutu dua arah (*closed-loop verification*). Pelaksana tidak memiliki hak untuk menutup kendala secara sepihak; verifikasi akhir selalu berada di tangan Homeowner dengan perbandingan visual foto sebelum dan sesudah perbaikan.

---

### 1.4 Pengajuan & Persetujuan *Change Order* (Kerja Tambah / Kurang)

```mermaid
sequenceDiagram
    actor Pengaju as Kontraktor / Homeowner
    actor HO as Homeowner
    participant UI as Change Order UI
    participant COAPI as Change Order API
    participant DB as PostgreSQL
    participant PDF as PDF Generator
    participant Queue as Redis Event Queue

    Pengaju->>+UI: Buat Change Order (deskripsi, costDelta, scheduleDeltaDays)
    UI->>+COAPI: POST /projects/{id}/change-orders/simulate
    COAPI->>+DB: Ambil baselineBudget, revisedBudget & targetEndDate
    DB-->>-COAPI: return projectBaseline
    COAPI-->>-UI: Return simulasi (newBudget, newEndDate, impactPct)
    UI-->>-Pengaju: Tampilkan pratinjau dampak biaya & jadwal

    Pengaju->>+UI: Klik "Ajukan Change Order"
    UI->>+COAPI: POST /projects/{id}/change-orders
    COAPI->>+DB: INSERT ChangeOrder (status: SUBMITTED)
    DB-->>-COAPI: return changeOrderId
    COAPI-)Queue: publish(ChangeOrderSubmittedEvent)
    COAPI-->>-UI: 201 Created
    UI-->>-Pengaju: Status Menunggu Persetujuan Homeowner

    HO->>+UI: Tinjau simulasi dampak & dokumen pendukung
    alt Homeowner Menyetujui Change Order
        HO->>UI: Klik "Setujui Addendum"
        UI->>+COAPI: POST /change-orders/{id}/approve

        critical Update Addendum Atomik
            COAPI->>+DB: UPDATE ChangeOrder -> APPROVED & INSERT Approval
            COAPI->>DB: UPDATE Project (revisedBudget += costDelta, targetEndDate += days)
            COAPI->>DB: UPDATE BudgetItem (revisedAmount)
            DB-->>-COAPI: COMMIT OK
        end

        COAPI-)PDF: generateAddendumPDF(changeOrderId)
        COAPI-)Queue: publish(ChangeOrderApprovedEvent)
        COAPI-->>-UI: 200 OK (Addendum Aktif)
    else Homeowner Menolak Change Order
        HO->>UI: Klik "Tolak" + alasan
        UI->>+COAPI: POST /change-orders/{id}/reject
        COAPI->>+DB: UPDATE ChangeOrder -> REJECTED & INSERT Approval
        DB-->>-COAPI: OK
        COAPI-->>-UI: 200 OK (REJECTED)
    end
    deactivate UI
```

**Narasi Penjelasan Sequence 1.4:**
Diagram ini menunjukkan bagaimana *Change Order* diproses secara transparan. Sebelum diajukan, API menyediakan endpoint simulasi (`/simulate`) agar kedua pihak langsung melihat efek penambahan/pengurangan biaya dan hari kerja. Jika disetujui Homeowner, perubahan pada `revisedBudget`, `targetEndDate`, dan `BudgetItem` dijalankan dalam satu blok transaksi `critical`, lalu sistem menghasilkan dokumen PDF *Addendum* secara otomatis.

---

### 1.5 Serah Terima (**BAST 1**), Masa Retensi, & Pencairan Retensi (**BAST 2**)

```mermaid
sequenceDiagram
    actor HO as Homeowner
    participant UI as Handover & Retention UI
    participant QAAPI as Handover API
    participant DB as PostgreSQL
    participant PDF as PDF & Vault Service

    HO->>+UI: Buka menu Serah Terima (BAST 1)
    UI->>+QAAPI: GET /projects/{id}/handover-readiness
    QAAPI->>+DB: Cek semua Milestone == 100% & semua Issue == CLOSED
    DB-->>-QAAPI: return readinessReport (isReady: true)
    QAAPI-->>-UI: 200 OK (Siap BAST 1)
    UI-->>-HO: Tampilkan checklist inspeksi akhir

    HO->>+UI: Setujui & Tanda Tangani BAST 1
    UI->>+QAAPI: POST /projects/{id}/bast-1
    QAAPI->>+DB: UPDATE Project -> RETENTION_PERIOD (startRetentionDate: now)
    QAAPI->>PDF: generateAndStoreBAST1(projectId)
    PDF-->>QAAPI: return docUrl
    DB-->>-QAAPI: OK
    QAAPI-->>-UI: 200 OK (Masuk Masa Retensi 60 Hari)
    UI-->>-HO: Tampilkan countdown Masa Retensi

    Note over HO,DB: 60 hari kemudian — seluruh klaim retensi telah berstatus CLOSED

    HO->>+UI: Setujui BAST 2 & Cairkan Dana Retensi 5%
    UI->>+QAAPI: POST /projects/{id}/bast-2
    QAAPI->>+DB: Verifikasi 0 klaim retensi terbuka
    QAAPI->>DB: UPDATE Termin Retensi -> PAID & Project -> COMPLETED
    QAAPI->>PDF: generateAndStoreBAST2(projectId)
    PDF-->>QAAPI: return docUrl
    DB-->>-QAAPI: OK
    QAAPI-->>-UI: 200 OK (Proyek Selesai / COMPLETED)
    UI-->>-HO: Tampilkan arsip lengkap BAST 1 & BAST 2
```

**Narasi Penjelasan Sequence 1.5:**
Memodelkan fase penutupan proyek dua tahap yang aman bagi Homeowner. Endpoint `/handover-readiness` bertindak sebagai gerbang otomatis yang memastikan tidak ada pekerjaan tersisa sebelum **BAST 1** ditandatangani, dan pencairan dana retensi 5% pada **BAST 2** hanya diizinkan setelah masa pemeliharaan berakhir tanpa klaim cacat yang belum tuntas.

---

## 2. Communication Diagrams

### 2.1 Kolaborasi Evaluasi Progres & Deteksi Keterlambatan Jadwal

```mermaid
flowchart LR
    HO(["👤 :Homeowner"])
    Ctrl[":ProgressController"]
    Proj[":ProjectService"]
    Mile[":MilestoneRepository"]
    Sched[":ScheduleEvaluator"]
    Alert[":NotificationService"]

    HO -- "1: viewDashboard(projectId)" --> Ctrl
    Ctrl -- "2: getProjectSummary(projectId)" --> Proj
    Proj -- "2.1: findByProject(projectId)" --> Mile
    Mile -- "2.2: return milestones[]" --> Proj
    Proj -- "2.3: evaluateDelay(milestones[])" --> Sched
    Sched -- "2.4: return delayReport" --> Proj
    Proj -- "2.5 [isDelayed]: sendDelayAlert(projectId)" --> Alert
    Proj -- "3: return summaryDTO" --> Ctrl
    Ctrl -- "4: renderDashboard(summaryDTO)" --> HO
```

### 2.2 Kolaborasi Kalkulasi EVM (SPI & CPI) & Deteksi Deviasi Biaya

```mermaid
flowchart LR
    HO(["👤 :Homeowner"])
    Dash[":AnalyticsController"]
    EVM[":EVMEngine"]
    ProjRepo[":ProjectRepository"]
    FinRepo[":FinanceRepository"]
    Cache[":RedisCache"]

    HO -- "1: viewEVMAnalytics(projectId)" --> Dash
    Dash -- "2: computeEVM(projectId)" --> EVM
    EVM -- "2.1: getCachedEVM(projectId)" --> Cache
    EVM -- "2.2 [cacheMiss]: getPlanAndProgress(projectId)" --> ProjRepo
    EVM -- "2.3 [cacheMiss]: getActualCosts(projectId)" --> FinRepo
    EVM -- "2.4: calculatePV_EV_AC_SPI_CPI()" --> EVM
    EVM -- "2.5: setCachedEVM(projectId, ttl=5m)" --> Cache
    EVM -- "3: return evmMetricsDTO" --> Dash
    Dash -- "4: renderSCurveAndEVM()" --> HO
```

**Narasi Penjelasan Communication Diagrams (2.1 & 2.2):**
Kedua diagram komunikasi ini menggunakan penomoran hierarkis UML 2.0+ (`2.1`, `2.2`, dst.). Diagram 2.2 secara khusus memperlihatkan strategi optimasi performa *read-aside caching* menggunakan `RedisCache`: jika metrik EVM (*Planned Value*, *Earned Value*, *Actual Cost*, *SPI*, *CPI*) belum ada di cache (`[cacheMiss]`), `EVMEngine` mengambil data dari `ProjectRepository` dan `FinanceRepository`, menghitung indeks performa, lalu menyimpannya di cache selama 5 menit.

---

## 3. State Machine Diagrams

### 3.1 Siklus Hidup Proyek (`ProjectStatus`) dengan *Composite State* & *Retention Period*

```mermaid
stateDiagram-v2
    [*] --> PLANNING : buatProyek()

    state "ACTIVE_CONSTRUCTION (Composite)" as ACTIVE {
        [*] --> IN_PROGRESS
        IN_PROGRESS --> ON_HOLD : tundaPekerjaan() [kendalaKritis / danaTertunda]
        ON_HOLD --> IN_PROGRESS : lanjutkanPekerjaan() [syaratTerpenuhi]
    }

    PLANNING --> ACTIVE : mulaiKonstruksi() [RAB & Milestone == 100% bobot]
    PLANNING --> CANCELLED : batalkanProyek()
    ACTIVE --> RETENTION_PERIOD : setujuiBAST1() [semuaMilestone == 100% && semuaIssue == CLOSED]
    RETENTION_PERIOD --> COMPLETED : setujuiBAST2() [masaRetensiSelesai && klaimRetensi == 0]
    COMPLETED --> [*]
    CANCELLED --> [*]
```

### 3.2 Siklus Hidup Milestone (`MilestoneStatus`)

```mermaid
stateDiagram-v2
    [*] --> NOT_STARTED : buatMilestone()
    NOT_STARTED --> IN_PROGRESS : laporanHarianPertama()
    IN_PROGRESS --> DELAYED : cekJadwal() [today > plannedEnd && actualPct < 100%]
    DELAYED --> IN_PROGRESS : updateJadwalViaCO()
    IN_PROGRESS --> READY_FOR_REVIEW : laporSelesai() [actualPct == 100%]
    DELAYED --> READY_FOR_REVIEW : laporSelesai() [actualPct == 100%]
    READY_FOR_REVIEW --> IN_PROGRESS : tolakVerifikasi() [adaTemuanCacat]
    READY_FOR_REVIEW --> COMPLETED : verifikasiHomeowner()
    COMPLETED --> [*]
```

### 3.3 Siklus Hidup Pembayaran Termin (`TerminStatus`)

```mermaid
stateDiagram-v2
    [*] --> SCHEDULED : jadwalkanTermin()
    SCHEDULED --> PENDING_APPROVAL : ajukanTermin() [milestone == COMPLETED && issueCritical == 0]
    PENDING_APPROVAL --> APPROVED : setujuiTermin() [by Homeowner]
    PENDING_APPROVAL --> REVISION_NEEDED : tolakTermin() [catatanWajib]
    REVISION_NEEDED --> PENDING_APPROVAL : ajukanUlang() [buktiDiperbarui]
    APPROVED --> PAID : catatPembayaran() [buktiTransferValid]
    PAID --> [*]
```

### 3.4 Siklus Hidup Kendala (`IssueStatus`)

```mermaid
stateDiagram-v2
    [*] --> OPEN : laporkanKendala()
    OPEN --> IN_PROGRESS : mulaiPerbaikan()
    IN_PROGRESS --> RESOLVED : selesaiPerbaikan() [fotoBuktiTerunggah]
    RESOLVED --> OPEN : tolakVerifikasi() [belumSesuai]
    RESOLVED --> CLOSED : verifikasiSelesai() [by Homeowner]
    CLOSED --> [*]
```

### 3.5 Siklus Hidup *Change Order* (`ChangeOrderStatus`)

```mermaid
stateDiagram-v2
    [*] --> DRAFT : buatDraftCO()
    DRAFT --> SUBMITTED : ajukanCO() [simulasiDampakSelesai]
    SUBMITTED --> UNDER_REVIEW : mulaiTinjauanHomeowner()
    UNDER_REVIEW --> DRAFT : mintaRevisiPenawaran()
    UNDER_REVIEW --> APPROVED : setujuiAddendum() [by Homeowner]
    UNDER_REVIEW --> REJECTED : tolakAddendum() [alasanWajib]
    APPROVED --> [*]
    REJECTED --> [*]
```

**Narasi Penjelasan State Machine Diagrams (3.1 – 3.5):**
Kelima mesin status ini saling mengunci secara koheren: `Milestone` tidak dapat berstatus `COMPLETED` tanpa verifikasi Homeowner (3.2); `PaymentTermin` tidak dapat masuk `PENDING_APPROVAL` sebelum `Milestone` berstatus `COMPLETED` dan kendala kritis bernilai nol (3.3); `ChangeOrder` tidak dapat langsung berlaku sebelum melewati simulasi dan status `APPROVED` (3.5); dan `Project` melewati `RETENTION_PERIOD` di antara BAST 1 dan BAST 2 sebelum mencapai status final `COMPLETED` (3.1).

---

## 4. Timing Diagram, Kurva-S Progres, & Kurva Realisasi Anggaran

### 4.1 Timing Diagram Multi-Lifeline (Konstruksi 6 Bulan + 2 Bulan Masa Retensi)

```mermaid
flowchart LR
    subgraph Timeline["Garis Waktu Proyek Lengkap (Bulan 1 s/d Bulan 8)"]
        direction LR
        T1["Bulan 1 (t0..t30)\nProject: IN_PROGRESS\nMilestone 1: COMPLETED\nTermin 1 (20%): PAID"]
        T2["Bulan 2 (t31..t60)\nProject: IN_PROGRESS\nMilestone 2: 50%\nMaterial: DELIVERED"]
        T3["Bulan 3 (t61..t90)\nCO-001: APPROVED (+22.5jt)\nIssue #4: OPEN -> CLOSED\nTermin 2 (25%): PENDING"]
        T4["Bulan 4 (t91..t120)\nTermin 2: PAID\nMilestone 3: IN_PROGRESS\nProgress: 65%"]
        T5["Bulan 5 (t121..t150)\nMilestone 4: COMPLETED\nTermin 3 (25%): PAID\nProgress: 88%"]
        T6["Bulan 6 (t151..t180)\nBAST 1: SIGNED\nTermin 4 (25%): PAID\nProject: RETENTION_PERIOD"]
        T7["Bulan 7-8 (t181..t240)\nMasa Retensi 60 Hari\nKlaim Retensi: CLOSED\nBAST 2 & Retensi 5%: PAID\nProject: COMPLETED"]

        T1 --> T2 --> T3 --> T4 --> T5 --> T6 --> T7
    end
```

### 4.2 Kurva-S Progres Pembangunan (*Planned vs Actual %*)

```mermaid
xychart-beta
    title "Kurva-S Progres Fisik Rumah (Planned vs Actual %)"
    x-axis ["Bln 1", "Bln 2", "Bln 3", "Bln 4", "Bln 5", "Bln 6"]
    y-axis "Progres Kumulatif (%)" 0 --> 100
    line [10, 25, 45, 70, 90, 100]
    line [10, 22, 42.5, 65, 88, 100]
```

### 4.3 Kurva Realisasi Anggaran (*Baseline RAB vs Revised RAB vs Actual Spend* dalam Juta Rp)

```mermaid
xychart-beta
    title "Realisasi Biaya Kumulatif (Juta Rp: Revised RAB vs Actual Spend)"
    x-axis ["Bln 1", "Bln 2", "Bln 3", "Bln 4", "Bln 5", "Bln 6", "Retensi"]
    y-axis "Kumulatif Biaya (Juta Rp)" 0 --> 900
    line [170, 300, 450, 620, 760, 828, 872.5]
    line [170, 290, 410, 605, 755, 828, 872.5]
```

**Narasi Penjelasan Timing Diagram & Kurva Analitik:**
- **Timing Diagram (4.1)** memperlihatkan sinkronisasi antar *lifeline* (Proyek, Milestone, Termin, Change Order, Issue, dan Masa Retensi) dari hari ke-0 hingga hari ke-240 (`t0..t240`).
- **Kurva-S Progres (4.2)** membandingkan rencana progres (*Planned*, garis atas) dengan capaian lapangan (*Actual*, garis bawah) untuk mendeteksi keterlambatan secara visual sejak dini (misal deviasi `-2.5%` pada Bulan 3 dan `-5%` pada Bulan 4).
- **Kurva Realisasi Anggaran (4.3)** melacak serapan dana kumulatif (hingga `Rp 872,5 Juta` pasca *Change Order* `CCO-001`), termasuk penahanan dana retensi `5%` (`Rp 44,5 Juta`) yang baru dicairkan setelah masa pemeliharaan tuntas.
