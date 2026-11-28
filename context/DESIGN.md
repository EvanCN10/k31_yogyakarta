# DESIGN.md — Jogja Transit Visual Design Contract
# Kelompok 31, Kota Yogyakarta

> **Design Contract Permanen.** Setiap keputusan warna, tipografi, komponen, atau layout WAJIB merujuk dokumen ini.
> Perubahan harus disetujui dan ditulis ke sini sebelum implementasi.
> Cross-reference wajib dengan [`FLOW.md`](./FLOW.md) untuk path, data flow, dan batasan PoC.

---

## 1. Design Philosophy & Theme

### Tagline Visual
> **"Civic Mobility — Transparan, Terukur, Terbaca"**

### Karakter Desain
- **Civic, bukan SaaS** — Otoritas pemerintahan, bukan startup. Tidak ada ilustrasi kartun, tidak ada gradient playful.
- **Information-first** — Setiap piksel menyampaikan data. Whitespace ada untuk legibilitas, bukan dekorasi.
- **Outdoor-readable** — Semua teks dan angka harus terbaca di layar terang maupun ruang operasional.
- **Green Smart City** — Forest green sebagai warna otoritas, emerald sebagai aksen interaktif. Mencerminkan komitmen lingkungan dan Smart Living.

### Vibe Reference
| Referensi | Elemen yang Diadopsi |
|---|---|
| **GoRute App** (mobile transit) | Bold display typography, map-first hero, bottom-sheet → side panel pattern, transport filter chips, nearby entity list cards |
| **ASCEND Dashboard** (fleet desktop) | 3-kolom split layout (sidebar + list + map), dark sidebar nav, asset list panel dengan status badge, bottom status bar, header user info |

### Adaptasi untuk Jogja Transit
- **GoRute blue/purple** → **Forest Green + Emerald**
- **GoRute emoji** → **Lucide SVG icons** (wajib, anti-slop rule)
- **GoRute mobile bottom nav** → **Desktop sidebar nav** (kiri, dark)
- **ASCEND fleet assets** → **P&R slot cards + ruas akses**
- **ASCEND gray/red palette** → **Green semantic palette**

---

## 2. Color System (Design Tokens)

### Tailwind CSS v4 `@theme` Definition

```css
/* Letakkan di: src/app/globals.css */
@theme {
  /* ── Brand ── */
  --color-brand-primary:       #1A6B3A; /* Forest Green — warna otoritas civic */
  --color-brand-accent:        #2ECC71; /* Emerald — CTA, link, interaktif */
  --color-brand-light:         #D1FAE5; /* Green-100 — hover state ringan */
  --color-brand-xlight:        #ECFDF5; /* Green-50 — background tinted */

  /* ── Sidebar (Dark Nav — identik ASCEND vibe) ── */
  --color-sidebar-bg:          #0F3D22; /* Deep Forest */
  --color-sidebar-hover:       #174D2C;
  --color-sidebar-active:      #1A6B3A;
  --color-sidebar-border:      rgba(255,255,255,0.08);
  --color-sidebar-text:        #A7F3D0; /* Green-200 */
  --color-sidebar-text-muted:  #6EE7B7; /* Green-300 */
  --color-sidebar-text-active: #FFFFFF;

  /* ── Surface & Background ── */
  --color-bg-base:             #F7FAF8; /* Off-white greenish — base page */
  --color-surface:             #FFFFFF; /* Card, panel, modal */
  --color-surface-raised:      #F0FDF4; /* Green-50 — hover row, alt section */
  --color-surface-inset:       #F3F4F6; /* Gray-100 — input background */

  /* ── Border ── */
  --color-border:              #D1FAE5; /* Green-100 — default border */
  --color-border-strong:       #6EE7B7; /* Green-300 — focused border */
  --color-border-muted:        #E5E7EB; /* Gray-200 — subtle divider */

  /* ── Semantic Status (wajib dari anti-slop.md) ── */
  --color-status-green:        #16A34A; /* Tersedia / Lancar */
  --color-status-green-bg:     #DCFCE7;
  --color-status-amber:        #D97706; /* Padat (≥90% kapasitas) */
  --color-status-amber-bg:     #FEF3C7;
  --color-status-red:          #DC2626; /* Penuh / Gangguan */
  --color-status-red-bg:       #FEE2E2;
  --color-status-stale:        #9CA3AF; /* Data stale >120d */
  --color-status-stale-bg:     #F3F4F6;
  --color-status-manual:       #7C3AED; /* Input manual petugas */
  --color-status-manual-bg:    #EDE9FE;

  /* ── Text ── */
  --color-text-primary:        #111827; /* Gray-900 */
  --color-text-secondary:      #6B7280; /* Gray-500 */
  --color-text-disabled:       #D1D5DB; /* Gray-300 */
  --color-text-on-dark:        #F9FAFB; /* Teks di atas sidebar dark */
  --color-text-on-brand:       #FFFFFF; /* Teks di atas brand-primary */
  --color-text-link:           #1A6B3A; /* Forest green untuk link */
  --color-text-link-hover:     #2ECC71;

  /* ── Alert / Warning (non-status) ── */
  --color-alert-info:          #0EA5E9;
  --color-alert-info-bg:       #E0F2FE;
  --color-alert-warning:       #D97706;
  --color-alert-warning-bg:    #FFFBEB;
  --color-alert-danger:        #DC2626;
  --color-alert-danger-bg:     #FEF2F2;
  --color-alert-offline:       #D97706; /* Banner offline petugas */
  --color-alert-offline-bg:    #FEF3C7;
}
```

