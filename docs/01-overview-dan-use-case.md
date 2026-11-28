# 01. Overview, Use Case, Activity, & Interaction Overview Diagrams (UML 2.0+)

Dokumen ini memodelkan kebutuhan fungsional secara mendalam untuk sistem **Pantau Bangun** menggunakan **Use Case Diagram**, **Spesifikasi Detail Use Case**, **4 Activity Diagrams** (mencakup operasional harian, kontrol RAB, *Change Order*, serta *BAST & Masa Retensi*), dan **Interaction Overview Diagram**.

---

## 1. Use Case Diagram

### 1.1 Diagram Use Case Lengkap (16 Use Case)

```mermaid
flowchart LR
    HO(["👤 Homeowner\n(Pemilik Rumah)"])
    KT(["👷 Kontraktor / Mandor\n(Kolaborator Opsional)"])
    IN(["📐 Arsitek / Pengawas\n(Opsional)"])
    NS(["🔔 Notification\nGateway"])
    OS(["🗄️ Object Storage\n& PDF Engine"])

    subgraph Sistem["«system» Pantau Bangun Platform"]
        subgraph CoreProj["Manajemen Proyek & Dokumen"]
            UC01(["UC-01: Kelola Proyek & Jadwal"])
            UC02(["UC-02: Kelola Milestone & Bobot"])
            UC03(["UC-03: Kelola Brankas Dokumen\n(Gambar Kerja, SPK, PBG)"])
            UC04(["UC-04: Pantau Dashboard,\nKurva-S & EVM"])
        end

        subgraph FieldOps["Monitoring Lapangan & Mutu"]
            UC05(["UC-05: Catat / Tinjau Laporan Harian"])
            UC06(["UC-06: Unggah / Verifikasi Foto\nGeo-Tagged"])
            UC07(["UC-07: Laporkan & Verifikasi\nKendala (Snag List)"])
            UC08(["UC-08: Serah Terima (BAST 1 & 2)\n& Masa Retensi"])
        end

        subgraph Finance["Kontrol Biaya & Perubahan"]
            UC09(["UC-09: Kelola RAB & Pagu Kategori"])
            UC10(["UC-10: Catat Pengeluaran &\nBelanja Material + Nota"])
            UC11(["UC-11: Kelola & Setujui\nPembayaran Termin"])
            UC12(["UC-12: Ajukan & Setujui\nChange Order (Tambah/Kurang)"])
            UC13(["UC-13: Lakukan Approval Formal"])
        end

        subgraph Collab["Komunikasi & Pelaporan"]
            UC14(["UC-14: Diskusi & Komentar Kontekstual"])
            UC15(["UC-15: Terima Notifikasi & Peringatan"])
            UC16(["UC-16: Ekspor Laporan PDF / BAST"])
        end
    end

    HO --> UC01
    HO --> UC03
    HO --> UC04
    HO --> UC05
    HO --> UC07
    HO --> UC08
    HO --> UC09
    HO --> UC10
    HO --> UC11
    HO --> UC12
    HO --> UC13
    HO --> UC14
    HO --> UC15
    HO --> UC16

    KT -.-> UC05
    KT -.-> UC06
    KT -.-> UC07
    KT -.-> UC12
    KT -.-> UC14

    IN -.-> UC04
    IN -.-> UC06
    IN -.-> UC07
    IN -.-> UC14

    UC01 -. "<<include>>" .-> UC02
    UC05 -. "<<include>>" .-> UC06
    UC11 -. "<<include>>" .-> UC13
    UC12 -. "<<include>>" .-> UC13
    UC08 -. "<<include>>" .-> UC13
    UC07 -. "<<extend>>" .-> UC14
    UC04 -. "<<extend>>" .-> UC16

    UC03 --> OS
    UC06 --> OS
    UC16 --> OS
    UC15 --> NS
```

### 1.2 Narasi & Spesifikasi Detail Use Case Kritis

