# 04. Aturan Bisnis, Formula EVM, Matriks RBAC, & Persyaratan Non-Fungsional

Dokumen ini melengkapi pemodelan UML 2.0+ dengan spesifikasi **aturan bisnis (Business Rules)**, **formula matematis monitoring konstruksi**, **matriks hak akses (RBAC)**, dan **persyaratan non-fungsional (NFR)** yang menjadi acuan implementasi teknis sistem **Pantau Bangun**.

---

## 1. Formula Progres Tertimbang & Earned Value Management (EVM)

Untuk memberikan angka progres yang objektif bagi Homeowner, sistem menggunakan metode **Weighted Milestone Progress** dan **Earned Value Management (EVM)**:

### 1.1 Progres Fisik Keseluruhan (*Weighted Progress*)

Setiap *milestone* $i$ memiliki bobot persentase $w_i$ (di mana $\sum_{i=1}^{n} w_i = 100\%$) dan progres aktual $p_i \in [0, 100]$. Progres keseluruhan proyek $P_{\text{total}}$ dihitung sebagai:

$$P_{\text{total}} = \sum_{i=1}^{n} \left( \frac{w_i}{100} \times p_i \right)$$

### 1.2 Indeks Kinerja Jadwal (SPI) & Biaya (CPI)

Dengan $B_{\text{rev}}$ sebagai *Revised Budget* (RAB awal + seluruh *Change Order* berstatus `APPROVED`):

- **Planned Value (PV)**: Nilai pekerjaan yang seharusnya selesai hingga hari ini berdasarkan jadwal rencana:
  $$PV = B_{\text{rev}} \times \frac{P_{\text{planned}}}{100}$$
- **Earned Value (EV)**: Nilai pekerjaan yang benar-benar telah tercapai di lapangan:
  $$EV = B_{\text{rev}} \times \frac{P_{\text{total}}}{100}$$
- **Actual Cost (AC)**: Total biaya aktual yang telah dibayarkan (Termin `PAID` + Pengeluaran Material/Upah).
- **Schedule Performance Index (SPI)** dan **Cost Performance Index (CPI)**:
  $$SPI = \frac{EV}{PV}, \qquad CPI = \frac{EV}{AC}$$

| Nilai Indeks | Interpretasi Jadwal (`SPI`) | Interpretasi Biaya (`CPI`) | Tindakan Sistem Otomatis |
| --- | --- | --- | --- |
| **>= 1.00** | Tepat waktu atau lebih cepat (*Ahead of Schedule*) | Sesuai atau hemat anggaran (*Under Budget*) | Status indikator **Hijau (Aman)** |
| **0.90 – 0.99** | Keterlambatan ringan (*Minor Delay*) | Sedikit di atas anggaran | Status indikator **Kuning (Waspada)** |
| **< 0.90** | Keterlambatan signifikan (*Critical Delay*) | Pembengkakan biaya (*Overbudget*) | Status indikator **Merah** + kirim notifikasi peringatan ke Homeowner |

---

## 2. Aturan Bisnis Kunci (*Domain Business Rules*)

| Kode | Aturan Bisnis | Deskripsi & Penegakan di Sistem |
| --- | --- | --- |
| **BR-01** | **Total Bobot Milestone = 100%** | Proyek tidak dapat berpindah dari `PLANNING` ke `IN_PROGRESS` sebelum total `weightPercentage` seluruh *milestone* tepat berjumlah `100%`. |
| **BR-02** | **Bukti Visual Wajib** | Setiap `DailyReport` dan penyelesaian `IssueSnag` (`RESOLVED`) wajib melampirkan minimal 1 foto (`PhotoEvidence`) dengan validasi ukuran ≤ 10 MB dan ekstraksi metadata EXIF. |
| **BR-03** | **Penguncian Termin oleh Mutu** | `PaymentTermin` hanya dapat berpindah ke `PENDING_APPROVAL` apabila *milestone* terkait berstatus `COMPLETED` dan jumlah kendala berprioritas `CRITICAL` pada proyek sama dengan `0`. |
| **BR-04** | **Immutability Transaksi Lunas** | `PaymentTermin` yang sudah berstatus `PAID` tidak dapat diubah nominalnya atau dihapus. Koreksi biaya hanya boleh dilakukan melalui transaksi penyesuaian atau `ChangeOrder`. |
| **BR-05** | **Simulasi Wajib Change Order** | Pengajuan `ChangeOrder` wajib melalui kalkulasi dampak biaya (`costDelta`) dan dampak waktu (`scheduleDeltaDays`) serta hanya berlaku setelah `Approval` Homeowner. |
| **BR-06** | **Perlindungan Masa Retensi** | Secara default, `5%` dari total nilai kontrak ditahan sebagai termin retensi selama `30–90 hari` pasca `BAST 1`. Pencairan (`BAST 2`) hanya diizinkan jika seluruh `IssueSnag` bertanda `isRetentionClaim = true` berstatus `CLOSED`. |