### Palette Quick Reference

| Token | Hex | Digunakan untuk |
|---|---|---|
| `brand-primary` | `#1A6B3A` | Sidebar active, button primary, heading accent |
| `brand-accent` | `#2ECC71` | CTA hover, focus ring, link hover, logo mark |
| `sidebar-bg` | `#0F3D22` | Sidebar background |
| `bg-base` | `#F7FAF8` | Page background |
| `surface` | `#FFFFFF` | Card, panel, dropdown |
| `status-green` | `#16A34A` | Badge "Tersedia" |
| `status-amber` | `#D97706` | Badge "Padat" |
| `status-red` | `#DC2626` | Badge "Penuh" |
| `status-stale` | `#9CA3AF` | Badge "Stale / Tidak diperbarui" |
| `status-manual` | `#7C3AED` | Badge "Manual" (input petugas) |

---

## 3. Typography System

### Font Stack

```html
<!-- Taruh di: src/app/layout.tsx -->
<!-- Google Fonts import -->
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link
  href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&family=Inter:wght@400;500;600&family=JetBrains+Mono:wght@400;600&display=swap"
  rel="stylesheet"
/>
```

```css
/* globals.css */
@theme {
  --font-display: "Plus Jakarta Sans", system-ui, sans-serif;
  --font-body:    "Inter", system-ui, sans-serif;
  --font-mono:    "JetBrains Mono", "Fira Code", monospace;
}
```

### Type Scale

| Role | Font | Weight | Size | Line Height | Digunakan di |
|---|---|---|---|---|---|
| **Display** | Plus Jakarta Sans | 800 | 40–56px | 1.1 | Hero heading, splash page |
| **H1** | Plus Jakarta Sans | 700 | 32px | 1.2 | Page title |
| **H2** | Plus Jakarta Sans | 600 | 24px | 1.3 | Section heading |
| **H3** | Plus Jakarta Sans | 600 | 18px | 1.4 | Card title, panel header |
| **H4** | Plus Jakarta Sans | 600 | 15px | 1.4 | Sub-section |
| **Body Base** | Inter | 400 | 15px | 1.6 | Deskripsi, paragraf |
| **Body Small** | Inter | 400 | 13px | 1.5 | Caption, metadata |
| **Label** | Inter | 500 | 12px | 1.4 | Input label, chip |
| **Button** | Inter | 600 | 14px | 1 | Semua button |
| **Angka Operasional** | JetBrains Mono | 600 | 13–20px | 1.3 | Kapasitas, slot, timestamp (WAJIB) |
| **Code / Audit Log** | JetBrains Mono | 400 | 12px | 1.6 | Log audit, ID sistem |

> **WAJIB:** Semua angka operasional (kapasitas, slot, persentase, timestamp) menggunakan `font-mono` class dengan `tabular-nums`. Tidak boleh menggunakan Inter untuk angka di dalam tabel data atau status badge.

### Display Typography (GoRute-inspired)

GoRute menggunakan judul besar multi-baris bold (`Sign In\nto GoRute!`). Jogja Transit mengadaptasinya:

```tsx
// Hero heading pattern
<h1 className="font-display text-5xl font-extrabold leading-tight text-text-primary">
  Pantau<br />
  <span className="text-brand-accent">Parkir & Rute</span><br />
  Jogja
</h1>
```

---

## 4. Iconography

### Library: Lucide React
- **Package:** `lucide-react` (latest)
- **Stroke width:** `1.5` (default) untuk UI umum, `2` untuk status/alert
- **Size default:** `20px` (sidebar), `18px` (header), `16px` (inline), `14px` (badge)
- **Color:** Inherit dari parent (pakai `currentColor`)