**Penjelasan Arsitektur Fungsional:**
Sistem dibagi menjadi 4 sub-domain fungsional utama agar mudah dipahami dan dikembangkan secara modular:
1. **Manajemen Proyek & Dokumen (`UC-01` s/d `UC-04`)**: Menyediakan fondasi proyek, bobot *milestone* (total harus 100%), brankas dokumen legal/teknis (*Blueprint*, SPK, PBG/IMB), serta dashboard analitik (Kurva-S & indeks EVM).
2. **Monitoring Lapangan & Mutu (`UC-05` s/d `UC-08`)**: Menjamin setiap progres fisik memiliki bukti foto ber-timestamp & koordinat (*geo-tagged*), kendali cacat mutu (*Snag List*), hingga proses serah terima bertahap (**BAST 1**, **Masa Retensi**, **BAST 2**).
3. **Kontrol Biaya & Perubahan (`UC-09` s/d `UC-13`)**: Mengatur RAB, pengeluaran harian/nota material (sangat penting untuk skema swakelola/borongan tenaga), termin berbasis *milestone*, dan mekanisme formal **Change Order (CCO)** untuk kerja tambah/kurang. Semua aksi berdampak finansial atau legal wajib melalui `UC-13 (Approval Formal)` via relasi `<<include>>`.
4. **Komunikasi & Pelaporan (`UC-14` s/d `UC-16`)**: Menyatukan diskusi per item, peringatan dini otomatis, dan ekspor dokumen PDF siap arsip.

#### Tabel Spesifikasi Use Case Kritis

| Atribut | UC-05: Catat & Tinjau Laporan Harian | UC-11: Kelola & Setujui Pembayaran Termin | UC-12: Ajukan & Setujui Change Order | UC-08: Serah Terima (BAST) & Retensi |
| --- | --- | --- | --- | --- |
| **Aktor** | Pelaksana / Homeowner | Homeowner (utama), Kontraktor (pengaju) | Homeowner & Kontraktor | Homeowner, Kontraktor, Pengawas |
| **Pre-Condition** | Proyek berstatus `IN_PROGRESS` dan minimal 1 *milestone* aktif. | *Milestone* terkait mencapai `100%` dan tidak ada kendala `CRITICAL` terbuka. | Proyek aktif; ditemukan kebutuhan perubahan desain, material, atau volume. | Seluruh *milestone* `100%` dan seluruh *Snag List* wajib telah `CLOSED`. |
| **Main Flow** | 1. Isi ringkasan kerja, jumlah tukang, cuaca, & kenaikan progres.<br>2. Unggah ≥ 1 foto lapangan.<br>3. Sistem validasi media, simpan data, hitung ulang progres & Kurva-S.<br>4. Homeowner meninjau laporan. | 1. Sistem/Kontraktor mengajukan termin (`PENDING_APPROVAL`).<br>2. Homeowner meninjau bukti progres & sisa RAB.<br>3. Homeowner menyetujui & unggah bukti transfer.<br>4. Status menjadi `PAID`, pengeluaran tercatat otomatis. | 1. Pihak pengaju mengisi deskripsi perubahan, estimasi selisih biaya (+/-), & dampak hari.<br>2. Sistem mensimulasikan dampak ke RAB & jadwal.<br>3. Homeowner menyetujui (`APPROVED`).<br>4. Sistem memperbarui pagu RAB & target selesai. | 1. Homeowner menyetujui **BAST 1** -> proyek masuk `RETENTION_PERIOD` (mis. 60 hari).<br>2. Selama retensi, cacat baru dicatat sebagai klaim retensi.<br>3. Setelah masa retensi selesai & klaim tuntas, Homeowner menyetujui **BAST 2** & mencairkan dana retensi 5%. |
| **Exception Flow** | Foto gagal validasi (>10MB / format ilegal) -> tolak unggahan. Homeowner menemukan cacat -> buka `UC-07 (Snag List)`. | Homeowner menolak termin -> status `REVISION_NEEDED` beserta catatan wajib; dana tidak dicairkan. | Homeowner menolak Change Order -> status `REJECTED`; RAB & jadwal tetap mengacu pada *baseline* awal. | Ditemukan kebocoran/retak saat masa retensi -> pencairan retensi ditahan hingga perbaikan diverifikasi `CLOSED`. |
| **Post-Condition** | Progres *milestone* & proyek terbarui; notifikasi terkirim. | Audit trail `Approval` tercatat; `Expense` terbukukan; status termin `PAID` (*immutable*). | Revisi RAB, jadwal, dan/atau nilai termin aktif tercatat di *audit log*. | Proyek berstatus `COMPLETED`; dokumen PDF BAST 1 & BAST 2 tersimpan di brankas dokumen. |

