# 02. Structural UML 2.0+ Diagrams & ERD

Dokumen ini menyajikan pemodelan struktur statis sistem **Pantau Bangun** secara mendalam berdasarkan standar **UML 2.0+ (UML 2.5.1)** — mencakup seluruh **7 Structural Diagrams** (**Class**, **Object**, **Package**, **Component**, **Composite Structure**, **Deployment**, **Profile**) serta **Entity Relationship Diagram (ERD)** lengkap.

---

## 1. Class Diagram

Agar keterbacaan tetap optimal pada skala arsitektur produksi, Class Diagram dibagi menjadi dua sudut pandang: **Domain Inti & Keuangan** (1.1) dan **Kontrak, Dokumen, Value Objects, & Interfaces** (1.2).

### 1.1 Class Diagram — Domain Inti, Progres, Keuangan, & Kendala

```mermaid
classDiagram
    class UserRole {
        <<enumeration>>
        HOMEOWNER
        CONTRACTOR
        INSPECTOR
    }

    class ProjectStatus {
        <<enumeration>>
        PLANNING
        IN_PROGRESS
        ON_HOLD
        RETENTION_PERIOD
        COMPLETED
        CANCELLED
    }

    class TerminStatus {
        <<enumeration>>
        SCHEDULED
        PENDING_APPROVAL
        APPROVED
        REVISION_NEEDED
        PAID
    }

    class ChangeOrderStatus {
        <<enumeration>>
        DRAFT
        SUBMITTED
        UNDER_REVIEW
        APPROVED
        REJECTED
    }

    class IssuePriority {
        <<enumeration>>
        LOW
        MEDIUM
        HIGH
        CRITICAL
    }

    class User {
        +UUID id
        +String name
        +String email
        -String passwordHash
        +String phone
        +UserRole role
        +DateTime createdAt
        +login(email, password) Boolean
        +updateProfile(name, phone) void
    }

    class Project {
        +UUID id
        +String name
        +String address
        +DateRange schedule
        +Money baselineBudget
        +Money revisedBudget
        +Float retentionPct
        +Int retentionDays
        +ProjectStatus status
        +Float overallProgress
        +calculateWeightedProgress() Float
        +calculateSPI() Float
        +calculateCPI() Float
        +getRemainingBudget() Money
    }

    class Milestone {
        +UUID id
        +String title
        +Int orderIndex
        +Float weightPercentage
        +Float plannedProgress
        +Float actualProgress
        +DateRange plannedRange
        +String status
        +updateProgress(Float pct) void
    }

    class DailyReport {
        +UUID id
        +Date reportDate
        +String summary
        +Int workerCount
        +String weatherCondition
        +Float progressAdded
        +DateTime createdAt
        +addPhoto(PhotoEvidence photo) void
    }

    class PhotoEvidence {
        +UUID id
        +String fileUrl
        +String thumbnailUrl
        +String caption
        +GeoLocation location
        +DateTime capturedAt
        +String uploadedBy
    }

    class BudgetItem {
        +UUID id
        +String category
        +String description
        +Money plannedAmount
        +Money revisedAmount
        +Money actualAmount
        +getVariance() Money
        +isNearLimit() Boolean
    }

    class Expense {
        +UUID id
        +String title
        +String expenseType
        +Money amount
        +Date expenseDate
        +String receiptUrl
    }

    class MaterialOrder {
        +UUID id
        +String supplierName
        +String itemName
        +Float quantity
        +String unit
        +Money totalCost
        +String deliveryStatus
        +Date deliveredAt
    }

    class PaymentTermin {
        +UUID id
        +String terminName
        +Boolean isRetentionTermin
        +Money amount
        +Date dueDate
        +TerminStatus status
        +DateTime paidAt
        +requestApproval() void
        +markAsPaid(String proofUrl) void
    }

    class ChangeOrder {
        +UUID id
        +String code
        +String title
        +String reason
        +Money costDelta
        +Int scheduleDeltaDays
        +ChangeOrderStatus status
        +DateTime decidedAt
        +applyToProject() void
    }

    class IssueSnag {
        +UUID id
        +String title
        +String description
        +IssuePriority priority
        +Boolean isRetentionClaim
        +String status
        +DateTime resolvedAt
        +escalate() void
        +resolve(String proofUrl) void
    }

    User "1" --> "0..*" Project : owns / collaborates
    Project "1" *-- "1..*" Milestone : contains
    Project "1" *-- "0..*" BudgetItem : plans
    Project "1" *-- "0..*" PaymentTermin : schedules
    Project "1" *-- "0..*" ChangeOrder : tracksAddendum
    Project "1" o-- "0..*" IssueSnag : monitors
    Milestone "1" *-- "0..*" DailyReport : logs
    DailyReport "1" *-- "1..*" PhotoEvidence : attaches
    BudgetItem "1" *-- "0..*" Expense : records
    Expense "0..1" o-- "0..1" MaterialOrder : linksMaterial
    PaymentTermin "0..1" --> "0..1" Milestone : unlockedBy
```