### Icon Mapping Per Fungsi

| Fungsi | Icon Lucide |
|---|---|
| Park & Ride / Parkir | `ParkingSquare` |
| Bus / Angkutan Umum | `Bus` |
| Rute / Navigasi | `Navigation` |
| Jadwal / Waktu | `Clock` |
| Tentang / Info | `Info` |
| Masuk / Auth | `LogIn` |
| Petugas / Lapangan | `HardHat` |
| Admin / Dashboard | `LayoutDashboard` |
| Rekap / Analitik | `BarChart2` |
| Audit / Log | `ScrollText` |
| Status Tersedia | `CheckCircle2` |
| Status Padat | `AlertCircle` |
| Status Penuh | `XCircle` |
| Status Stale | `Clock3` |
| Sync / Sinkronisasi | `RefreshCw` |
| Offline | `WifiOff` |
| Filter | `Filter` |
| Ekspor CSV | `Download` |
| Peta / Map | `Map` |
| Lokasi | `MapPin` |
| Jalan Kaki | `Footprints` |
| Sepeda | `Bike` |
| Kendaraan Pribadi | `Car` |

> **Tidak ada emoji di production UI.** Semua icon = Lucide SVG.

---

## 5. Spacing & Grid System (Desktop-first)

### Layout Grid Utama

Diadopsi langsung dari pola **ASCEND dashboard** — 3-kolom split:

```
┌──────────────┬─────────────────────┬──────────────────────────────┐
│   SIDEBAR    │    LIST PANEL       │       MAP / CONTENT          │
│   240px      │    320px            │       flex-1                 │
│   dark bg    │    surface white    │       full-height            │
│   fixed      │    scrollable       │       overflow hidden        │
└──────────────┴─────────────────────┴──────────────────────────────┘

Header: h-14 (56px), sticky top-0, z-50, bg-surface, border-b
```

```css
/* Tailwind classes untuk app shell */
.app-shell {
  @apply flex h-screen overflow-hidden bg-bg-base;
}
.sidebar {
  @apply w-60 flex-shrink-0 bg-sidebar-bg flex flex-col;
}
.list-panel {
  @apply w-80 flex-shrink-0 border-r border-border-muted bg-surface flex flex-col overflow-hidden;
}
.main-content {
  @apply flex-1 overflow-hidden relative;
}
```

### Spacing Scale

| Token | Value | Penggunaan |
|---|---|---|
| `space-1` | 4px | Icon gap, micro spacing |
| `space-2` | 8px | Inner padding small |
| `space-3` | 12px | Gap antar elemen inline |
| `space-4` | 16px | Card padding, section gap |
| `space-5` | 20px | Panel padding |
| `space-6` | 24px | Section margin |
| `space-8` | 32px | Antar-section besar |
| `space-12` | 48px | Hero section padding |

### Breakpoints (Responsive)

| Breakpoint | Width | Behavior |
|---|---|---|
| `sm` | 640px | Mobile — sidebar jadi drawer, list panel hilang |
| `md` | 768px | Tablet — sidebar icon-only (64px), list panel collapse |
| `lg` | 1024px | Desktop — full 3-kolom |
| `xl` | 1280px | Wide — list panel 360px |

---

## 6. Component Library Reference

### 6.1 Navigation Sidebar

**Referensi visual:** ASCEND left nav dengan highlight active item + dark background.

```
Structure:
├── Logo area (h-14, border-b)
│   └── Logo mark (SVG) + "Jogja Transit" wordmark
├── Nav items (flex-col gap-1 p-3)
│   └── NavItem: icon + label + active indicator
├── Spacer (flex-1)
└── User info area (bottom, h-16, border-t)
    └── Avatar initials + nama + role badge
```

```tsx
// NavItem anatomy
<li className="group">
  <a className={cn(
    "flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-colors",
    isActive
      ? "bg-sidebar-active text-sidebar-text-active font-semibold border-l-2 border-brand-accent"
      : "text-sidebar-text hover:bg-sidebar-hover hover:text-sidebar-text-active"
  )}>
    <Icon size={20} strokeWidth={isActive ? 2 : 1.5} />
    <span>{label}</span>
  </a>
</li>
```

**Nav items per role:**

| Item | Icon | Path | Role |
|---|---|---|---|
| Peta & Parkir | `ParkingSquare` | `/` | Publik |
| Perencanaan Rute | `Navigation` | `/rute` | Publik |
| Jadwal | `Clock` | `/jadwal` | Publik |
| Tentang | `Info` | `/tentang` | Publik |
| — | — | — | — |
| Input Lapangan | `HardHat` | `/petugas` | Petugas |
| — | — | — | — |
| Monitoring | `LayoutDashboard` | `/admin` | Admin |
| Rekap & Ekspor | `BarChart2` | `/admin/rekap` | Admin |
| Log Audit | `ScrollText` | `/admin/audit` | Admin |