---

## 2. Activity Diagrams

### 2.1 Alur Monitoring Progres Harian hingga Persetujuan Termin (*Swimlane* + *Fork/Join*)

```mermaid
flowchart TD
    Start(("● Initial")) --> InputLaporan

    subgraph Pelaksana["Partition: Pelaksana Lapangan / Input Mandiri"]
        InputLaporan["Isi Aktivitas Harian, Jumlah Pekerja, Cuaca & % Progres"]
        UploadFoto["Unggah Foto Bukti Lapangan (Geo-Tagged)"]
        Perbaiki["Tindak Lanjuti Kendala & Unggah Foto Perbaikan"]
    end

    subgraph Sistem["Partition: Sistem Pantau Bangun"]
        ValidasiMedia{"Validasi Format,\nUkuran <= 10MB &\nMetadata EXIF?"}
        Fork1[["▬ Fork (Paralel) ▬"]]
        SimpanDB["Simpan DailyReport & PhotoEvidence"]
        HitungProgres["Hitung Ulang Bobot Milestone, Kurva-S & SPI"]
        KirimNotif["Kirim Push/WA/Email Notifikasi ke Homeowner"]
        Join1[["▬ Join ▬"]]
        CekSyaratTermin{"Milestone 100% &\nTidak Ada Issue Critical?"}
        TriggerTermin["Ubah Status Termin -> PENDING_APPROVAL"]
        UpdateKeuangan["Ubah Termin -> PAID, Catat Expense & AuditLog"]
    end

    subgraph Homeowner["Partition: Homeowner (Pemilik Rumah)"]
        Tinjau["Tinjau Laporan Harian & Foto Lapangan"]
        DecisionKualitas{"Kualitas & Progres\nSesuai Gambar Kerja?"}
        CatatKendala["Buat Issue / Snag List + Prioritas"]
        Approve["Review Rincian Termin & Berikan Approval"]
    end

    InputLaporan --> UploadFoto --> ValidasiMedia
    ValidasiMedia -- "[Tidak Valid]" --> UploadFoto
    ValidasiMedia -- "[Valid]" --> Fork1

    Fork1 --> SimpanDB
    Fork1 --> HitungProgres
    Fork1 --> KirimNotif

    SimpanDB --> Join1
    HitungProgres --> Join1
    KirimNotif --> Join1

    Join1 --> Tinjau --> DecisionKualitas
    DecisionKualitas -- "[Tidak Sesuai]" --> CatatKendala --> Perbaiki --> UploadFoto
    DecisionKualitas -- "[Sesuai]" --> CekSyaratTermin

    CekSyaratTermin -- "[Tidak]" --> FlowFinal(("⊗ Flow Final"))
    CekSyaratTermin -- "[Ya]" --> TriggerTermin --> Approve --> UpdateKeuangan --> ActivityFinal(("◎ Activity Final"))
```

**Narasi Penjelasan Activity 2.1:**
Diagram ini menunjukkan bagaimana sistem menjaga kualitas dan kecepatan secara bersamaan. Setelah foto bukti lolos validasi format dan ukuran, percabangan paralel (*Fork/Join*) memastikan persistensi data, kalkulasi ulang indeks jadwal (*SPI*), dan pengiriman notifikasi tidak saling menghambat. Gerbang keputusan `CekSyaratTermin` menerapkan aturan bisnis ketat: pengajuan termin hanya terbuka jika *milestone* mencapai 100% **dan** tidak ada kendala berprioritas `CRITICAL` yang masih terbuka.

---

### 2.2 Alur Kontrol Anggaran (RAB), Belanja Material, & Deteksi *Overbudget*

