# FLOW.md — Jogja Transit (Kelompok 31, Kota Yogyakarta)

> **Main Context & Kontrak Teknis Permanen.** Setiap perubahan arsitektur, rute aplikasi, kontrak data, atau stack teknologi **WAJIB** merujuk dan memperbarui dokumen ini terlebih dahulu sebelum implementasi kode dilakukan.

---

## 1. Metadata, Konteks SSOT & Keputusan Desain

| Parameter | Nilai / Ketetapan SSOT |
|---|---|
| **Nama Produk** | **Jogja Transit** (basis path `/`) |
| **Kelompok & Wilayah** | Kelompok 31 — Kota Yogyakarta (Aglomerasi **Kartamantul**: Kota Yogyakarta, Kab. Sleman, Kab. Bantul) |
| **Tim Proyek** | Evan Christian Nainggolan (`5027241026`), Nadia Fauziazahra Kusumastuti (`5027241094`), Mohamad Arkan Zahir Asyafiq (`5027241120`) |
| **SSOT Primer** | [Kelompok31_YOGYAKARTA (3).xlsx](file:///c:/Users/asus/OneDrive/Documents/WebDev_BigProject/k31_yogyakarta/context/Kelompok31_YOGYAKARTA%20(3).xlsx) (Modul 1.1–1.4, 2.1–2.4, 3.1) |
| **Aturan UI/Anti-Slop** | [anti-slop.md](file:///c:/Users/asus/OneDrive/Documents/WebDev_BigProject/k31_yogyakarta/.agent/anti-slop.md) |
| **Isu Prioritas (APKL 19, USG 15, Rank 1)** | Beban Kemacetan Lalu Lintas Komuter vs Kapasitas Jaringan Jalan pada jam sibuk (`06.45–07.45` & `16.15–17.15 WIB`; `>60%` arus berasal dari aglomerasi; modal share angkutan umum `<10%` vs kendaraan pribadi `>80%`) |
| **3 Akar Masalah Utama** | (1) Ketiadaan simpul *Park-and-Ride* terintegrasi + lemahnya koneksi *first-mile/last-mile*; (2) Belum terpadunya tata kelola & tarif lintas wilayah Kartamantul; (3) Pengaturan persimpangan (ATCS) & data lalu lintas antar-OPD belum adaptif *real-time* |
| **Pemetaan Pilar Smart City** | **Utama:** `Smart Living` — **Pendukung:** `Smart Governance`, `Smart Economy`, `Smart Environment` — **Tidak Relevan:** `Smart Branding`, `Smart Society` |
| **Paket Solusi Terpilih (AHP & WDM)** | **Alternatif A — Jogja Transit — Ethernet** (Skor WDM `3,45` vs `C/4G: 3,26` & `B/Wi-Fi: 3,17`; CR AHP `2,5%`; bobot Reliabilitas `39,8%`, Keamanan `24,1%`, Biaya `17,1%`, Implementasi `11,7%`, Cakupan `7,2%`) |
| **Scope Pilot (Disetujui)** | **1 lokasi Park-and-Ride pilot** (1 lajur masuk + 1 lajur keluar terpisah, konfigurasi pilot terdefinisi) + **2 ruas akses penyangga** |
| **Library Peta (Disetujui)** | **MapLibre GL JS** dengan tile bebas biaya lisensi (Protomaps / OpenStreetMap) |
| **Halaman `/tentang` & Auth Offline** | `/tentang` statis dari SSOT (`"use cache"`); sesi JWT petugas disimpan aman di **IndexedDB** untuk input *offline-first* |

### Baseline Profil Kota Yogyakarta (Modul 1.1–1.4)
- **Demografi & Ruang:** Luas wilayah `32,82 km²`, jumlah penduduk `415.605 jiwa` (Open Data 2024; `415.779 jiwa` di dokumen pembanding), kepadatan `12.664 jiwa/km²` (`12.669 jiwa/km²` di lembar validasi).
- **Ekonomi & Sosial:** PDRB per kapita `Rp140,64 juta` (2024), TPT `5,72%` (2025), penduduk miskin `6,14%` (2025), IPM `89,53` (2025 — Sangat Tinggi).
- **Infrastruktur & Lingkungan:** Panjang jalan `233,24 km` (Sheet `1.1`, sumber Open Data PUPKP 2024; tercatat `232,24 km` di Sheet `1.2–1.4` — catat referensi sumber bila dikutip), `18` unit puskesmas, timbulan sampah `300,64 ton/hari`, RTH total `23,35%` (RTH publik `8,06%` / `265 ha` vs target minimum UU `20%` / `656,38 ha`; RTH privat `15,30%`).

### Batasan Eksplisit PoC (Wajib Ditegakkan di Seluruh UI & API)
1. **Non-ATCS:** Sistem tidak mengendalikan lampu lalu lintas atau terhubung ke API ATCS tanpa izin resmi.
2. **Non-Real-Time Bus Tracking:** Jadwal angkutan umum bersumber dari data statis/GTFS berizin beserta tanggal versinya — dilarang mengklaim posisi bus *real-time* fiktif.
3. **Kejujuran Data Simulasi:** Selama feed GTFS operator, lokasi fisik, atau sensor lapangan belum terpasang, seluruh data demo PoC wajib berlabel **`Simulasi PoC`**, data input petugas berlabel **`Manual`**, dan fitur tanpa feed berizin menampilkan **`Data tidak tersedia`**.
4. **Zero PII (Kepatuhan UU PDP):** Tidak pernah merekam, menyimpan, memproses, atau mengekspor citra wajah, nomor plat kendaraan, akun komuter, ataupun koordinat GPS individu.

---

## 2. Arsitektur Sistem Lengkap (4 Lapis & Aliran Data DFD)

### 2.1 Diagram Arsitektur 4 Lapis

```mermaid
flowchart LR
  subgraph EDGE ["Lapisan 1: Perangkat (Edge & Lapangan)"]
    S1["2 Set Sensor OMRON E3Z-T61\n(12-24V NPN, Lajur Masuk & Keluar)"] -->|"Pulsa NPN -> Optoisolasi 3,3V"| PI["Gateway Raspberry Pi 4 (4 GB)\nAgent Lokal + Validasi 0-Cap"]
    PI <-->|"WAL Mode (Antrean Offline 30m)"| SQLITE["SQLite Local Buffer\n(D1: Event UUID + Timestamp)"]
    PH["2 Ponsel Petugas Lapangan\n(PWA Offline-First)"]
  end

  subgraph NET ["Lapisan 2: Jaringan (Network)"]
    ETH["Ethernet UTP Cat6 -> VLAN Berizin\n-> Uplink WAN (HTTPS / TLS 1.3)"]
    CEL["Jalur Seluler Terenkripsi\n(HTTPS + Bearer JWT Petugas)"]
  end

  subgraph PLATFORM ["Lapisan 3: Platform (Backend & Core Services)"]
    API["Next.js 16 Core Gateway & Node.js 26 API\n(/api/v1/* + Zod v4 + SSE Stream)"]
    PG["PostgreSQL 18 (Subnet Privat, TLS)\n(D2: Slot, Ruas, Log Audit, uuidv7)"]
    OTP["OpenTripPlanner 2.x (Dedicated)\n(D3: OSM Yogyakarta + GTFS Store)"]
    ALR["Mesin Kesegaran & Peringatan\n(Okupansi >=90% / Stale >120d / Gangguan)"]
    RBAC["Modul RBAC, Audit & Rekap CSV\n(D4: Agregat Non-PII)"]
  end

  subgraph APP ["Lapisan 4: Aplikasi (Next.js 16 Multi-Peran)"]
    PUB["PWA Komuter / Warga\n(/, /rute, /jadwal, /tentang - Zero PII)"]
    FLD["PWA Petugas Lapangan\n(/petugas - IndexedDB Sync)"]
    DSH["Dashboard Dishub / Operator\n(/admin, /admin/rekap, /admin/audit)"]
  end

  PI -->|"Push per 60d & ACK (DF-04)"| ETH --> API
  PH -->|"Koreksi & Ruas (DF-05, DF-06)"| CEL --> API
  API <-->|"TCP/TLS Drizzle ORM (DF-07, DF-08)"| PG
  API <-->|"REST/GraphQL Routing (DF-10, DF-11)"| OTP
  API --> ALR --> API
  PG --> RBAC
  API -->|"SSE / HTTPS (DF-14)"| PUB
  PUB -->|"Query Rute (DF-12, DF-13)"| API
  API <-->|"Batch Sync Idempoten"| FLD
  RBAC -->|"Telemetri, Alert & CSV (DF-17, DF-18)"| DSH
```

### 2.2 Spesifikasi Komponen Per Lapisan

| Lapisan | Komponen | Teknologi Terpilih | Fungsi Utama | Keterkaitan SSOT |
|---|---|---|---|---|
| **1. Perangkat** | Sensor gerbang & konversi sinyal | 2x OMRON E3Z-T61 (IP67, jangkauan 15 m, respons maks. 1 ms) + antarmuka optoisolasi `3,3V` | Mendeteksi kendaraan pada 1 lajur masuk dan 1 lajur keluar terpisah tanpa identifikasi individu | `F01`, `NF03`, `NF05`, `DF-01` |
| **1. Perangkat** | Edge gateway & buffer lokal | Raspberry Pi 4 Model B (4 GB) + agent lokal + **SQLite** (WAL mode) | Menghitung masuk/keluar, memvalidasi rentang `0..kapasitas`, menyimpan antrean offline dengan UUID unik (`30 menit`), kirim per `≤60 detik` | `F01`, `NF02`, `NF04`, `DF-02`, `DF-03` |
| **1. Perangkat** | Perangkat petugas ruas | 2 ponsel petugas dengan PWA | Pencatatan pengamatan agregat kondisi lalu lintas pada 2 ruas akses & koreksi manual parkir | `F05`, `F07`, `DF-05`, `DF-06` |
| **2. Jaringan** | Uplink gateway utama | **Ethernet** UTP Cat6 → Switch/Router VLAN berizin → Internet lokasi → **HTTPS/TLS 1.3** | Mengirim *event batch* & *heartbeat* setiap `60 detik` serta menerima ACK/konfigurasi; tidak membuka port DB ke internet | `NF02`, `NF04`, `NF05`, `T2.3` (Skor WDM `3,45`) |
| **2. Jaringan** | Uplink petugas lapangan | Koneksi seluler berizin + **HTTPS/TLS** + Bearer JWT | Mengirim koreksi manual & laporan kepadatan ruas secara terautentikasi | `F05`, `F07`, `NF05` |
| **3. Platform** | Core Web/API & Streaming | **Next.js 16** (App Router, `standalone`) di **Node.js 26 Active LTS** + **Zod v4** + **SSE** | Validasi skema, filter *Zero PII*, hitung sisa petak (`kapasitas - terisi`), *push* status lewat SSE, dan orkestrasi RBAC | `F01–F08`, `NF01`, `NF02`, `NF05` |
| **3. Platform** | Basis data utama (`D2`) | **PostgreSQL 18** (subnet privat, koneksi TLS, `uuidv7()`, **Drizzle ORM**) | Menyimpan status okupansi aktif, idempotensi `event_id`, kondisi 2 ruas, insiden, log audit *immutable*, dan rekap harian | `F01`, `F07`, `F08`, `NF04`, `NF05`, `DF-07`, `DF-08` |
| **3. Platform** | Mesin rute multimoda (`D3`) | **OpenTripPlanner 2.x** (container terpisah) + OSM Yogyakarta + GTFS statis | Menghitung rencana perjalanan multimoda (*Park-and-Ride* + Trans Jogja/KRL + *last-mile*) dan jadwal halte | `F03`, `F04`, `DF-09` s.d. `DF-13` |
| **3. Platform** | Mesin peringatan & ekspor (`D4`) | Modul evaluator server + generator streaming `text/csv` | Memicu alert `okupansi ≥90%`, `stale >120 detik`, atau gangguan layanan; mengekspor rekap CSV bebas PII | `F02`, `F06`, `F08`, `DF-15` s.d. `DF-18` |
| **4. Aplikasi** | 3 Klien Web/PWA | **React 19** + **Tailwind CSS v4** + **@serwist/next** + **idb** + **MapLibre GL JS** | PWA Komuter (`/`), PWA Petugas *offline-first* (`/petugas`), Dashboard Dishub/Operator (`/admin`) | `F02–F08`, `NF01–NF05` |

### 2.3 Matriks Pemetaan Alur Data DFD (`DF-01` s.d. `DF-18`)

| ID Alur | Sumber → Tujuan | Payload & Mekanisme | Endpoint / Implementasi |
|---|---|---|---|
| `DF-01`, `DF-02`, `DF-03`, `DF-04` | `[E1]` Kendaraan → `[P 1.0]` Pi 4 ↔ `[D1]` SQLite → `[P 2.0]` API | Pulsa optoisolasi (`DF-01`) → queue UUID lokal WAL (`DF-02`, `DF-03`) → batch & heartbeat `60d` via HTTPS/TLS (`DF-04`) | Edge daemon → `POST /api/v1/edge/telemetry` |
| `DF-05`, `DF-06` | `[E2]` Petugas → `[P 2.0]` & `[P 3.0]` API | Koreksi manual petak (`DF-05`) & pengamatan agregat 2 ruas (`DF-06`) via PWA (`IndexedDB` sync) | `POST /api/v1/field/reconcile`, `/api/v1/field/corridors` |
| `DF-07`, `DF-08` | `[P 2.0]` & `[P 3.0]` → `[D2]` PostgreSQL | Status okupansi tervalidasi (`0..kapasitas`), log *before/after* (`DF-07`), status 2 ruas (`DF-08`) | Drizzle transaction ke PostgreSQL (TLS) |
| `DF-09`, `DF-10`, `DF-11` | `[E5]` Operator → `[D3]` GTFS Store ↔ `[P 4.0]` OTP ← `[D2]` PostgreSQL | Feed GTFS berizin (`DF-09`), cek slot parkir (`DF-10`), & graf rute (`DF-11`) ke mesin OTP | Impor GTFS terversi & internal REST ke OTP 2.x |
| `DF-12`, `DF-13` | `[E3]` Komuter ↔ `[P 4.0]` OTP (via API) | Kueri asal–tujuan–waktu (`DF-12`) → rencana multimoda + waktu `Estimasi` (`DF-13`, atau fallback) | `POST /api/v1/public/plan` |
| `DF-14` | `[P 2.0]` & `[P 3.0]` → `[E3]` Komuter | Sisa petak, kondisi 2 ruas, status *stale* `>120d`, peringatan `≥90%`/gangguan | `GET /api/v1/stream` (SSE) & `/api/v1/public/*` |
| `DF-15`, `DF-16`, `DF-17`, `DF-18` | `[D2]` → `[P 5.0]` & `[P 3.0]` → `[D4]` & `[E4]` Dishub | Query riwayat (`DF-15`), arsip rekap agregat non-PII (`DF-16`), dasbor & CSV (`DF-17`), alert `>120d`/gangguan (`DF-18`) | `/admin/*`, `GET /api/v1/admin/reports/export`, `/audit` |

### 2.4 Skema Data Inti (PostgreSQL 18 + Drizzle ORM & IndexedDB)

- **`park_and_ride_locations`**: `id`, `slug`, `name`, `lat`, `lng`, `capacity`, `operating_hours`, `is_simulated` (boolean).
- **`occupancy_snapshots`**: `location_id`, `occupied_count` (`0..capacity`), `source_type` (`sensor` \| `manual` \| `simulation`), `last_sensor_at`, `updated_at`, `updated_by`.
- **`occupancy_events`**: `id` (`uuidv7` — **idempotency key** `NF04`), `location_id`, `delta` (`+1`/`-1`/koreksi), `resulting_count`, `source_type`, `recorded_at`, `received_at`.
- **`corridor_observations`**: `id` (`uuidv7`), `corridor_code` (`RUAS_1` \| `RUAS_2`), `corridor_name`, `metric_label`, `metric_value`, `metric_unit`, `congestion_level` (`lancar` \| `padat` \| `macet`), `source_type`, `observed_at`, `officer_id`.
- **`service_incidents`**: `id`, `target_type` (`park_and_ride` \| `transit` \| `corridor`), `severity`, `title`, `description`, `source_actor`, `is_active`, `reported_at`, `resolved_at`.
- **`transit_gtfs_metadata`**: `id`, `operator_name`, `version_date`, `feed_status` (`verified` \| `simulation` \| `unavailable`), `stops_json`, `routes_json`.
- **`audit_logs`** (*append-only*): `id` (`uuidv7`), `actor_id`, `actor_role`, `entity_type`, `entity_id`, `source_type`, `before_value` (jsonb), `after_value` (jsonb), `reason`, `created_at`.
- **`users_rbac`**: `id`, `username`, `password_hash`, `role` (`petugas` \| `operator` \| `dishub` \| `admin`), `is_active` *(terpisah total dari tabel agregat publik/ekspor)*.
- **IndexedDB (`jogja-transit-field-db`)**: store `auth_session` (JWT terenkripsi/terbatas sesi perangkat petugas), `pending_mutations` (`id` UUID, `endpoint`, `payload`, `created_at`, `synced`), dan `cached_status` (snapshot terakhir lokasi & 2 ruas).

---

## 3. User Flow Lengkap Per Peran

### 3.1 Komuter / Warga (`E3` — Publik, Zero PII)

```mermaid
flowchart TD
  START["Komuter buka / (Tanpa Login, Zero PII)"] --> CHECK{"Status Kesegaran Data?"}
  CHECK -->|"<= 120 detik & terisi < 90%"| GREEN["Badge HIJAU: Slot Tersedia\n(Tampil sisa petak + jam update + label sumber)"]
  CHECK -->|">= 90% kapasitas"| AMBER["Badge AMBER: Hampir Penuh (F06)\nPeringatan dini tampil"]
  CHECK -->|"Tersedia = 0"| RED["Badge MERAH: Parkir Penuh\nSaran pantau kondisi atau moda lain"]
  CHECK -->|"> 120 detik tanpa update"| STALE["Badge ABU/AMBER: Data Kedaluwarsa (>120d)\nJangan tampilkan sebagai real-time terkini"]

  GREEN & AMBER & RED & STALE --> RUAS["Lihat Indikator 2 Ruas Akses (F05)\n(Satuan, periode, sumber, atau 'Data tidak tersedia')"]
  RUAS --> NAV{"Aksi Komuter"}
  NAV -->|"Rencanakan Perjalanan"| RUTE["Buka /rute (F04)\nInput Asal, Tujuan, Waktu"]
  RUTE --> OTPCHECK{"Koneksi & GTFS Tersedia?"}
  OTPCHECK -->|"Ya"| PLAN["Tampil min. 1 Rencana Multimoda\n(Akses P&R -> Halte -> Trans Jogja/KRL -> Tujuan)\nLabel waktu: 'Estimasi'"]
  OTPCHECK -->|"Tidak / Belum berizin"| NOPLAN["Nyatakan 'Koneksi / data tidak tersedia'\n(Bukan jadwal rekaan)"]
  NAV -->|"Cek Halte & Jadwal"| JADWAL["Buka /jadwal (F03)\nDaftar halte penghubung, rute, jam layanan,\nsumber & tanggal versi (Non-real-time bus)"]
  NAV -->|"Info Sistem & Privasi"| TENTANG["Buka /tentang\nProfil Kota Yogyakarta & Jaminan Zero PII"]
```

### 3.2 Petugas Lapangan (`E2` — PWA Offline-First + IndexedDB)

```mermaid
flowchart TD
  LOGIN["Buka /masuk -> Login akun petugas"] --> JWT["Terima JWT -> Simpan sesi di IndexedDB\nRedirect ke /petugas"]
  JWT --> NET{"Status Koneksi Perangkat?"}
  NET -->|"Online"| FETCH["Ambil status terbaru Park-and-Ride, 2 ruas & insiden\nSimpan salinan ke IndexedDB"]
  NET -->|"Offline"| CACHE["Muat snapshot terakhir dari IndexedDB\nTampilkan banner 'Mode Offline'"]

  FETCH & CACHE --> ACT{"Pilih Tugas Lapangan"}
  ACT -->|"Pengamatan 2 Ruas (F05)"| F5["Pilih Ruas 1 / Ruas 2 -> Isi hitungan/status,\nsatuan & periode -> Simpan"]
  ACT -->|"Koreksi Manual Parkir (F07)"| F7["Input kapasitas / terisi aktual (0..kapasitas)\n+ alasan rekonsiliasi -> Simpan (Label: Manual)"]
  ACT -->|"Gangguan / Jadwal (F06, F07)"| F6["Catat/tutup gangguan layanan + asal pelapor\natau perbarui info jadwal"]

  F5 & F7 & F6 --> QUEUE{"Online Saat Kirim?"}
  QUEUE -->|"Ya"| SEND["POST /api/v1/field/* dengan UUID event_id\nServer tulis DB + catat Audit (before -> after)"]
  QUEUE -->|"Tidak / Gagal jaringan"| IDB["Simpan mutasi ke IndexedDB ('synced: false')\nTampilkan badge 'X antrean menunggu sinkronisasi'"]
  IDB -->|"Event 'online' / Klik Sinkronkan"| SYNC["Batch sync idempoten ke /api/v1/field/*\nServer abaikan UUID duplikat -> Tandai 'synced: true'"]
```

### 3.3 Admin Dishub & Operator (`E4` — Konsol Monitoring, Analitik & Audit)

```mermaid
flowchart TD
  ALOGIN["/masuk -> Login peran dishub / operator / admin"] --> DASH["/admin (Console Operasional)"]
  DASH --> MON["Pantau Heartbeat Gateway Pi 4 (<=60d)\n& perbandingan data Sensor vs Manual"]
  DASH --> ALRT["Pantau Alert Aktif (F06, DF-18):\nOkupansi >=90% | Data >120d | Gangguan Layanan"]
  DASH --> NAVA{"Navigasi Admin"}
  NAVA -->|"Analitik & Laporan (F08)"| REKAP["/admin/rekap\nFilter rentang tanggal (uji 7 hari) & lokasi"]
  REKAP --> GAP["Tampilkan grafik agregat harian +\ntandai eksplisit jika ada Data Gap (tanpa klaim kausal)"]
  GAP --> CSV["Klik 'Ekspor CSV Agregat'\nUnduh file bebas PII (GET /api/v1/admin/reports/export)"]
  NAVA -->|"Audit Perubahan (F07, NF05)"| AUDIT["/admin/audit\nInspeksi log immutable: Akun, Waktu, Sumber, Before -> After"]
```

### 3.4 Alur Edge Gateway (`E1` → `P 1.0` → `D1` → `P 2.0`)

```mermaid
sequenceDiagram
  autonumber
  participant S as Sensor OMRON E3Z-T61 (In/Out)
  participant G as Pi 4 Edge Agent
  participant D1 as SQLite WAL (Lokal)
  participant API as API /api/v1/edge/telemetry
  participant D2 as PostgreSQL 18 (TLS)

  S->>G: Pulsa optoisolasi 3,3V (kendaraan lewat)
  G->>G: Debounce & validasi batas 0 <= terisi <= kapasitas (F01)
  G->>D1: Tulis event + uuidv7 + timestamp (DF-02)
  loop Setiap <= 60 detik (NF02)
    G->>D1: Baca antrean belum ter-ACK (DF-03)
    alt Jaringan Ethernet VLAN + Internet Normal
      G->>API: POST batch event + heartbeat (HTTPS/TLS + Device Token)
      API->>API: Validasi Zod v4 & cek idempotensi event_id
      API->>D2: Simpan event & snapshot terbaru (DF-07)
      API-->>G: HTTP 200 ACK (daftar event_id diterima)
      G->>D1: Tandai event sudah tersinkronisasi
    else Koneksi Putus (hingga >= 30 menit, NF04)
      G->>D1: Pertahankan antrean lokal tanpa hapus
      Note over API: Setelah lebih dari 120 detik tanpa heartbeat, Mesin Kesegaran menandai data Stale
    end
  end
```

---

## 4. Peta Path Website Profesional & API Boundary (Next.js 16)

### 4.1 Peta Halaman UI (`src/app/`)

| Path | Peran Akses | Jenis Komponen | Mode Render & Cache | Fitur & Rujukan SSOT |
|---|---|---|---|---|
| `/` | Publik (Komuter) | Server + Client | Dynamic (`no-store`) + SSE live update | Peta MapLibre lokasi *Park-and-Ride*, sisa petak, TTL `120d`, alert `≥90%`/gangguan, indikator 2 ruas, banner `Simulasi PoC` (`F02`, `F05`, `F06`) |
| `/rute` | Publik (Komuter) | Server + Client | Dynamic (`no-store`) | Form asal–tujuan & hasil rute multimoda via OTP (*Park-and-Ride* + Trans Jogja/KRL), label `Estimasi`, fallback `"Data tidak tersedia"` (`F04`) |
| `/jadwal` | Publik (Komuter) | Server Component | ISR (`revalidate: 300`) | Daftar halte penghubung, koridor/rute, jam layanan, sumber data & tanggal versi GTFS; bebas klaim posisi *real-time* (`F03`) |
| `/tentang` | Publik | Server Component | Static (`"use cache"`) | Profil Kota Yogyakarta (Modul 1.1–1.4), ringkasan arsitektur Ethernet, jaminan **Zero PII** (UU PDP), batasan non-ATCS |
| `/masuk` | Publik → Auth | Client Form + Server Action | Dynamic (`no-store`) | Autentikasi khusus petugas, operator, dan Dishub; set cookie HTTP-only & keluarkan token terikat sesi untuk PWA petugas (`NF05`) |
| `/petugas` | `petugas`, `admin` | Client PWA (*Offline-First*) | Dynamic + `IndexedDB` (`idb`) | Status koneksi & antrean offline, form pengamatan 2 ruas (`F05`), koreksi manual petak (`F07`), input gangguan/jadwal (`F06`, `F07`) |
| `/admin` | `dishub`, `operator`, `admin` | Server + Client | Dynamic (`no-store`) + SSE | Telemetri *heartbeat* Pi 4 (`≤60d`), panel alert aktif (`≥90%`, `>120d`, gangguan), perbandingan sensor vs manual (`F06`, `DF-18`) |
| `/admin/rekap` | `dishub`, `operator`, `admin` | Server + Client | Dynamic (`no-store`) | Grafik tren agregat harian, pelaporan *data gap* eksplisit, tombol unduh CSV bebas PII (`F08`) |
| `/admin/audit` | `dishub`, `operator`, `admin` | Server Component | Dynamic (`no-store`) | Tabel *immutable* jejak perubahan manual (`akun`, `waktu`, `asal`, `nilai sebelum → sesudah`, `F07`, `NF05`) |

### 4.2 Peta Endpoint API (`src/app/api/v1/`) & Konvensi Root Next.js 16

| Path / File | Method | Auth / Boundary | Fungsi & Aturan SSOT | Proteksi / Rate Limit |
|---|---|---|---|---|
| `src/proxy.ts` | — | Network boundary | Pengganti `middleware.ts`: guard awal rute `/petugas/*` & `/admin/*` (redirect ke `/masuk` bila belum ada token sesi); otorisasi detail tetap di Server Component/API | Header keamanan CSP/HSTS |
| `src/app/manifest.ts` | `GET /manifest.webmanifest` | Publik | Manifest PWA native Next.js (`name`, `icons`, `display: standalone`, `start_url: "/"`) | Static metadata |
| `src/app/sw.ts` | Build output `/sw.js` | Browser | Service Worker `@serwist/next`: precache shell `/petugas` & fallback offline halaman | Disabled saat `dev` |
| `GET /api/v1/health` | `GET` | Publik | Status API, latensi koneksi PostgreSQL 18, dan status OpenTripPlanner 2.x | `60 req/menit/IP` |
| `POST /api/v1/edge/telemetry` | `POST` | Bearer Device Token (Pi 4) | Ingest batch event masuk/keluar & heartbeat `60d`; validasi `0..kapasitas`; idempoten per `eventId` UUID (`F01`, `NF04`) | `120 req/menit/device` |
| `GET /api/v1/public/park-and-ride` | `GET` | Publik (Zero PII) | Mengembalikan kapasitas, terisi, tersedia, `updated_at`, `is_stale` (`>120d`), `is_simulated`, dan alert aktif (`F02`, `F06`) | `120 req/menit/IP` |
| `GET /api/v1/public/corridors` | `GET` | Publik (Zero PII) | Kondisi 2 ruas akses dengan satuan, periode, sumber, waktu pembaruan, atau status `"Data tidak tersedia"` (`F05`) | `120 req/menit/IP` |
| `GET /api/v1/public/transit` | `GET` | Publik | Daftar halte penghubung, rute, jam layanan, sumber & tanggal versi GTFS (`F03`) | Cached (`"use cache"` / `300s`) |
| `POST /api/v1/public/plan` | `POST` | Publik (Zero PII) | Proksi kueri asal–tujuan ke OpenTripPlanner 2.x; **tidak menyimpan** koordinat asal/tujuan pengguna sebagai riwayat (`F04`, `NF05`) | `30 req/menit/IP` |
| `GET /api/v1/stream` | `GET` | Publik | *Server-Sent Events* (SSE) *push* perubahan slot, kondisi ruas, dan peringatan dini (`≤30d` diterima→tampil, `NF02`, `DF-14`) | Maks. koneksi per IP + timeout |
| `POST /api/v1/field/reconcile` | `POST` | RBAC: `petugas`, `admin` | Pembaruan kapasitas/okupansi manual (idempoten via `eventId` dari IndexedDB); wajib rekam *before/after* ke `audit_logs` (`F07`, `NF04`) | `60 req/menit/user` |
| `POST /api/v1/field/corridors` | `POST` | RBAC: `petugas`, `admin` | Input/batch sinkronisasi pengamatan agregat 2 ruas akses dari PWA offline petugas (`F05`, `NF04`) | `60 req/menit/user` |
| `POST /api/v1/field/incidents` | `POST` | RBAC: `petugas`, `operator`, `admin` | Terbitkan/tutup gangguan layanan atau pembaruan metadata jadwal dengan asal & waktu pencatatan (`F06`, `F07`) | `30 req/menit/user` |
| `GET /api/v1/admin/reports` | `GET` | RBAC: `dishub`, `operator`, `admin` | Agregat harian per lokasi & periode + laporan *data gap* (`F08`) | `30 req/menit/user` |
| `GET /api/v1/admin/reports/export` | `GET` | RBAC: `dishub`, `operator`, `admin` | Streaming `text/csv; charset=utf-8` rekap harian agregat tanpa kolom identitas komuter (`F08`, `NF05`) | `10 req/menit/user` |
| `GET /api/v1/admin/audit` | `GET` | RBAC: `dishub`, `operator`, `admin` | Membaca log audit perubahan manual (tanpa endpoint hapus/ubah riwayat, `F07`, `NF05`) | `30 req/menit/user` |

### 4.3 Struktur Direktori Target (`src/`)

```text
src/
├── proxy.ts                      # Network boundary Next.js 16 (guard RBAC awal, pengganti middleware.ts)
├── app/
│   ├── layout.tsx                # Root layout (Bahasa Indonesia, Tailwind v4 globals.css)
│   ├── globals.css               # @import "tailwindcss" + @theme tokens civic mobility
│   ├── manifest.ts               # Native Web App Manifest
│   ├── sw.ts                     # Typed Service Worker (@serwist/next)
│   ├── page.tsx                  # / (Beranda Komuter: peta + status Park-and-Ride + 2 ruas)
│   ├── rute/page.tsx             # /rute (Perencana perjalanan multimoda)
│   ├── jadwal/page.tsx           # /jadwal (Koneksi halte & jadwal angkutan)
│   ├── tentang/page.tsx          # /tentang (Profil Kota Yogyakarta & transparansi PoC)
│   ├── masuk/page.tsx            # /masuk (Login Petugas & Dishub/Operator)
│   ├── petugas/page.tsx          # /petugas (PWA Petugas Offline-First + IndexedDB)
│   ├── admin/
│   │   ├── page.tsx              # /admin (Console Dishub: telemetri, alert, sensor vs manual)
│   │   ├── rekap/page.tsx        # /admin/rekap (Analitik harian & Ekspor CSV)
│   │   └── audit/page.tsx        # /admin/audit (Log perubahan immutable)
│   └── api/v1/
│       ├── health/route.ts
│       ├── stream/route.ts
│       ├── edge/telemetry/route.ts
│       ├── public/{park-and-ride,corridors,transit,plan}/route.ts
│       ├── field/{reconcile,corridors,incidents}/route.ts
│       └── admin/{reports,reports/export,audit}/route.ts
├── db/
│   ├── index.ts                  # PostgreSQL 18 TLS pool + Drizzle instance
│   └── schema.ts                 # Skema Drizzle (zero PII)
├── lib/
│   ├── auth/                     # Verifikasi JWT/session & helper RBAC
│   ├── validation/               # Skema Zod v4 (batas 0..kapasitas, filter non-PII)
│   ├── offline/idb.ts            # IndexedDB wrapper (idb) untuk PWA petugas
│   └── services/                 # Kalkulasi freshness (>120d), alert (>=90%), OTP client, CSV builder
└── components/                   # Komponen UI terstruktur (map, status-badge, forms, charts)
```

---

## 5. Kontrak Data, Target Kuantitatif & Invariant Wajib

### 5.1 Sepuluh Invariant Keras (Tidak Boleh Dilanggar oleh Agent)

```text
INVARIANT — WAJIB DIPATUHI DI SETIAP KODE, SKEMA, & UI
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
[INV-01] Okupansi selalu berada dalam rentang 0 ≤ terisi ≤ kapasitas; input di
         luar batas WAJIB ditolak (F01, NF03).
[INV-02] Data parkir atau ruas berumur >120 detik tanpa pembaruan WAJIB
         ditandai "Kedaluwarsa / Stale" dan dilarang tampil seolah terkini (F02, F06, NF02).
[INV-03] ZERO PII: Dilarang menyimpan atau mengekspor wajah, plat nomor, identitas
         komuter, atau riwayat koordinat asal/tujuan individu (NF05).
[INV-04] Dilarang mengklaim posisi armada bus real-time ataupun kendali lampu
         lalu lintas ATCS (F03, Batasan T2.1).
[INV-05] Jika feed GTFS/jadwal atau data ruas belum terverifikasi/tersedia, wajib
         tampilkan "Data tidak tersedia" (bukan jadwal atau angka rekaan) (F03, F04, F05).
[INV-06] Setiap event telemetri dan antrean offline wajib memakai UUID unik
         (uuidv7) dan diproses secara idempoten agar tidak terjadi hitung ganda (NF04).
[INV-07] Ekspor CSV hanya berisi agregat harian per lokasi/periode tanpa PII;
         data hilang (data gap) dilaporkan eksplisit, bukan diklaim sebagai bukti
         kausal penurunan kemacetan (F08).
[INV-08] Setiap perubahan manual petugas (kapasitas, okupansi, jadwal, gangguan)
         wajib merekam akun, timestamp, asal "Manual", serta nilai sebelum → sesudah
         secara append-only tanpa menimpa riwayat (F07, NF05).
[INV-09] Seluruh data simulasi/uji pada PoC wajib memiliki label "Simulasi PoC"
         yang terlihat jelas di UI dan payload API (T2.1, T3.2).
[INV-10] Gunakan src/proxy.ts (bukan middleware.ts) untuk guard boundary Next.js 16,
         dan selalu verifikasi RBAC ulang di dalam Server Actions / Route Handlers.
```

### 5.2 Target Pengukuran & Penerimaan SSOT (`F01–F08`, `NF01–NF05`)

| Kode | Target Kuantitatif / Kriteria Penerimaan Wajib |
|---|---|
| `F01` | Uji 20 rekaman valid & 5 tidak valid (`<0` atau `>kapasitas`) → hanya 20 rekaman valid tersimpan |
| `F02` | Kapasitas `100`, terisi `70` → tampil tersedia `30`; hentikan pembaruan `>120 detik` → tampil status kedaluwarsa |
| `F03` | Uji 5 pencarian koneksi angkutan umum sesuai data uji + tampilkan sumber dan tanggal versi |
| `F04` | Uji 5 pasangan asal–tujuan terhubung & 2 tidak terhubung; tampilkan pesan bila koneksi tidak ada + label `Estimasi` |
| `F05` | Data 2 ruas akses pilot tampil dengan satuan, periode, sumber, waktu pembaruan; kosong → `Data tidak tersedia` |
| `F06` | Peringatan aktif otomatis pada 3 kondisi pemicu (`okupansi ≥90%`, `stale >120 detik`, gangguan operator) dan padam pada kondisi normal |
| `F07` | Pengunjung anonim mendapat `0` akses tulis; perubahan petugas tercatat *before/after* tanpa menimpa riwayat |
| `F08` | Rekap 7 hari data uji cocok dengan masukan; ekspor CSV bebas PII dan menandai *data gap* |
| `NF01` | Waktu respons `p95 ≤3 detik`, error rate `≤1%` pada uji beban 15 menit untuk `100` pengguna bersamaan |
| `NF02` | Pencatatan sensor `≤60 detik`, `≥95%` pembaruan diterima→tampil `≤30 detik`, penandaan kedaluwarsa `>120 detik` |
| `NF03` | Selisih absolut okupansi `≤2 petak` pada `≥95%` dari `100` pengamatan uji berpasangan (sensor vs manual) |
| `NF04` | Tahan putus koneksi `30 menit` tanpa kehilangan data lokal; sinkronisasi pulih `≤5 menit` tanpa rekaman ganda |
| `NF05` | Seluruh jalur terenkripsi HTTPS/TLS; `0` dari `10` uji tulis tanpa izin berhasil; `100%` perubahan petugas memiliki jejak audit |

---

## 6. Tech Stack Pinned & Kebijakan Zero-Deprecated (2026)

```yaml
runtime:         Node.js 26 (Active LTS, Temporal API native)
framework:       Next.js 16 (App Router, next.config.ts, output: "standalone")
react:           React 19 + React Compiler (reactCompiler: true)
styling:         Tailwind CSS v4 (CSS-first @import "tailwindcss", tanpa tailwind.config.js)
database:        PostgreSQL 18 (subnet privat, TLS aktif, uuidv7 native)
orm:             Drizzle ORM (SQL-first, zero Rust binary)
validation:      Zod v4
routing_engine:  OpenTripPlanner 2.x (container terpisah, GTFS + OSM Yogyakarta)
pwa_offline:     "@serwist/next" + serwist + app/manifest.ts + idb (IndexedDB)
maps:            MapLibre GL JS + Protomaps
icons:           lucide-react (w-4 h-4, tanpa emoji produksi)
network_guard:   src/proxy.ts (export function proxy)
linting:         ESLint CLI flat config (eslint.config.mjs -> script "lint": "eslint .")
dev_command:     next dev --turbopack
build_command:   next build --webpack  # Diperlukan oleh plugin @serwist/next untuk generate public/sw.js
```

### Tabel Anti-Deprecated (Wajib Diterapkan Saat Coding)

| Pola / Paket Lama (DILARANG) | Pengganti Resmi Next.js 16 / Modern (WAJIB) |
|---|---|
| `middleware.ts` (`export function middleware`) | **`src/proxy.ts`** (`export function proxy`) & flag `skipProxyUrlNormalize` |
| `next-pwa` / `manifest.json` statis manual | **`@serwist/next` + `serwist` (`app/sw.ts`)** + **`src/app/manifest.ts`** |
| `next lint` | Dihapus di Next.js 16 — gunakan **`eslint .`** dengan `eslint.config.mjs` |
| `next/legacy/image` & `images.domains` | **`next/image`** & **`images.remotePatterns`** |
| `experimental_ppr` / `experimental.ppr` | **`cacheComponents: true`** di `next.config.ts` & direktif **`"use cache"`** |
| Akses sinkron `params`, `searchParams`, `cookies()`, `headers()` | Wajib **`await`** (`params: Promise<...>`, `await cookies()`, `await headers()`) |
| `tailwind.config.js` / `@tailwind base;` | CSS-first **`@import "tailwindcss";`** & blok `@theme` di `globals.css` |
| `Date` manipulatif rawan zona waktu | **`Temporal` API** bawaan Node.js 26 / ISO-8601 UTC + `Asia/Jakarta` (`WIB`) eksplisit |
