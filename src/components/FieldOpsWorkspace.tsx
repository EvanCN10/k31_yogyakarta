"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Clock,
  HardHat,
  ParkingSquare,
  RefreshCw,
  Waypoints,
  Wifi,
  WifiOff,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  CORRIDOR_ACCESS_LIST,
  INITIAL_FIELD_SUBMISSIONS,
  PARK_AND_RIDE_NODES,
  type FieldSubmissionItem,
} from "@/lib/mock-data";
import { POC_REFERENCE_ISO, formatWibTimestamp } from "@/lib/time";
import { StatusBadge } from "./StatusBadge";

type FieldTab = "slot" | "ruas" | "insiden";

export function FieldOpsWorkspace() {
  const [isOffline, setIsOffline] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [activeTab, setActiveTab] = useState<FieldTab>("slot");
  const [submissions, setSubmissions] = useState<FieldSubmissionItem[]>(
    INITIAL_FIELD_SUBMISSIONS
  );

  // Form 1: Koreksi Manual Petak (F07 + INV-01)
  const [slotLocationId, setSlotLocationId] = useState(PARK_AND_RIDE_NODES[0].id);
  const [occupiedOverrides, setOccupiedOverrides] = useState<Record<string, number>>({});
  const selectedPr = useMemo(
    () =>
      PARK_AND_RIDE_NODES.find((n) => n.id === slotLocationId) ??
      PARK_AND_RIDE_NODES[0],
    [slotLocationId]
  );
  const currentOccupied = occupiedOverrides[selectedPr.id] ?? selectedPr.occupied;
  const [occupiedInput, setOccupiedInput] = useState(String(selectedPr.occupied));
  const [slotReason, setSlotReason] = useState("");
  const [slotError, setSlotError] = useState<string | null>(null);

  // Form 2: Pengamatan Agregat 2 Ruas (F05)
  const [ruasCode, setRuasCode] = useState<"RUAS_1" | "RUAS_2">("RUAS_1");
  const [ruasPeriod, setRuasPeriod] = useState("06.45 – 07.45 WIB");
  const [ruasFlow, setRuasFlow] = useState("410");
  const [ruasLevel, setRuasLevel] = useState<"lancar" | "padat" | "macet">("padat");
  const [ruasError, setRuasError] = useState<string | null>(null);

  // Form 3: Gangguan Layanan (F06)
  const [incidentTarget, setIncidentTarget] = useState("P&R Simpul Utara — Jombor (Pilot #1)");
  const [incidentSeverity, setIncidentSeverity] = useState<"warning" | "critical" | "info">("warning");
  const [incidentDesc, setIncidentDesc] = useState("");
  const [incidentError, setIncidentError] = useState<string | null>(null);

  const pendingCount = submissions.filter((s) => s.syncStatus === "menunggu").length;

  const appendSubmission = (
    kind: FieldSubmissionItem["kind"],
    targetName: string,
    summary: string
  ) => {
    const entry: FieldSubmissionItem = {
      id: `fld-${submissions.length + 201}`,
      kind,
      targetName,
      summary,
      sourceType: "manual",
      submittedAt: POC_REFERENCE_ISO,
      syncStatus: isOffline ? "menunggu" : "tersinkron",
      actor: "ptg-jombor-01",
    };
    setSubmissions((prev) => [entry, ...prev]);

    if (isOffline) {
      toast.warning("Tersimpan di antrean offline lokal (IndexedDB UI simulasi).");
    } else {
      toast.success(`${kind} dikirim & dicatat dengan label Manual.`);
    }
  };

  const handleSyncQueue = () => {
    if (isOffline) {
      toast.error("Tidak dapat sinkronkan saat Mode Offline aktif.");
      return;
    }
    if (pendingCount === 0) {
      toast.info("Seluruh catatan lapangan sudah tersinkron.");
      return;
    }
    setIsSyncing(true);
    setTimeout(() => {
      setSubmissions((prev) =>
        prev.map((item) => ({ ...item, syncStatus: "tersinkron" }))
      );
      setIsSyncing(false);
      toast.success(`${pendingCount} antrean lokal berhasil disinkronkan secara idempoten.`);
    }, 550);
  };

  const handleSlotSubmit = (e: FormEvent) => {
    e.preventDefault();
    const num = Number(occupiedInput);
    if (!Number.isInteger(num) || num < 0 || num > selectedPr.capacity) {
      setSlotError(
        `Nilai terisi harus bilangan bulat dalam rentang 0 s.d. ${selectedPr.capacity} petak (INV-01).`
      );
      return;
    }
    if (slotReason.trim().length < 8) {
      setSlotError("Alasan rekonsiliasi wajib diisi minimal 8 karakter untuk jejak audit.");
      return;
    }
    setSlotError(null);
    setOccupiedOverrides((prev) => ({ ...prev, [selectedPr.id]: num }));
    appendSubmission(
      "Koreksi Slot",
      selectedPr.name,
      `Terisi ${num}/${selectedPr.capacity} petak · Alasan: ${slotReason.trim()}`
    );
    setSlotReason("");
  };

  const handleRuasSubmit = (e: FormEvent) => {
    e.preventDefault();
    const val = Number(ruasFlow);
    if (!Number.isFinite(val) || val < 0) {
      setRuasError("Hitungan arus kendaraan/jam harus bernilai >= 0.");
      return;
    }
    setRuasError(null);
    const target = CORRIDOR_ACCESS_LIST.find((c) => c.code === ruasCode)?.name ?? ruasCode;
    appendSubmission(
      "Pengamatan Ruas",
      target,
      `${val} kendaraan/jam (${ruasPeriod}) · Status: ${ruasLevel.toUpperCase()}`
    );
  };

  const handleIncidentSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (incidentDesc.trim().length < 8) {
      setIncidentError("Deskripsi gangguan wajib diisi minimal 8 karakter.");
      return;
    }
    setIncidentError(null);
    appendSubmission(
      "Gangguan Layanan",
      incidentTarget,
      `[${incidentSeverity.toUpperCase()}] ${incidentDesc.trim()}`
    );
    setIncidentDesc("");
  };

  return (
    <div className="min-h-dvh bg-bg-base">
      {/* Top Field PWA Bar (No sidebar sesuai DESIGN.md §7.6) */}
      <header className="sticky top-0 z-40 border-b border-border-muted bg-sidebar-bg text-white">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-3 min-w-0">
            <Link
              href="/"
              aria-label="Kembali ke Peta Publik"
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/10 text-sidebar-text hover:bg-white/20 hover:text-white"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            </Link>
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-bold text-white">
                PWA Petugas Lapangan
              </p>
              <p className="truncate font-mono text-[11px] text-sidebar-text-muted">
                ptg-jombor-01 · Pos Jombor
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setIsOffline((prev) => !prev)}
              aria-pressed={isOffline}
              className={cn(
                "inline-flex h-9 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold transition-colors",
                isOffline
                  ? "border-amber-300 bg-status-amber-bg text-status-amber"
                  : "border-emerald-400/40 bg-emerald-950/70 text-emerald-200 hover:bg-emerald-900"
              )}
            >
              {isOffline ? (
                <>
                  <WifiOff className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Simulasi Offline</span>
                </>
              ) : (
                <>
                  <Wifi className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Online</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleSyncQueue}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-brand-accent px-3 text-xs font-bold text-sidebar-bg hover:bg-emerald-300"
            >
              <RefreshCw
                className={cn("h-3.5 w-3.5", isSyncing && "animate-spin")}
                aria-hidden="true"
              />
              <span>
                Sinkronkan{" "}
                <span className="font-mono tabular-nums">({pendingCount})</span>
              </span>
            </button>
          </div>
        </div>
      </header>

      {/* Sticky Offline Banner wajib sesuai DESIGN.md §6.7 & §7.6 */}
      {isOffline && (
        <div
          role="alert"
          className="sticky top-14 z-30 border-b border-amber-300 bg-status-amber-bg px-4 py-2.5 text-status-amber"
        >
          <div className="mx-auto flex max-w-4xl items-center justify-between gap-2 text-xs font-semibold sm:text-sm">
            <span className="flex items-center gap-2">
              <WifiOff className="h-4 w-4 shrink-0" aria-hidden="true" />
              Mode Offline — data disimpan di antrean lokal dan akan disinkronkan saat koneksi pulih.
            </span>
            <span className="font-mono tabular-nums">{pendingCount} antrean</span>
          </div>
        </div>
      )}

      <main
        id="main-content"
        tabIndex={-1}
        className="mx-auto w-full max-w-4xl space-y-6 p-4 sm:p-6 focus:outline-none"
      >
        {/* Title & Quick Nav to Admin */}
        <div className="flex flex-col justify-between gap-3 rounded-xl border border-border-muted bg-surface p-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <HardHat className="h-5 w-5 text-brand-primary" aria-hidden="true" />
              <h1 className="font-display text-lg font-bold text-text-primary sm:text-xl">
                Input Lapangan & Rekonsiliasi
              </h1>
              <StatusBadge variant="manual" />
              <StatusBadge variant="simulasi" />
            </div>
            <p className="mt-1 text-xs text-text-secondary">
              Seluruh perubahan wajib mencantumkan alasan & hanya memproses agregat non-PII (INV-01, INV-03, INV-08).
            </p>
          </div>
          <Link
            href="/admin"
            className="inline-flex shrink-0 items-center justify-center rounded-lg border border-border bg-surface-raised px-3 py-2 text-xs font-semibold text-brand-primary hover:bg-brand-light"
          >
            Buka Konsol Admin →
          </Link>
        </div>

        {/* Switcher 3 Tugas Lapangan */}
        <div
          role="tablist"
          aria-label="Pilih jenis input lapangan"
          className="grid grid-cols-1 gap-2 sm:grid-cols-3"
        >
          {[
            { id: "slot" as const, label: "1. Koreksi Manual Petak", Icon: ParkingSquare },
            { id: "ruas" as const, label: "2. Pengamatan 2 Ruas", Icon: Waypoints },
            { id: "insiden" as const, label: "3. Gangguan Layanan", Icon: AlertTriangle },
          ].map(({ id, label, Icon }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={cn(
                  "flex min-h-12 items-center justify-center gap-2 rounded-xl border px-4 text-sm font-semibold transition-colors",
                  active
                    ? "border-brand-primary bg-brand-primary text-white shadow-xs"
                    : "border-border-muted bg-surface text-text-primary hover:bg-surface-raised"
                )}
              >
                <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Area (Tap target minimal 48px sesuai DESIGN.md §7.6 & forms guidance) */}
        <section className="rounded-2xl border border-border-muted bg-surface p-5 shadow-xs sm:p-6">
          {activeTab === "slot" && (
            <form onSubmit={handleSlotSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-muted pb-3">
                <h2 className="font-display text-base font-bold text-text-primary">
                  Koreksi Manual Okupansi Park-and-Ride (F07)
                </h2>
                <StatusBadge variant="manual" />
              </div>

              <div className="space-y-1">
                <label htmlFor="pr-select" className="block text-sm font-medium text-text-primary">
                  Lokasi Park-and-Ride
                </label>
                <select
                  id="pr-select"
                  value={slotLocationId}
                  onChange={(e) => {
                    const nextId = e.target.value;
                    setSlotLocationId(nextId);
                    const found = PARK_AND_RIDE_NODES.find((n) => n.id === nextId);
                    if (found) setOccupiedInput(String(found.occupied));
                    setSlotError(null);
                  }}
                  className="h-12 w-full rounded-xl border border-border-muted bg-surface-inset px-3.5 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                >
                  {PARK_AND_RIDE_NODES.map((n) => (
                    <option key={n.id} value={n.id}>
                      {n.name} (Maks {n.capacity} petak)
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="occupied-count" className="block text-sm font-medium text-text-primary">
                    Jumlah Terisi Aktual (0 s.d. {selectedPr.capacity})
                  </label>
                  <input
                    id="occupied-count"
                    type="number"
                    min={0}
                    max={selectedPr.capacity}
                    inputMode="numeric"
                    value={occupiedInput}
                    onChange={(e) => {
                      setOccupiedInput(e.target.value);
                      if (slotError) setSlotError(null);
                    }}
                    className="h-12 w-full rounded-xl border border-border-muted bg-surface-inset px-4 font-mono text-base font-semibold tabular-nums text-text-primary focus:border-brand-primary focus:bg-surface"
                  />
                </div>

                <div className="rounded-xl border border-border bg-surface-raised p-3 flex flex-col justify-center">
                  <span className="text-xs text-text-secondary">Kapasitas Saat Ini (Terbaca Sistem)</span>
                  <span className="mt-0.5 font-mono text-lg font-bold tabular-nums text-brand-primary">
                    {currentOccupied} / {selectedPr.capacity} petak
                  </span>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="slot-reason" className="block text-sm font-medium text-text-primary">
                  Alasan Rekonsiliasi Manual (Wajib Log Audit)
                </label>
                <textarea
                  id="slot-reason"
                  rows={3}
                  value={slotReason}
                  onChange={(e) => {
                    setSlotReason(e.target.value);
                    if (slotError) setSlotError(null);
                  }}
                  placeholder="Contoh: Selisih 2 kendaraan karena kalibrasi ulang palang pintu..."
                  className="w-full rounded-xl border border-border-muted bg-surface-inset p-3.5 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                />
              </div>

              {slotError && (
                <p role="alert" className="flex items-center gap-1.5 text-xs font-medium text-status-red">
                  <AlertCircle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  {slotError}
                </p>
              )}

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary text-sm font-semibold text-white hover:bg-brand-primary-hover"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isOffline ? "Simpan ke Antrean Offline" : "Simpan & Sinkronkan Koreksi"}</span>
              </button>
            </form>
          )}

          {activeTab === "ruas" && (
            <form onSubmit={handleRuasSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-muted pb-3">
                <h2 className="font-display text-base font-bold text-text-primary">
                  Laporan Pengamatan Agregat 2 Ruas Akses (F05)
                </h2>
                <StatusBadge variant="manual" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="ruas-select" className="block text-sm font-medium text-text-primary">
                    Ruas Akses Penyangga
                  </label>
                  <select
                    id="ruas-select"
                    value={ruasCode}
                    onChange={(e) => setRuasCode(e.target.value as "RUAS_1" | "RUAS_2")}
                    className="h-12 w-full rounded-xl border border-border-muted bg-surface-inset px-3.5 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                  >
                    <option value="RUAS_1">Ruas 1: Jl. Magelang — Jombor</option>
                    <option value="RUAS_2">Ruas 2: Jl. Bantul — Dongkelan</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label htmlFor="ruas-period" className="block text-sm font-medium text-text-primary">
                    Periode Pengamatan
                  </label>
                  <select
                    id="ruas-period"
                    value={ruasPeriod}
                    onChange={(e) => setRuasPeriod(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border-muted bg-surface-inset px-3.5 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                  >
                    <option value="06.45 – 07.45 WIB">06.45 – 07.45 WIB (Sibuk Pagi)</option>
                    <option value="12.00 – 13.00 WIB">12.00 – 13.00 WIB (Siang)</option>
                    <option value="16.15 – 17.15 WIB">16.15 – 17.15 WIB (Sibuk Sore)</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="ruas-flow" className="block text-sm font-medium text-text-primary">
                  Volume Arus Agregat (kendaraan/jam)
                </label>
                <input
                  id="ruas-flow"
                  type="number"
                  min={0}
                  inputMode="numeric"
                  value={ruasFlow}
                  onChange={(e) => setRuasFlow(e.target.value)}
                  className="h-12 w-full rounded-xl border border-border-muted bg-surface-inset px-4 font-mono text-base font-semibold tabular-nums text-text-primary focus:border-brand-primary focus:bg-surface"
                />
              </div>

              <fieldset className="space-y-2">
                <legend className="text-sm font-medium text-text-primary">
                  Tingkat Kepadatan Ruas
                </legend>
                <div className="grid grid-cols-3 gap-2">
                  {(
                    [
                      { val: "lancar", label: "Lancar" },
                      { val: "padat", label: "Padat" },
                      { val: "macet", label: "Antrean Panjang" },
                    ] as const
                  ).map((opt) => (
                    <label
                      key={opt.val}
                      className={cn(
                        "flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-xl border px-3 text-xs font-semibold sm:text-sm",
                        ruasLevel === opt.val
                          ? "border-brand-primary bg-surface-raised text-brand-primary"
                          : "border-border-muted bg-surface text-text-secondary"
                      )}
                    >
                      <input
                        type="radio"
                        name="ruas-level"
                        value={opt.val}
                        checked={ruasLevel === opt.val}
                        onChange={() => setRuasLevel(opt.val)}
                        className="accent-brand-primary"
                      />
                      <span>{opt.label}</span>
                    </label>
                  ))}
                </div>
              </fieldset>

              {ruasError && (
                <p role="alert" className="text-xs font-medium text-status-red">
                  {ruasError}
                </p>
              )}

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary text-sm font-semibold text-white hover:bg-brand-primary-hover"
              >
                <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                <span>{isOffline ? "Simpan Pengamatan Offline" : "Simpan & Terbitkan Ruas"}</span>
              </button>
            </form>
          )}

          {activeTab === "insiden" && (
            <form onSubmit={handleIncidentSubmit} className="space-y-4">
              <div className="flex items-center justify-between border-b border-border-muted pb-3">
                <h2 className="font-display text-base font-bold text-text-primary">
                  Laporan Gangguan Layanan / Halte (F06)
                </h2>
                <StatusBadge variant="manual" />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div className="space-y-1">
                  <label htmlFor="inc-target" className="block text-sm font-medium text-text-primary">
                    Target Lokasi / Halte
                  </label>
                  <input
                    id="inc-target"
                    type="text"
                    value={incidentTarget}
                    onChange={(e) => setIncidentTarget(e.target.value)}
                    className="h-12 w-full rounded-xl border border-border-muted bg-surface-inset px-3.5 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                  />
                </div>

                <div className="space-y-1">
                  <label htmlFor="inc-sev" className="block text-sm font-medium text-text-primary">
                    Tingkat Peringatan
                  </label>
                  <select
                    id="inc-sev"
                    value={incidentSeverity}
                    onChange={(e) =>
                      setIncidentSeverity(e.target.value as "warning" | "critical" | "info")
                    }
                    className="h-12 w-full rounded-xl border border-border-muted bg-surface-inset px-3.5 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                  >
                    <option value="info">Informasi Lapangan</option>
                    <option value="warning">Peringatan Antrean / Kepadatan</option>
                    <option value="critical">Gangguan Kritis / Perangkat</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="inc-desc" className="block text-sm font-medium text-text-primary">
                  Ringkasan Kondisi (Tanpa Identitas Pribadi / Plat Nomor)
                </label>
                <textarea
                  id="inc-desc"
                  rows={3}
                  value={incidentDesc}
                  onChange={(e) => {
                    setIncidentDesc(e.target.value);
                    if (incidentError) setIncidentError(null);
                  }}
                  placeholder="Contoh: Lajur masuk sedang pembersihan daun, dialihkan 10 menit..."
                  className="w-full rounded-xl border border-border-muted bg-surface-inset p-3.5 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                />
              </div>

              {incidentError && (
                <p role="alert" className="text-xs font-medium text-status-red">
                  {incidentError}
                </p>
              )}

              <button
                type="submit"
                className="flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-brand-primary text-sm font-semibold text-white hover:bg-brand-primary-hover"
              >
                <AlertTriangle className="h-4 w-4" aria-hidden="true" />
                <span>{isOffline ? "Antrekan Laporan Offline" : "Terbitkan Peringatan"}</span>
              </button>
            </form>
          )}
        </section>

        {/* Riwayat Input Hari Ini */}
        <section
          aria-labelledby="riwayat-petugas-heading"
          className="rounded-2xl border border-border-muted bg-surface p-5 shadow-xs space-y-3"
        >
          <div className="flex items-center justify-between">
            <h2 id="riwayat-petugas-heading" className="font-display text-sm font-bold text-text-primary">
              Riwayat Input Hari Ini ({submissions.length} catatan)
            </h2>
            <span className="font-mono text-xs text-text-secondary">
              Akun: ptg-jombor-01
            </span>
          </div>

          <div className="divide-y divide-border-muted">
            {submissions.map((item) => (
              <div
                key={item.id}
                className="flex flex-col justify-between gap-2 py-3 sm:flex-row sm:items-center"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded bg-surface-raised px-2 py-0.5 text-[11px] font-bold text-brand-primary">
                      {item.kind}
                    </span>
                    <span className="text-xs font-semibold text-text-primary">
                      {item.targetName}
                    </span>
                    <StatusBadge variant="manual" />
                  </div>
                  <p className="text-xs text-text-secondary">{item.summary}</p>
                </div>

                <div className="flex shrink-0 items-center gap-2 sm:flex-col sm:items-end">
                  <StatusBadge
                    variant={item.syncStatus === "tersinkron" ? "tersedia" : "padat"}
                    labelOverride={
                      item.syncStatus === "tersinkron" ? "Tersinkron" : "Menunggu Sync"
                    }
                  />
                  <span className="inline-flex items-center gap-1 font-mono text-[11px] tabular-nums text-text-secondary">
                    <Clock className="h-3 w-3" aria-hidden="true" />
                    {formatWibTimestamp(item.submittedAt)}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