```mermaid
flowchart TD
    Start(("● Initial")) --> BuatRAB["Homeowner Menyusun Item RAB per Kategori\n(Struktur, Arsitektur, MEP, Material)"]
    BuatRAB --> LockBaseline["Kunci Baseline RAB Proyek"]
    LockBaseline --> JenisBiaya{"Sumber Pengeluaran"}

    JenisBiaya -- "[Pembayaran Termin]" --> CatatTermin["Auto-Catat dari Termin PAID"]
    JenisBiaya -- "[Belanja Material / Upah Mandiri]" --> InputNota["Input Transaksi Material + Unggah Foto Nota"]

    CatatTermin --> HitungEVM["Sistem Hitung Total Realisasi, Variance & CPI"]
    InputNota --> HitungEVM

    HitungEVM --> CekBatas{"Realisasi >= 90%\natau CPI < 0.90?"}
    CekBatas -- "[Ya]" --> Alert["Terbitkan Peringatan Overbudget & Kirim Notifikasi"]
    CekBatas -- "[Tidak]" --> UpdateGrafik["Perbarui Grafik Cashflow & Sisa Anggaran"]
    Alert --> UpdateGrafik
    UpdateGrafik --> EndNode(("◎ Activity Final"))
```

**Narasi Penjelasan Activity 2.2:**
Alur ini mendukung dua model pengelolaan keuangan sekaligus: pembayaran bertahap via **Termin** (untuk borongan) dan pencatatan **Belanja Material + Foto Nota** (untuk swakelola atau pengadaan material mandiri oleh Homeowner). Setiap transaksi langsung memicu kalkulasi **Cost Performance Index (CPI)** dan mengeluarkan peringatan dini jika serapan biaya menyentuh 90% atau indeks efisiensi biaya turun di bawah `0.90`.

---

### 2.3 Alur Pengajuan & Persetujuan *Change Order* (Kerja Tambah / Kurang)

```mermaid
flowchart TD
    Start(("● Initial")) --> Ajukan["Pengaju (Kontraktor/Homeowner) Membuat Draft Change Order\n(Deskripsi, Alasan, Estimasi Biaya +/-, Dampak Hari)"]
    Ajukan --> LampirDok["Lampirkan Gambar Revisi / Penawaran Harga"]
    LampirDok --> Simulasi["Sistem Simulasikan Dampak ke Total RAB & Target Selesai"]
    Simulasi --> ReviewHO["Homeowner Meninjau Dampak Biaya & Jadwal"]
    ReviewHO --> Keputusan{"Keputusan Homeowner"}

    Keputusan -- "[Minta Negosiasi / Revisi]" --> Ajukan
    Keputusan -- "[Tolak]" --> SetReject["Ubah Status -> REJECTED & Catat Alasan"]
    Keputusan -- "[Setujui]" --> ForkCO[["▬ Fork ▬"]]

    ForkCO --> UpdateRAB["Perbarui Pagu RAB (Addendum)"]
    ForkCO --> UpdateJadwal["Sesuaikan Target Tanggal Selesai & Milestone"]
    ForkCO --> AuditCO["Simpan Approval & Generate Addendum PDF"]

    UpdateRAB --> JoinCO[["▬ Join ▬"]]
    UpdateJadwal --> JoinCO
    AuditCO --> JoinCO

    SetReject --> EndNode(("◎ Activity Final"))
    JoinCO --> EndNode
```

**Narasi Penjelasan Activity 2.3:**
Dalam pembangunan rumah, perubahan spesifikasi di tengah jalan (misalnya mengganti keramik standar ke granit atau menambah kanopi carport) sering menjadi sumber sengketa biaya. Diagram ini memastikan setiap perubahan harus melewati **simulasi dampak biaya dan jadwal** terlebih dahulu. Hanya setelah disetujui Homeowner, sistem mengeksekusi pembaruan pagu RAB, penyesuaian jadwal, dan pembuatan dokumen *Addendum* secara paralel.

---

### 2.4 Alur Serah Terima (**BAST 1**), Masa Retensi, & Serah Terima Final (**BAST 2**)