### 6.2 Header Bar

```
Structure:
├── Left: Breadcrumb (path saat ini)
├── Center: (kosong atau search global jika ada)
└── Right: Freshness chip + User menu

Freshness chip: "Diperbarui 2 mnt lalu" | "Stale 3j" (monospace, status color)
```

```tsx
// Header anatomy
<header className="h-14 flex items-center justify-between px-6 bg-surface border-b border-border-muted sticky top-0 z-50">
  <Breadcrumb />
  <div className="flex items-center gap-4">
    <FreshnessChip lastUpdated={ts} />
    <UserMenu />
  </div>
</header>
```

### 6.3 Entity / Asset List Panel

**Referensi visual:** GoRute "nearby stops" list + ASCEND "asset list" panel.

```
Structure:
├── Panel header (px-4 py-3, border-b)
│   ├── Title "Lokasi P&R" / "Halte Terdekat"
│   ├── Search input (w-full, h-9)
│   └── Filter chips (horizontal scroll)
├── Scroll area (flex-1 overflow-y-auto)
│   └── EntityCard × N
└── Bottom: status summary (optional)
```

**EntityCard anatomy:**
```
┌─────────────────────────────────────────┐
│ [Icon/Color]  Nama Entitas    [Badge]   │
│              Sub-info line 1            │
│              Sub-info line 2 (mono)     │
│              Timestamp (mono, caption)  │
└─────────────────────────────────────────┘
```

```tsx
<div className={cn(
  "flex gap-3 p-4 border-b border-border-muted cursor-pointer transition-colors",
  isSelected
    ? "border-l-2 border-brand-accent bg-surface-raised"
    : "hover:bg-surface-raised"
)}>
  <div className={cn("w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center",
    statusColorBg[status]
  )}>
    <ParkingSquare size={20} className={statusColor[status]} />
  </div>
  <div className="flex-1 min-w-0">
    <div className="flex items-center justify-between gap-2">
      <span className="font-semibold text-sm text-text-primary truncate">{name}</span>
      <StatusBadge status={status} />
    </div>
    <p className="text-xs text-text-secondary mt-0.5">{subInfo}</p>
    <p className="font-mono text-xs text-text-secondary tabular-nums mt-1">{slotInfo}</p>
    <p className="font-mono text-xs text-status-stale tabular-nums">{timestamp}</p>
  </div>
</div>
```

### 6.4 Map Container

```
Provider: MapLibre GL JS
Tiles: Protomaps (bebas biaya, offline support)
Container: flex-1 h-full relative overflow-hidden

Map controls (pojok kanan bawah):
  ├── Zoom in (+)
  ├── Zoom out (-)
  └── Layer toggle (satellite/street)

Map pins:
  ├── P&R Tersedia: circular pin #16A34A + count label
  ├── P&R Padat:    circular pin #D97706 + count label
  └── P&R Penuh:    circular pin #DC2626 + count label

Info popup (klik pin):
  ├── Nama lokasi (H3)
  ├── Kapasitas gauge (progress bar)
  ├── Slot tersedia (font-mono besar)
  ├── Status badge
  └── Timestamp (font-mono caption)
```

**Popup anatomy:**
```tsx
<div className="bg-surface rounded-xl shadow-lg p-4 w-64">
  <h3 className="font-semibold text-text-primary">{nama}</h3>
  <CapacityGauge current={terisi} total={total} />
  <p className="font-mono text-2xl font-semibold tabular-nums text-brand-primary mt-2">
    {tersedia} <span className="text-sm font-sans text-text-secondary">slot</span>
  </p>
  <StatusBadge status={status} className="mt-2" />
  <p className="font-mono text-xs text-text-secondary tabular-nums mt-2">{timestamp}</p>
</div>
```

### 6.5 Status Badge

**Wajib ada di setiap entitas data.**