### 1.2 Class Diagram — Dokumen Legal, Approval, Audit Trail, Value Objects, & Interfaces

```mermaid
classDiagram
    class Money {
        <<ValueObject>>
        +Decimal amount
        +String currency
        +add(Money other) Money
        +subtract(Money other) Money
    }

    class DateRange {
        <<ValueObject>>
        +Date startDate
        +Date endDate
        +getDurationDays() Int
        +extendBy(Int days) DateRange
    }

    class GeoLocation {
        <<ValueObject>>
        +Double latitude
        +Double longitude
        +Float accuracyMeters
    }

    class IProgressCalculator {
        <<interface>>
        +computeWeightedProgress(milestones) Float
        +computeEVMMetrics(project) EVMSummary
    }

    class INotificationChannel {
        <<interface>>
        +send(userId, title, payload) Boolean
    }

    class ProjectDocument {
        +UUID id
        +String docType
        +String title
        +Int version
        +String fileUrl
        +String status
        +DateTime uploadedAt
    }

    class Approval {
        +UUID id
        +String targetType
        +UUID targetId
        +String status
        +String notes
        +DateTime decidedAt
        +approve(String notes) void
        +reject(String notes) void
    }

    class Comment {
        +UUID id
        +String targetType
        +UUID targetId
        +String body
        +DateTime createdAt
    }

    class Notification {
        +UUID id
        +String title
        +String message
        +String channel
        +Boolean isRead
        +DateTime sentAt
        +markAsRead() void
    }

    class AuditLog {
        +UUID id
        +UUID actorId
        +String action
        +String entityType
        +UUID entityId
        +JSON beforeState
        +JSON afterState
        +DateTime occurredAt
    }

    class DefaultEVMCalculator {
        +computeWeightedProgress(milestones) Float
        +computeEVMMetrics(project) EVMSummary
    }

    class MultiChannelDispatcher {
        +send(userId, title, payload) Boolean
    }

    IProgressCalculator <|.. DefaultEVMCalculator : implements
    INotificationChannel <|.. MultiChannelDispatcher : implements
    ProjectDocument ..> AuditLog : recordedIn
    Approval ..> AuditLog : recordedIn
    MultiChannelDispatcher --> Notification : persists
```

### 1.3 Narasi Penjelasan Class Diagram

Pemodelan kelas ini menerapkan prinsip **Domain-Driven Design (DDD)** dan **SOLID**:
- **Value Objects (`Money`, `DateRange`, `GeoLocation`)**: Menghindari *primitive obsession*. Semua operasi penambahan/pengurangan anggaran (misalnya dampak `costDelta` dari `ChangeOrder`) diproses melalui objek `Money` sehingga konsisten dalam mata uang `IDR` dan presisi desimal.
- **Change Order & Revisi Anggaran**: `Project` menyimpan `baselineBudget` (RAB awal) dan `revisedBudget` (setelah *Change Order* disetujui), sehingga Homeowner selalu dapat membandingkan anggaran asli vs perubahan.
- **Brankas Dokumen & Audit Trail**: `ProjectDocument` mendukung *versioning* (`version`) untuk Gambar Kerja (Blueprint Rev 1, Rev 2), SPK, PBG/IMB, BAST 1, dan BAST 2. Setiap keputusan `Approval` maupun perubahan dokumen secara otomatis dicatat ke `AuditLog` yang bersifat *append-only* (*beforeState* & *afterState*).
- **Dependency Inversion (`<<interface>>`)**: Logika perhitungan EVM (`IProgressCalculator`) dan pengiriman notifikasi (`INotificationChannel`) didefinisikan melalui antarmuka agar mudah diuji (*unit test*) dan diperluas (misalnya menambah kanal WhatsApp Business API).