```mermaid
flowchart TD
    Start(("● Initial")) --> CekAkhir{"Semua Milestone 100% &\nSemua Snag List CLOSED?"}
    CekAkhir -- "[Belum]" --> TahanBAST["Tahan BAST 1 — Selesaikan Sisa Pekerjaan/Kendala"]
    TahanBAST --> CekAkhir

    CekAkhir -- "[Ya]" --> Inspeksi1["Homeowner Melakukan Inspeksi Akhir Lapangan"]
    Inspeksi1 --> SignBAST1["Homeowner Menyetujui BAST 1 (Serah Terima Sementara)"]
    SignBAST1 --> MasukRetensi["Sistem Ubah Proyek -> RETENTION_PERIOD\n(Tahan Dana Retensi 5% selama 30-90 Hari)"]

    MasukRetensi --> PantauRetensi{"Ditemukan Cacat\nSelama Masa Retensi?"}
    PantauRetensi -- "[Ya]" --> KlaimRetensi["Buka Issue Klaim Retensi -> Perbaikan -> Verifikasi CLOSED"]
    KlaimRetensi --> PantauRetensi

    PantauRetensi -- "[Tidak / Masa Retensi Berakhir]" --> CekKlaim{"Semua Klaim Retensi\nSudah CLOSED?"}
    CekKlaim -- "[Belum]" --> KlaimRetensi
    CekKlaim -- "[Ya]" --> SignBAST2["Homeowner Menyetujui BAST 2 & Mencairkan Retensi 5%"]
    SignBAST2 --> SelesaiProyek["Ubah Status Proyek -> COMPLETED & Arsipkan Dokumen"]
    SelesaiProyek --> EndNode(("◎ Activity Final"))
```

**Narasi Penjelasan Activity 2.4:**
Diagram ini melindungi Homeowner dari kerusakan pasca-pembangunan (seperti atap bocor saat hujan pertama atau dinding rembes). Sistem memisahkan **BAST 1** (serah terima fisik awal) dan **BAST 2** (serah terima final setelah masa pemeliharaan selesai). Dana retensi sebesar 5% baru dapat dicairkan apabila seluruh klaim perbaikan selama masa retensi telah diverifikasi tuntas (`CLOSED`).

---

## 3. Interaction Overview Diagram

```mermaid
flowchart TD
    Start(("● Initial")) --> RefAuth["ref: Autentikasi JWT & Otorisasi RBAC"]
    RefAuth --> CekAuth{"Token Valid & Punya Akses?"}
    CekAuth -- "[Tidak]" --> ErrAuth["Tampilkan Error 401/403"] --> EndNode(("◎ Activity Final"))
    CekAuth -- "[Ya]" --> TampilDash["ref: Communication 2.1 & 2.2\nMuat Dashboard, Kurva-S & EVM"]

    TampilDash --> PilihAksi{"Pilih Skenario Interaksi"}

    PilihAksi -- "[Laporan Harian]" --> RefSeq1["ref: Sequence 1.1\nInput & Review Laporan Harian"]
    PilihAksi -- "[Pembayaran Termin]" --> RefSeq2["ref: Sequence 1.2\nPengajuan & Approval Termin"]
    PilihAksi -- "[Kendala Lapangan]" --> RefSeq3["ref: Sequence 1.3\nPelaporan & Penyelesaian Snag List"]
    PilihAksi -- "[Change Order]" --> RefSeq4["ref: Sequence 1.4\nPengajuan & Approval Change Order"]
    PilihAksi -- "[BAST & Retensi]" --> RefSeq5["ref: Sequence 1.5\nSerah Terima BAST 1, Retensi & BAST 2"]

    RefSeq1 --> LoopCek{"Lanjutkan Sesi Monitoring?"}
    RefSeq2 --> LoopCek
    RefSeq3 --> LoopCek
    RefSeq4 --> LoopCek
    RefSeq5 --> LoopCek

    LoopCek -- "[Ya]" --> TampilDash
    LoopCek -- "[Tidak]" --> EndNode
```

**Narasi Penjelasan Interaction Overview Diagram:**
Interaction Overview Diagram ini berfungsi sebagai peta navigasi seluruh interaksi dinamis pada dokumen [03-behavioral-diagrams.md](03-behavioral-diagrams.md). Diagram memulai dengan validasi autentikasi dan otorisasi RBAC, dilanjutkan dengan pemuatan dashboard (yang merujuk pada dua **Communication Diagram**), lalu bercabang ke lima **Sequence Diagram** inti sesuai kebutuhan operasional Homeowner.