```tsx
// Variants: "tersedia" | "padat" | "penuh" | "stale" | "manual" | "simulasi"
const badgeConfig = {
  tersedia: { label: "Tersedia",  bg: "bg-status-green-bg",  text: "text-status-green",  icon: CheckCircle2 },
  padat:    { label: "Padat",     bg: "bg-status-amber-bg",  text: "text-status-amber",  icon: AlertCircle  },
  penuh:    { label: "Penuh",     bg: "bg-status-red-bg",    text: "text-status-red",    icon: XCircle      },
  stale:    { label: "Stale",     bg: "bg-status-stale-bg",  text: "text-status-stale",  icon: Clock3       },
  manual:   { label: "Manual",    bg: "bg-status-manual-bg", text: "text-status-manual", icon: PenLine      },
  simulasi: { label: "Simulasi PoC", bg: "bg-alert-info-bg", text: "text-alert-info",   icon: FlaskConical },
};

<span className={cn(
  "inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium",
  badgeConfig[variant].bg,
  badgeConfig[variant].text
)}>
  <Icon size={12} strokeWidth={2} />
  {badgeConfig[variant].label}
</span>
```

### 6.6 Bottom Status Bar

**Referensi visual:** ASCEND bottom pills (`ALERT 50 | RUNNING 10 | MOVING 9`).

```
Lokasi: fixed bottom-0, full-width, di atas sidebar + panel + map
Height: h-10 (40px)
Background: sidebar-bg (#0F3D22)
Content: flex items-center gap-6 px-6

Pills:
  ├── "TERSEDIA  XX" (green)
  ├── "PADAT     XX" (amber)
  ├── "PENUH     XX" (red)
  └── "TOTAL     XX" (white/muted)

Angka semua font-mono tabular-nums font-semibold
```

```tsx
<div className="fixed bottom-0 left-0 right-0 h-10 bg-sidebar-bg flex items-center gap-6 px-6 z-40">
  {pills.map(pill => (
    <span key={pill.label} className={cn("flex items-center gap-2 text-xs font-semibold uppercase tracking-wide", pill.color)}>
      {pill.label}
      <span className="font-mono tabular-nums text-sm">{pill.count}</span>
    </span>
  ))}
  <span className="ml-auto font-mono text-xs text-sidebar-text-muted tabular-nums">
    {lastSync}
  </span>
</div>
```

### 6.7 Form Elements

**Referensi visual:** GoRute sign-in form — single column, clean, large CTA button.

```tsx
// Input
<div className="space-y-1">
  <label className="text-sm font-medium text-text-primary">{label}</label>
  <input className={cn(
    "w-full h-11 px-4 rounded-xl border bg-surface-inset text-text-primary text-sm",
    "placeholder:text-text-disabled",
    "focus:outline-none focus:ring-2 focus:ring-brand-accent focus:border-brand-accent",
    "border-border",
    error && "border-status-red ring-2 ring-status-red"
  )} />
  {error && <p className="text-xs text-status-red">{error}</p>}
</div>

// Primary Button (identik GoRute "Sign In" / "Get Started")
<button className={cn(
  "w-full h-12 rounded-xl bg-brand-primary text-white font-semibold text-sm",
  "hover:bg-brand-accent transition-colors",
  "focus:outline-none focus:ring-2 focus:ring-brand-accent focus:ring-offset-2",
  "disabled:opacity-50 disabled:cursor-not-allowed"
)}>
  {label}
</button>

// Offline Banner (wajib di /petugas saat offline)
<div className="sticky top-14 z-30 flex items-center gap-2 px-4 py-2 bg-status-amber-bg border-b border-status-amber text-status-amber text-sm font-medium">
  <WifiOff size={16} />
  Mode Offline — data akan disinkronkan saat koneksi pulih
</div>
```

### 6.8 Data Table

```tsx
<table className="w-full text-sm">
  <thead>
    <tr className="bg-surface-raised border-b border-border-muted">
      <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider text-text-secondary">
        Kolom
      </th>
    </tr>
  </thead>
  <tbody>
    <tr className="border-b border-border-muted hover:bg-surface-raised transition-colors">
      <td className="px-4 py-3 text-text-primary">...</td>
      {/* Kolom angka/timestamp WAJIB font-mono */}
      <td className="px-4 py-3 font-mono tabular-nums text-text-secondary">...</td>
    </tr>
  </tbody>
</table>
```

### 6.9 Chart Components (/admin/rekap)