---

## 2. Object Diagram (Runtime Snapshot)

### 2.1 Diagram Objek Saat Proyek Berjalan

```mermaid
flowchart TD
    U["u1 : User\n-----------------\nname = 'Rendra'\nrole = HOMEOWNER"]
    P["p1 : Project\n-----------------\nname = 'Rumah Minimalis 2 Lantai'\nbaselineBudget = Rp 850.000.000\nrevisedBudget = Rp 872.500.000\noverallProgress = 42.5%\nstatus = IN_PROGRESS"]
    M["m2 : Milestone\n-----------------\ntitle = 'Pekerjaan Struktur & Dak'\nweightPct = 30.0%\nactualProgress = 80.0%"]
    DR["dr18 : DailyReport\n-----------------\nreportDate = 2026-11-27\nworkerCount = 6\nweather = 'Cerah'"]
    CO["co1 : ChangeOrder\n-----------------\ncode = 'CCO-001'\ntitle = 'Upgrade Granit 60x60 & Kanopi'\ncostDelta = +Rp 22.500.000\nscheduleDeltaDays = +5\nstatus = APPROVED"]
    MO["mo9 : MaterialOrder\n-----------------\nsupplier = 'TB Jaya Abadi'\nitem = 'Semen 50 Sak'\ntotalCost = Rp 3.250.000\ndeliveryStatus = DELIVERED"]
    DOC["doc3 : ProjectDocument\n-----------------\ndocType = 'BLUEPRINT'\ntitle = 'Gambar Kerja Lantai 2'\nversion = 2\nstatus = ACTIVE"]
    IS["iss4 : IssueSnag\n-----------------\ntitle = 'Retak rambut kolom teras'\npriority = HIGH\nisRetentionClaim = false\nstatus = OPEN"]

    U -- "owns" --> P
    P -- "contains" --> M
    M -- "logs" --> DR
    P -- "tracksAddendum" --> CO
    P -- "stores" --> DOC
    P -- "monitors" --> IS
    P -- "procures" --> MO
```

### 2.2 Narasi Penjelasan Object Diagram

Potret *runtime* ini memperlihatkan konsistensi data antar objek pada suatu momen aktual:
- Proyek `p1` memiliki `baselineBudget` Rp 850 juta, tetapi `revisedBudget` sudah menjadi Rp 872,5 juta karena `co1` (*Change Order* `CCO-001` senilai `+Rp 22.500.000` dengan tambahan waktu `+5 hari`) berstatus `APPROVED`.
- Pada saat yang sama, pengadaan material swakelola `mo9` (`Semen 50 Sak`) tercatat sudah `DELIVERED`, dokumen gambar kerja terbaru (`doc3`, versi 2) berstatus `ACTIVE`, dan satu temuan kendala `iss4` sedang dipantau.

---

## 3. Package Diagram

### 3.1 Diagram Paket (*Modular Clean Architecture & Bounded Contexts*)

```mermaid
flowchart TD
    subgraph Presentation["«package» presentation"]
        WebApp["web-dashboard"]
        MobileApp["mobile-companion"]
    end

    subgraph Application["«package» application (Bounded Contexts)"]
        BC_Proj["project-core"]
        BC_Prog["progress-tracking"]
        BC_Fin["financial-control"]
        BC_QA["quality-and-handover"]
        BC_Doc["document-vault"]
    end

    subgraph Domain["«package» domain"]
        Entities["entities & aggregates"]
        VOs["value-objects"]
        DomainSvc["evm & domain-services"]
        Events["domain-events"]
    end

    subgraph Infrastructure["«package» infrastructure"]
        PG_Repo["postgres-repositories"]
        S3_Adapter["s3-media-storage"]
        PDF_Gen["pdf-report-generator"]
        Notif_GW["notification-gateways"]
        Audit_Store["audit-log-writer"]
    end

    Presentation -- "«import»" --> Application
    BC_Proj -- "«import»" --> Domain
    BC_Prog -- "«import»" --> Domain
    BC_Fin -- "«import»" --> Domain
    BC_QA -- "«import»" --> Domain
    BC_Doc -- "«import»" --> Domain

    Application -- "«access»" --> Infrastructure
    Infrastructure -- "«import»" --> Domain
```