---

## 3. Matriks Hak Akses (Role-Based Access Control / RBAC)

| Modul / Aksi | Homeowner (Pemilik) | Kontraktor / Mandor (Opsional) | Arsitek / Pengawas (Opsional) |
| --- | :-: | :-: | :-: |
| Buat / Edit Proyek, RAB, & Jadwal | ✅ Penuh | 👁️ Lihat | 👁️ Lihat |
| Input Laporan Harian & Foto | ✅ Ya (Swakelola) | ✅ Ya | 👁️ Lihat & Komentar |
| Verifikasi / Tolak Progres Milestone | ✅ Ya | ❌ Tidak | ✅ Rekomendasi |
| Catat Belanja Material & Nota | ✅ Ya | ✅ Input (Butuh Review) | 👁️ Lihat |
| Ajukan Pembayaran Termin | ✅ Ya | ✅ Ajukan | 👁️ Lihat |
| **Setujui / Tolak Pembayaran Termin** | ✅ **Eksklusif** | ❌ Tidak | ❌ Tidak |
| Buat / Ajukan Change Order | ✅ Ya | ✅ Ajukan | ✅ Rekomendasi |
| **Setujui / Tolak Change Order** | ✅ **Eksklusif** | ❌ Tidak | ❌ Tidak |
| Laporkan Kendala (Snag List) | ✅ Ya | ✅ Ya | ✅ Ya |
| Tandai Kendala `RESOLVED` (Perbaikan) | ✅ Ya | ✅ Ya | ❌ Tidak |
| **Verifikasi & Tutup Kendala (`CLOSED`)** | ✅ **Eksklusif** | ❌ Tidak | ✅ Rekomendasi |
| **Tanda Tangan BAST 1 & BAST 2** | ✅ **Eksklusif** | ✅ Paraf Pelaksana | ✅ Saksi Teknis |

---

## 4. Persyaratan Non-Fungsional (Non-Functional Requirements)

1. **Keamanan & Privasi**:
   - Autentikasi berbasis JWT (*short-lived access token* + *refresh token rotation*) dan enkripsi transport **TLS 1.3**.
   - Foto lapangan dan dokumen legal (SPK, PBG, BAST) di S3 diakses menggunakan *Pre-Signed URL* berbatas waktu agar tidak terekspos publik.
2. **Integritas & Auditability**:
   - Seluruh operasi persetujuan (`Approval`), perubahan status termin, *Change Order*, dan BAST dicatat ke `AUDIT_LOGS` secara *append-only* dengan retensi 7 tahun.
3. **Kinerja & Skalabilitas**:
   - Optimasi gambar otomatis (WebP + *thumbnail*) di lapisan CDN agar waktu muat galeri foto < 1,5 detik pada jaringan seluler.
   - Metrik analitik EVM di-cache di Redis (TTL 5 menit) dan dieksekusi pada PostgreSQL *Read Replica*.
4. **Ketersediaan & Pemulihan Bencana (DR)**:
   - Target *uptime* ≥ 99,5% dengan *multi-AZ pod deployment* dan pencadangan basis data harian (*Point-in-Time Recovery / PITR*).