- **Library:** `recharts` (lightweight, React-first)
- **Time-series line chart:** warna `brand-accent` (#2ECC71), grid muted
- **Bar chart kapasitas:** grouped bar, warna per status
- **Radial gauge (opsional):** untuk persentase okupansi saat ini

```tsx
// Color palette untuk chart series
const CHART_COLORS = {
  tersedia: "#16A34A",
  padat:    "#D97706",
  penuh:    "#DC2626",
  total:    "#1A6B3A",
};
```

### 6.10 Skeleton Loader

```tsx
// Pakai Tailwind animate-pulse
<div className="animate-pulse space-y-3 p-4">
  <div className="h-4 bg-border rounded w-3/4" />
  <div className="h-3 bg-border rounded w-1/2" />
  <div className="h-3 bg-border rounded w-5/6" />
</div>
```

### 6.11 Toast / Alert Notification

```tsx
// Pakai sonner (lightweight, Next.js compatible)
// import { toast } from "sonner"

// Variants:
toast.success("Slot diperbarui")               // green
toast.warning("Data mendekati kapasitas penuh") // amber
toast.error("Koneksi terputus")                // red
toast.info("Sinkronisasi data selesai")        // blue
```

### 6.12 Capacity Gauge

```tsx
// Progress bar horizontal untuk kapasitas P&R
<div className="space-y-1">
  <div className="flex justify-between text-xs">
    <span className="text-text-secondary">Terisi</span>
    <span className="font-mono tabular-nums font-semibold">{current}/{total}</span>
  </div>
  <div className="h-2 bg-surface-raised rounded-full overflow-hidden">
    <div
      className={cn("h-full rounded-full transition-all", gaugeColor)}
      style={{ width: `${(current / total) * 100}%` }}
    />
  </div>
</div>
// gaugeColor: green (<90%), amber (≥90%), red (100%)
```

---

## 7. Layout Architecture Per-Path (Desktop)

### 7.1 `/` — Beranda (Peta & Status P&R)

**Pattern:** Sidebar + List Panel + Map (3 kolom penuh — identik ASCEND)

```
┌─ Sidebar ─┬─── P&R Status List ────┬────────── MapLibre ──────────┐
│ Nav items │ Search + filter chips  │ Full-height map              │
│           │ ─────────────────────  │ P&R pins (green/amber/red)   │
│           │ P&R Card 1             │ Popup info on click          │
│           │ P&R Card 2             │ Ruas overlay (2 ruas)        │
│           │ Ruas Akses 1           │                              │
│           │ Ruas Akses 2           │                              │
│           │ [scrollable]           │ [map controls kanan bawah]   │
├─────────── Bottom Status Bar ──────────────────────────────────────┤
│ TERSEDIA XX | PADAT XX | PENUH XX | TOTAL XX      Diperbarui Xm   │
└────────────────────────────────────────────────────────────────────┘
```

**Key UI rules:**
- Label `Simulasi PoC` wajib tampil sebagai chip di header area map
- Status badge wajib di setiap P&R card
- Angka slot: `font-mono text-2xl font-semibold`

### 7.2 `/rute` — Perencanaan Rute

**Pattern:** Sidebar + Form Panel + Map dengan route overlay

```
┌─ Sidebar ─┬─── Planner Form ───────┬────────── MapLibre ──────────┐
│           │ [Asal] input           │ Route polyline overlay        │
│           │ [Tujuan] input         │ Waypoint markers             │
│           │ ─────────────────────  │                              │
│           │ Itinerary Steps:       │                              │
│           │ 🚶 Jalan 200m (3 mnt) │                              │
│           │ 🚌 Bus 2A (12 mnt)    │                              │
│           │ 🚶 Jalan 100m (2 mnt) │                              │
│           │ [Transfer chip]        │                              │
│           │ Total: 17 mnt          │                              │
└───────────┴────────────────────────┴──────────────────────────────┘
```

**Key UI rules:**
- Icon transport: Lucide SVG (bukan emoji)
- Waktu tempuh: `font-mono tabular-nums`
- Label `Data tidak tersedia` jika GTFS belum terpasang

### 7.3 `/jadwal` — Jadwal & Halte

**Pattern:** Sidebar + Full-width timetable

```
┌─ Sidebar ─┬────────────────── Timetable Area ─────────────────────┐
│           │ Header: Filter halte + pilih rute + versi GTFS badge  │
│           │ ─────────────────────────────────────────────────────  │
│           │ Tabel jadwal: Halte | Kedatangan | Keberangkatan | ...│
│           │ [font-mono untuk semua angka waktu]                   │
│           │ [scrollable horizontal + vertical]                     │
└───────────┴────────────────────────────────────────────────────────┘
```

**Key UI rules:**
- Versi GTFS wajib tampil sebagai badge `vX.X — DD/MM/YYYY`
- Jika data stale: badge `Stale` (gray) + tooltip tanggal update terakhir

### 7.4 `/tentang` — Profil Kota & Transparansi PoC

**Pattern:** Sidebar + Editorial prose (1 kolom lebar, centered content)

```
┌─ Sidebar ─┬─────────────────── Editorial Content ─────────────────┐
│           │ [Hero: Nama kota + misi Jogja Transit]                │
│           │ ─────────────────────────────────────────────────────  │
│           │ Stat cards: Luas | Penduduk | PDRB | Modal Share      │
│           │ ─────────────────────────────────────────────────────  │
│           │ Profil tim + sumber data + tautan SSOT                │
│           │ ─────────────────────────────────────────────────────  │
│           │ Disclaimer PoC (Simulasi, non-ATCS, non-realtime)     │
└───────────┴────────────────────────────────────────────────────────┘
```

**Key UI rules:**
- Semua angka statistik kota: `font-mono tabular-nums`
- Disclaimer PoC wajib tampil dengan styling `bg-alert-info-bg` callout box

### 7.5 `/masuk` — Login

**Pattern:** No sidebar. Centered auth card (GoRute sign-in layout).

```
┌────────────────────────────── bg-bg-base ──────────────────────────┐
│                                                                    │
│            ┌───────────────────────────────┐                       │
│            │  [Logo Jogja Transit]         │                       │
│            │                               │                       │
│            │  Masuk ke                     │                       │
│            │  Jogja Transit                │                       │
│            │  (Plus Jakarta Sans 800)      │                       │
│            │                               │                       │
│            │  [Input: NIP / Username]      │                       │
│            │  [Input: Password]            │                       │
│            │                               │                       │
│            │  [Button: Masuk]              │                       │
│            │                               │                       │
│            │  Role: Petugas / Admin        │                       │
│            └───────────────────────────────┘                       │
│                                                                    │
└────────────────────────────────────────────────────────────────────┘
```

**Key UI rules:**
- Tidak ada link "Daftar" (sistem closed, hanya akun terdaftar Dishub)
- Error auth: inline error di bawah form, bukan toast

### 7.6 `/petugas` — Input Lapangan (PWA)

**Pattern:** No sidebar. Single column form, mobile-first tapi works di desktop.

```
┌─────────────────────── bg-bg-base ─────────────────────────────────┐
│ [Offline banner sticky jika offline]                               │
│ ─────────────────────────────────────────────────────────────────  │
│ Header: "Input Lapangan" + sync status chip                        │
│ ─────────────────────────────────────────────────────────────────  │
│ Form: Lokasi P&R | Jumlah Masuk | Jumlah Keluar | Catatan         │
│ ─────────────────────────────────────────────────────────────────  │
│ [Button: Simpan & Sinkronkan]                                      │
│ ─────────────────────────────────────────────────────────────────  │
│ Riwayat input hari ini (tabel kecil, monospace timestamps)         │
└────────────────────────────────────────────────────────────────────┘
```

**Key UI rules:**
- Semua data input petugas berlabel badge `Manual`
- Sync status: `RefreshCw` icon spinning saat sinkronisasi
- Large tap targets: input `h-14`, button `h-14` (mobile-friendly)

### 7.7 `/admin` — Dashboard Monitoring

**Pattern:** Sidebar + Asset List Panel + Map (identik `/ Beranda` tapi dengan semua data admin)

```
┌─ Sidebar ─┬─── Monitoring Panel ───┬────────── MapLibre ──────────┐
│ [Nav]     │ Search + filter        │ Full map semua P&R           │
│           │ ─────────────────────  │ Real-time update (SSE)       │
│           │ P&R Card (semua data)  │ Alert overlay (merah)        │
│           │ [Alert cards merah]    │                              │
│           │ [scrollable]           │                              │
├─────────── Bottom Status Bar ──────────────────────────────────────┤
│ TERSEDIA X | PADAT X | PENUH X | ALERT X | TOTAL X                │
└────────────────────────────────────────────────────────────────────┘
```

### 7.8 `/admin/rekap` — Analitik & Ekspor

**Pattern:** Sidebar + 2-kolom charts + metric cards

```
┌─ Sidebar ─┬────────────────── Analytics Area ─────────────────────┐
│           │ Header: Date range picker + [Ekspor CSV button]        │
│           │ ─────────────────────────────────────────────────────  │
│           │ Row 1: Metric cards (Rata2 okupansi | Peak hour | ...) │
│           │ ─────────────────────────────────────────────────────  │
│           │ Row 2: Time-series chart (line, kapasitas per jam)     │
│           │ ─────────────────────────────────────────────────────  │
│           │ Row 3: Bar chart (harian) | Pie/donut (distribusi)    │
│           │ ─────────────────────────────────────────────────────  │
│           │ Row 4: Summary table (sortable, monospace angka)       │
└───────────┴────────────────────────────────────────────────────────┘
```

**Key UI rules:**
- Semua angka di chart: `font-mono tabular-nums`
- Export button: `Download` icon + "Ekspor CSV"
- Label `Simulasi PoC` di setiap chart title jika data simulasi

### 7.9 `/admin/audit` — Log Audit

**Pattern:** Sidebar + Full-width audit table

```
┌─ Sidebar ─┬────────────────── Audit Log ───────────────────────────┐
│           │ Header: Filter (user, aksi, tanggal) + search          │
│           │ ─────────────────────────────────────────────────────  │
│           │ Table: Timestamp | User | Aksi | Entitas | Detail      │
│           │ [All monospace untuk timestamp dan ID]                 │
│           │ [Read-only, tidak ada edit/delete action]              │
│           │ [Pagination: X per halaman]                            │
└───────────┴────────────────────────────────────────────────────────┘
```

**Key UI rules:**
- Tabel read-only — tidak ada button edit/delete
- Timestamp format: `YYYY-MM-DD HH:mm:ss WIB` (font-mono)
- uuidv7 ditampilkan truncated (8 char) dengan tooltip full ID

---

## 8. Motion & Transition Rules

```
Page transition:    View Transitions API — fade 150ms ease-out
Map pin update:     pulse scale(1 → 1.2 → 1) 300ms saat data refresh
Status badge:       color crossfade 200ms linear
Sidebar item hover: bg transition 150ms ease
Skeleton loader:    animate-pulse (Tailwind built-in)
Side panel slide:   slide-in-from-left 200ms ease-out (saat collapse/expand)
Toast:              slide-in-from-right 200ms, auto-dismiss 4s
Offline banner:     slide-in-from-top 200ms
Kapasitas gauge:    width transition 500ms ease-out saat nilai berubah
```

---

## 9. Accessibility & Legibility Rules

```
Contrast minimum:   4.5:1 body text, 3:1 large text (WCAG AA)
Outdoor legibility: semua angka operasional minimum 16px + font-mono
Focus ring:         2px solid brand-accent, ring-offset-2
Keyboard nav:       semua elemen interaktif focusable, tab order logical
Semantic HTML:      <nav> <main> <aside> <header> <section> wajib
ARIA labels:        wajib di semua icon-only buttons
Skip link:          "Skip to main content" (visually hidden, focusable)
Color not sole cue: status selalu icon + warna + teks (bukan warna saja)
Error state:        icon + warna + teks penjelasan (tidak hanya merah)
```

---

## 10. Anti-Patterns (DILARANG — dari anti-slop.md)

Semua aturan berikut berlaku untuk **setiap** file di repo ini:

```
✗ Gradient purple-to-blue atau neon cyberpunk
✗ Emoji di production UI — HANYA Lucide SVG
✗ Lorem ipsum atau data fiktif tanpa label "Simulasi PoC"
✗ Angka operasional tanpa font-mono + tabular-nums
✗ Entitas data tanpa status badge (freshness, source)
✗ Data simulasi tanpa label "Simulasi PoC" yang terlihat
✗ Data input petugas tanpa badge "Manual"
✗ Fitur tanpa feed resmi tanpa label "Data tidak tersedia"
✗ middleware.ts — gunakan src/proxy.ts
✗ PII: wajah, plat kendaraan, GPS individu, nama komuter
✗ Klaim "real-time bus tracking" tanpa GTFS berizin
✗ Klaim "ATCS connected" tanpa izin resmi
✗ Shadow terlalu heavy (max: shadow-sm atau shadow untuk cards)
✗ Border radius terlalu besar (max: rounded-xl = 12px untuk cards)
✗ Font ukuran <12px untuk informasi operasional
✗ Warna kuning/gold sebagai brand (hanya untuk status amber)
```

---

## 11. Import Checklist untuk Implementasi

### package.json dependencies yang wajib ada

```json
{
  "dependencies": {
    "next": "^16.0.0",
    "react": "^19.0.0",
    "lucide-react": "latest",
    "maplibre-gl": "^4.x",
    "recharts": "^2.x",
    "sonner": "^1.x",
    "clsx": "^2.x",
    "tailwind-merge": "^2.x"
  },
  "devDependencies": {
    "tailwindcss": "^4.0.0",
    "@tailwindcss/typography": "^0.5.x"
  }
}
```

### Google Fonts (wajib di layout.tsx)
- `Plus Jakarta Sans` — weight 400, 500, 600, 700, 800
- `Inter` — weight 400, 500, 600
- `JetBrains Mono` — weight 400, 600

---

*DESIGN.md ini adalah living document. Update wajib dilakukan di sini sebelum implementasi jika ada perubahan design decision.*
*Cross-reference: [`FLOW.md`](./FLOW.md) untuk arsitektur sistem dan path constraints.*