### 3.2 Narasi Penjelasan Package Diagram

Package Diagram memecah lapisan `application` ke dalam **5 Bounded Contexts** (`project-core`, `progress-tracking`, `financial-control`, `quality-and-handover`, dan `document-vault`). Struktur ini menerapkan arsitektur *Modular Monolith* yang siap berevolusi menjadi *Microservices* jika skala pengguna bertumbuh besar, dengan ketergantungan searah menuju paket inti `domain` (prinsip *Dependency Rule*).

---

## 4. Component Diagram

### 4.1 Diagram Komponen Arsitektur Layanan

```mermaid
flowchart LR
    Client["«component»\nWeb SPA / Mobile App"]
    Gateway["«component»\nAPI Gateway\n(JWT Auth, RBAC, Rate Limit)"]

    subgraph Core["«subsystem» Core Application Services"]
        ProjComp["«component»\nProject & Milestone\nComponent"]
        ProgComp["«component»\nDaily Progress &\nMedia Component"]
        FinComp["«component»\nRAB, Material &\nTermin Component"]
        COComp["«component»\nChange Order &\nContract Component"]
        QAComp["«component»\nSnag List, BAST &\nRetention Component"]
        EVMComp["«component»\nAnalytics & EVM\nEngine"]
        DocComp["«component»\nDocument Vault &\nPDF Generator"]
        AuditComp["«component»\nAudit Trail &\nNotification Service"]
    end

    DB[("«database»\nPostgreSQL")]
    S3[("«storage»\nS3 Object Storage")]
    Queue[("«broker»\nRedis Event Queue")]
    ExtNotif["«external»\nFCM / SMTP / WA API"]

    Client -- "HTTPS / REST" --> Gateway
    Gateway --> ProjComp
    Gateway --> ProgComp
    Gateway --> FinComp
    Gateway --> COComp
    Gateway --> QAComp
    Gateway --> EVMComp
    Gateway --> DocComp

    ProjComp --> DB
    ProgComp --> DB
    ProgComp --> S3
    FinComp --> DB
    FinComp --> S3
    COComp --> DB
    QAComp --> DB
    EVMComp --> DB
    DocComp --> DB
    DocComp --> S3

    ProgComp -. "publish" .-> Queue
    FinComp -. "publish" .-> Queue
    COComp -. "publish" .-> Queue
    QAComp -. "publish" .-> Queue
    Queue --> AuditComp
    AuditComp --> DB
    AuditComp --> ExtNotif
```

### 4.2 Narasi Penjelasan Component Diagram

Arsitektur komponen menggunakan kombinasi komunikasi **sinkron (HTTPS/REST)** melalui API Gateway dan **asinkron berbasis event (Redis Event Queue)**:
- **Analytics & EVM Engine**: Komponen khusus pembacaan (*read-heavy*) yang menghitung Kurva-S, SPI, dan CPI secara efisien tanpa membebani komponen transaksional.
- **Document Vault & PDF Generator**: Mengelola *versioning* dokumen legal (SPK, PBG, Gambar Kerja) serta merender berkas PDF resmi untuk laporan progres bulanan, *Addendum Change Order*, dan **BAST 1 / BAST 2**.
- **Audit Trail & Notification Service**: Mengonsumsi event dari `Redis Event Queue` untuk menulis jejak audit tak terbantahkan (*immutable audit log*) dan mengirimkan notifikasi multi-kanal secara andal.

---

## 5. Composite Structure Diagram

### 5.1 Struktur Internal `ProjectMonitoringModule` & `FinancialControlModule`

```mermaid
flowchart LR
    subgraph PMM["ProjectMonitoringModule"]
        direction TB
        P_In(["○ IMonitoringAPI"])
        Disp["dispatcher : RequestDispatcher"]
        ProgCalc["calc : WeightedProgressCalculator"]
        EVMCalc["evm : EVMEvaluator"]
        Bus1["bus : DomainEventBus"]
        P_Repo(["○ IProjectRepoPort"])
        P_Pub(["○ IEventBusPort"])

        P_In --> Disp
        Disp --> ProgCalc
        Disp --> EVMCalc
        ProgCalc --> P_Repo
        EVMCalc --> P_Repo
        ProgCalc --> Bus1
        EVMCalc --> Bus1
        Bus1 --> P_Pub
    end

    subgraph FCM["FinancialControlModule"]
        direction TB
        F_In(["○ IFinanceAPI"])
        TerminGuard["guard : TerminEligibilityGuard"]
        RABEval["rab : BudgetVarianceEvaluator"]
        COProc["co : ChangeOrderProcessor"]
        Bus2["bus : FinanceEventBus"]
        F_Repo(["○ IFinanceRepoPort"])
        F_Audit(["○ IAuditPort"])

        F_In --> TerminGuard
        F_In --> RABEval
        F_In --> COProc
        TerminGuard --> F_Repo
        RABEval --> F_Repo
        COProc --> RABEval
        COProc --> Bus2
        TerminGuard --> Bus2
        Bus2 --> F_Audit
    end

    P_Pub -. "MilestoneCompletedEvent" .-> F_In
```

### 5.2 Narasi Penjelasan Composite Structure Diagram

Diagram ini menampilkan kolaborasi internal pada dua modul paling kritis:
- Di dalam `ProjectMonitoringModule`, `WeightedProgressCalculator` dan `EVMEvaluator` berbagi akses ke `IProjectRepoPort` dan mempublikasikan `MilestoneCompletedEvent` keluar melalui `IEventBusPort`.
- Event tersebut diterima oleh `FinancialControlModule`, di mana `TerminEligibilityGuard` memverifikasi apakah syarat pencairan termin (progres 100% dan nol kendala kritis) terpenuhi, sementara `ChangeOrderProcessor` berkoordinasi langsung dengan `BudgetVarianceEvaluator` setiap kali ada *addendum* biaya.

---

## 6. Deployment Diagram

### 6.1 Topologi Infrastruktur Produksi, DR, & Observability

```mermaid
flowchart TD
    subgraph ClientNode["«device» Perangkat Pengguna"]
        Browser["«artifact» Web SPA / Mobile App"]
    end

    subgraph EdgeNode["«executionEnvironment» Edge Network"]
        CDN["CDN, WAF & Image Optimizer\n(Auto-Thumbnail & WebP)"]
    end

    subgraph CloudCluster["«device» Cloud Kubernetes Cluster (Multi-AZ)"]
        LB["Ingress Load Balancer (TLS 1.3)"]
        API1["«executionEnvironment» API Pod 1"]
        API2["«executionEnvironment» API Pod 2"]
        Worker["«executionEnvironment» Async Worker\n(PDF, Notif, Audit, EVM Cache)"]
    end

    subgraph DataCluster["«executionEnvironment» Managed Cloud Data Tier"]
        PG_Primary[("«database» PostgreSQL Primary")]
        PG_Replica[("«database» PostgreSQL Read Replica\n+ PITR Daily Backup")]
        Bucket[("«storage» S3 Bucket\n(AES-256 Encrypted Media & Docs)")]
        Redis[("«cache» Redis Cluster\n(Cache, Session & Event Queue)")]
    end

    subgraph ObsCluster["«executionEnvironment» Observability & Security"]
        Monitor["Logs, Metrics & Tracing\n(Prometheus / Grafana / OpenTelemetry)"]
    end

    Browser -- "HTTPS (TLS 1.3)" --> CDN
    CDN -- "API Traffic" --> LB
    CDN -- "Cached Images" --> Bucket
    LB --> API1
    LB --> API2
    API1 --> PG_Primary
    API2 --> PG_Primary
    API1 -. "Read EVM" .-> PG_Replica
    PG_Primary -- "Sync Replication" --> PG_Replica
    API1 --> Bucket
    API2 --> Bucket
    API1 --> Redis
    Worker --> Redis
    Worker --> PG_Primary
    Worker --> Bucket

    API1 -. "Telemetry" .-> Monitor
    Worker -. "Telemetry" .-> Monitor
```

### 6.2 Narasi Penjelasan Deployment Diagram

Arsitektur produksi dirancang untuk keandalan tinggi (*High Availability*) dan perlindungan data jangka panjang:
- **Edge Image Optimization**: Foto lapangan beresolusi tinggi yang diunggah dari lokasi proyek secara otomatis dioptimalkan (format WebP & *thumbnail*) di lapisan CDN agar galeri foto cepat dimuat oleh Homeowner.
- **Database Replication & PITR**: PostgreSQL menggunakan *Primary + Read Replica* (untuk membebaskan query analitik EVM dari beban transaksi utama) serta *Point-in-Time Recovery (PITR)* harian untuk mencegah kehilangan data finansial/dokumen.
- **Observability**: Seluruh *API Pod* dan *Async Worker* mengirimkan metrik, log terstruktur, dan *distributed trace* ke stack monitoring (`OpenTelemetry` / `Grafana`).

---

## 7. Profile Diagram

### 7.1 Diagram Profil UML 2.0+ (Domain Konstruksi)

```mermaid
classDiagram
    class Class_Meta {
        <<metaclass>>
        Class
    }
    class Property_Meta {
        <<metaclass>>
        Property
    }

    class HomeownerEntity {
        <<stereotype>>
        +Boolean requireOwnerAuth = true
    }

    class ImmutableAudit {
        <<stereotype>>
        +Boolean appendOnly = true
        +Int retentionYears = 7
    }

    class FinancialRecord {
        <<stereotype>>
        +String currency = "IDR"
        +Boolean immutableAfterPaid = true
    }

    class ChangeOrderRule {
        <<stereotype>>
        +Boolean requireImpactSimulation = true
        +Boolean requireOwnerApproval = true
    }

    class RetentionPolicy {
        <<stereotype>>
        +Float defaultRetentionPct = 5.0
        +Int minRetentionDays = 30
    }

    class GeoTaggedMedia {
        <<stereotype>>
        +Int maxFileSizeMB = 10
        +Boolean extractExifTimestamp = true
    }

    Class_Meta <|-- HomeownerEntity : extends
    Class_Meta <|-- ImmutableAudit : extends
    Class_Meta <|-- FinancialRecord : extends
    Class_Meta <|-- ChangeOrderRule : extends
    Class_Meta <|-- RetentionPolicy : extends
    Property_Meta <|-- GeoTaggedMedia : extends
```

### 7.2 Narasi Penjelasan Profile Diagram

Profile Diagram mendefinisikan aturan domain spesifik konstruksi sebagai *stereotypes* resmi UML 2.0+:
- `<<ChangeOrderRule>>`: Mewajibkan simulasi dampak biaya/waktu dan persetujuan Homeowner sebelum *addendum* berlaku.
- `<<RetentionPolicy>>`: Menetapkan kebijakan standar dana retensi (`5.0%`, minimal `30 hari`) pada entitas `Project` dan `PaymentTermin`.
- `<<GeoTaggedMedia>>`: Memastikan setiap properti foto bukti lapangan mengekstrak *timestamp* EXIF dan membatasi ukuran file maksimal `10 MB`.
- `<<ImmutableAudit>>`: Menjamin seluruh catatan `AuditLog` dan `Approval` disimpan secara *append-only* hingga 7 tahun sebagai bukti historis proyek.

---

## 8. Entity Relationship Diagram (ERD)

### 8.1 Skema Relasional Lengkap (16 Tabel PostgreSQL)

```mermaid
erDiagram
    USERS ||--o{ PROJECT_MEMBERS : joins
    PROJECTS ||--|{ PROJECT_MEMBERS : has
    PROJECTS ||--|{ MILESTONES : contains
    PROJECTS ||--o{ BUDGET_ITEMS : plans
    PROJECTS ||--o{ PAYMENT_TERMINS : schedules
    PROJECTS ||--o{ CHANGE_ORDERS : records
    PROJECTS ||--o{ ISSUES : monitors
    PROJECTS ||--o{ PROJECT_DOCUMENTS : stores
    MILESTONES ||--o{ DAILY_REPORTS : logs
    MILESTONES ||--o| PAYMENT_TERMINS : unlocks
    DAILY_REPORTS ||--|{ PHOTO_EVIDENCES : attaches
    BUDGET_ITEMS ||--o{ EXPENSES : incurs
    EXPENSES ||--o| MATERIAL_ORDERS : references
    USERS ||--o{ APPROVALS : decides
    USERS ||--o{ COMMENTS : writes
    USERS ||--o{ NOTIFICATIONS : receives
    USERS ||--o{ AUDIT_LOGS : triggers

    USERS {
        uuid id PK
        string name
        string email UK
        string phone
        string role
        timestamp created_at
    }

    PROJECT_MEMBERS {
        uuid id PK
        uuid project_id FK
        uuid user_id FK
        string project_role
        timestamp invited_at
    }

    PROJECTS {
        uuid id PK
        string name
        string address
        date start_date
        date target_end_date
        decimal baseline_budget
        decimal revised_budget
        float retention_pct
        int retention_days
        string status
    }

    MILESTONES {
        uuid id PK
        uuid project_id FK
        string title
        int order_index
        float weight_pct
        float planned_pct
        float actual_pct
        string status
    }

    DAILY_REPORTS {
        uuid id PK
        uuid milestone_id FK
        uuid author_id FK
        date report_date
        text summary
        int worker_count
        string weather
        float progress_added
    }

    PHOTO_EVIDENCES {
        uuid id PK
        uuid report_id FK
        string file_url
        string thumbnail_url
        string caption
        double latitude
        double longitude
        timestamp captured_at
    }

    BUDGET_ITEMS {
        uuid id PK
        uuid project_id FK
        string category
        decimal planned_amount
        decimal revised_amount
        decimal actual_amount
    }

    EXPENSES {
        uuid id PK
        uuid budget_item_id FK
        string title
        string expense_type
        decimal amount
        date expense_date
        string receipt_url
    }

    MATERIAL_ORDERS {
        uuid id PK
        uuid expense_id FK
        string supplier_name
        string item_name
        float quantity
        string unit
        string delivery_status
        date delivered_at
    }

    PAYMENT_TERMINS {
        uuid id PK
        uuid project_id FK
        uuid milestone_id FK
        string termin_name
        boolean is_retention_termin
        decimal amount
        date due_date
        string status
        timestamp paid_at
    }

    CHANGE_ORDERS {
        uuid id PK
        uuid project_id FK
        string code UK
        string title
        text reason
        decimal cost_delta
        int schedule_delta_days
        string status
        timestamp decided_at
    }

    ISSUES {
        uuid id PK
        uuid project_id FK
        string title
        string priority
        boolean is_retention_claim
        string status
        timestamp resolved_at
    }

    PROJECT_DOCUMENTS {
        uuid id PK
        uuid project_id FK
        string doc_type
        string title
        int version
        string file_url
        string status
        timestamp uploaded_at
    }

    APPROVALS {
        uuid id PK
        uuid approver_id FK
        string target_type
        uuid target_id
        string status
        text notes
        timestamp decided_at
    }

    COMMENTS {
        uuid id PK
        uuid author_id FK
        string target_type
        uuid target_id
        text body
        timestamp created_at
    }

    NOTIFICATIONS {
        uuid id PK
        uuid user_id FK
        string title
        text message
        string channel
        boolean is_read
        timestamp sent_at
    }

    AUDIT_LOGS {
        uuid id PK
        uuid actor_id FK
        string action
        string entity_type
        uuid entity_id
        jsonb before_state
        jsonb after_state
        timestamp occurred_at
    }
```

### 8.2 Narasi Penjelasan ERD

Skema ERD diperluas menjadi **16 tabel ternormalisasi** dengan penambahan kunci:
- **`PROJECT_MEMBERS`**: Tabel asosiasi *many-to-many* antara `USERS` dan `PROJECTS` agar satu Homeowner bisa memiliki beberapa proyek (misal rumah utama + renovasi ruko), sekaligus mengundang kontraktor atau pengawas berbeda pada tiap proyek dengan hak akses spesifik (`project_role`).
- **`CHANGE_ORDERS` & `PROJECT_DOCUMENTS`**: Menyimpan riwayat kerja tambah/kurang beserta dokumen legal/teknis berversi.
- **`MATERIAL_ORDERS`**: Memungkinkan pelacakan detail logistik material (pemasok, kuantitas, satuan, status kirim) yang terhubung ke catatan `EXPENSES`.
- **`AUDIT_LOGS`**: Menggunakan tipe data `jsonb` PostgreSQL untuk menyimpan *snapshot* sebelum dan sesudah perubahan secara efisien dan mudah diindeks.
