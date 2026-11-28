"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import { toast } from "sonner";
import {
  AlertTriangle,
  ArrowUpDown,
  BarChart2,
  Calendar,
  Download,
  FileWarning,
  ShieldCheck,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { cn } from "@/lib/cn";
import {
  DAILY_RECAP_7D,
  HOURLY_OCCUPANCY_SERIES,
} from "@/lib/mock-data";
import { AppShell } from "./AppShell";
import { StatusBadge } from "./StatusBadge";

const emptySubscribe = () => () => {};
function useHydrated(): boolean {
  return useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
}

const STATUS_DISTRIBUTION = [
  { name: "Tersedia (<90%)", value: 68, color: "#16A34A" },
  { name: "Padat (>=90%)", value: 19, color: "#D97706" },
  { name: "Penuh (100%)", value: 8, color: "#DC2626" },
  { name: "Stale / Data Gap", value: 5, color: "#6B7280" },
];

type RecapSortCol = "date" | "avgOccupancyPct" | "peakOccupancyCount" | "sensorEvents";
type SortDir = "ascending" | "descending";

export function AdminRecapWorkspace() {
  const hydrated = useHydrated();
  const [periodRange, setPeriodRange] = useState<"7d" | "3d">("7d");
  const [sortCol, setSortCol] = useState<RecapSortCol>("date");
  const [sortDir, setSortDir] = useState<SortDir>("descending");
  const [sortAnnouncement, setSortAnnouncement] = useState("");

  const filteredDaily = useMemo(() => {
    const subset =
      periodRange === "3d" ? DAILY_RECAP_7D.slice(-3) : DAILY_RECAP_7D;
    const factor = sortDir === "ascending" ? 1 : -1;
    return [...subset].sort((a, b) => {
      if (sortCol === "date") {
        return factor * a.date.localeCompare(b.date);
      }
      const valA = a[sortCol] ?? 0;
      const valB = b[sortCol] ?? 0;
      return factor * (valA - valB);
    });
  }, [periodRange, sortCol, sortDir]);

  const toggleSort = (col: RecapSortCol, label: string) => {
    const nextDir: SortDir =
      sortCol === col && sortDir === "ascending" ? "descending" : "ascending";
    setSortCol(col);
    setSortDir(nextDir);
    setSortAnnouncement(
      `Rekap harian diurutkan berdasarkan ${label}, ${
        nextDir === "ascending" ? "menaik" : "menurun"
      }.`
    );
  };

  const handleExportCsv = () => {
    const headers = [
      "tanggal",
      "lokasi",
      "okupansi_rata_persen",
      "jam_puncak_wib",
      "puncak_terisi",
      "kapasitas",
      "event_sensor",
      "rekonsiliasi_manual",
      "data_gap",
      "keterangan_gap",
      "status_data",
    ];
    const rows = filteredDaily.map((r) => [
      r.date,
      `"${r.locationName}"`,
      r.avgOccupancyPct ?? "",
      `"${r.peakHourWib}"`,
      r.peakOccupancyCount ?? "",
      r.capacity,
      r.sensorEvents,
      r.manualReconciliations,
      r.hasDataGap ? "YA" : "TIDAK",
      `"${r.gapNote ?? "-"}"`,
      "Simulasi PoC (Non-PII)",
    ]);
    const csvContent = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `jogja-transit-rekap-${periodRange}-non-pii.csv`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    toast.success("CSV agregat bebas PII berhasil diekspor (F08).");
  };

  return (
    <AppShell
      pageTitle="Rekap Harian & Ekspor Agregat CSV"
      breadcrumb="Admin / Rekap & Ekspor"
      freshnessText="Uji 7 Hari PoC · 22–28 Nov 2026"
      roleLabel="Admin Dishub · adm-dishub-kota"
      scrollableContent
    >
      <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
        {/* Header & Filter Bar */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border-muted bg-surface p-5 shadow-xs lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <BarChart2 className="h-5 w-5 text-brand-primary" aria-hidden="true" />
              <h1 className="font-display text-xl font-bold text-text-primary">
                Analitik Okupansi Harian & Ekspor CSV
              </h1>
              <StatusBadge variant="simulasi" />
            </div>
            <p className="text-xs text-text-secondary">
              Agregat operasional 7 hari tanpa kolom identitas komuter (Zero PII). Data gap ditandai eksplisit tanpa klaim kausal kemacetan.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="inline-flex items-center gap-1 rounded-lg border border-border-muted bg-surface-inset p-1">
              <Calendar className="ml-2 h-4 w-4 text-text-secondary" aria-hidden="true" />
              <button
                type="button"
                aria-pressed={periodRange === "7d"}
                onClick={() => setPeriodRange("7d")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  periodRange === "7d"
                    ? "bg-brand-primary text-white"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                7 Hari Uji PoC
              </button>
              <button
                type="button"
                aria-pressed={periodRange === "3d"}
                onClick={() => setPeriodRange("3d")}
                className={cn(
                  "rounded-md px-3 py-1.5 text-xs font-semibold transition-colors",
                  periodRange === "3d"
                    ? "bg-brand-primary text-white"
                    : "text-text-secondary hover:text-text-primary"
                )}
              >
                3 Hari Terakhir
              </button>
            </div>

            <button
              type="button"
              onClick={handleExportCsv}
              className="inline-flex h-10 items-center gap-2 rounded-xl bg-brand-primary px-4 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-brand-primary-hover"
            >
              <Download className="h-4 w-4" aria-hidden="true" />
              <span>Ekspor CSV Agregat</span>
            </button>
          </div>
        </div>

        {/* Row 1: 4 Metric Cards */}
        <section aria-label="Ringkasan metrik rekap" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <div className="rounded-xl border border-border-muted bg-surface p-4 shadow-xs">
            <p className="text-xs font-medium text-text-secondary">Rata-Rata Okupansi (Pilot #1)</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-brand-primary">
              73%
            </p>
            <p className="mt-1 text-[11px] text-text-secondary">
              Simulasi PoC · 22–28 Nov 2026
            </p>
          </div>

          <div className="rounded-xl border border-border-muted bg-surface p-4 shadow-xs">
            <p className="text-xs font-medium text-text-secondary">Puncak Okupansi Jam Sibuk</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-status-amber">
              119<span className="text-base font-normal text-text-secondary">/120</span>
            </p>
            <p className="mt-1 font-mono text-[11px] text-text-secondary">
              2026-11-26 · 07:30 WIB (99%)
            </p>
          </div>

          <div className="rounded-xl border border-border-muted bg-surface p-4 shadow-xs">
            <p className="text-xs font-medium text-text-secondary">Total Event Sensor / Manual</p>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-text-primary">
              3.072 <span className="text-base font-normal text-status-manual">/ 12</span>
            </p>
            <p className="mt-1 text-[11px] text-text-secondary">
              Akurasi berpasangan +/-1 petak (NF03)
            </p>
          </div>

          <div className="rounded-xl border border-amber-200 bg-alert-warning-bg p-4 shadow-xs">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-status-amber">Pelaporan Data Gap (INV-07)</p>
              <FileWarning className="h-4 w-4 text-status-amber" aria-hidden="true" />
            </div>
            <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-status-amber">
              25 mnt
            </p>
            <p className="mt-1 text-[11px] text-text-primary">
              1 segmen terputus (25 Nov, 11.10–11.35 WIB)
            </p>
          </div>
        </section>

        {/* Row 2: Time-Series Line Chart (Sensor vs Manual + Ambang 90%) */}
        <section className="rounded-xl border border-border-muted bg-surface p-5 shadow-xs space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-bold text-text-primary">
                Kurva Okupansi Per Jam: Sensor OMRON vs Verifikasi Manual
              </h2>
              <p className="text-xs text-text-secondary">
                Lokasi: P&R Simpul Utara — Jombor (Kapasitas 120 petak · Ambang peringatan 90% = 108 petak)
              </p>
            </div>
            <StatusBadge variant="simulasi" />
          </div>

          <div className="h-72 w-full">
            {hydrated ? (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={HOURLY_OCCUPANCY_SERIES} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                  <XAxis dataKey="jam" tick={{ fontSize: 12, fill: "#4B5563" }} />
                  <YAxis domain={[0, 130]} tick={{ fontSize: 12, fill: "#4B5563" }} />
                  <Tooltip
                    contentStyle={{
                      borderRadius: 10,
                      border: "1px solid #D1FAE5",
                      fontSize: 12,
                      fontFamily: "var(--font-mono)",
                    }}
                  />
                  <Legend wrapperStyle={{ fontSize: 12 }} />
                  <ReferenceLine
                    y={108}
                    stroke="#D97706"
                    strokeDasharray="4 4"
                    label={{ value: "Ambang 90% (108)", position: "insideTopRight", fill: "#B45309", fontSize: 11 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="sensor"
                    name="Hitungan Sensor Pi 4"
                    stroke="#16A34A"
                    strokeWidth={2.5}
                    dot={{ r: 3 }}
                  />
                  <Line
                    type="monotone"
                    dataKey="manual"
                    name="Verifikasi Manual Petugas"
                    stroke="#6D28D9"
                    strokeWidth={2}
                    strokeDasharray="5 4"
                    dot={{ r: 3 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-full w-full animate-pulse rounded-lg bg-surface-inset" />
            )}
          </div>
        </section>

        {/* Row 3: Bar Chart Harian & Pie Distribusi Status */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          <section className="lg:col-span-2 rounded-xl border border-border-muted bg-surface p-5 shadow-xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="font-display text-base font-bold text-text-primary">
                  Perbandingan Puncak Okupansi & Event Harian (Simulasi PoC)
                </h2>
                <p className="text-xs text-text-secondary">
                  Hari dengan label Data Gap ditandai eksplisit; tidak diklaim sebagai dampak kausal pengurangan macet kota.
                </p>
              </div>
              <StatusBadge variant="simulasi" />
            </div>

            <div className="h-64 w-full">
              {hydrated ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={filteredDaily} margin={{ top: 10, right: 16, left: 0, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#E5E7EB" />
                    <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#4B5563" }} />
                    <YAxis tick={{ fontSize: 11, fill: "#4B5563" }} />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #D1FAE5",
                        fontSize: 12,
                        fontFamily: "var(--font-mono)",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: 12 }} />
                    <Bar dataKey="avgOccupancyPct" name="Rata-Rata Okupansi (%)" fill="#1A6B3A" radius={[6, 6, 0, 0]} />
                    <Bar dataKey="peakOccupancyCount" name="Puncak Petak Terisi" fill="#2ECC71" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-lg bg-surface-inset" />
              )}
            </div>
          </section>

          <section className="rounded-xl border border-border-muted bg-surface p-5 shadow-xs space-y-3">
            <h2 className="font-display text-base font-bold text-text-primary">
              Proporsi Waktu Status Simpul
            </h2>
            <p className="text-xs text-text-secondary">
              Persentase jam operasional per status semantik (Simulasi PoC).
            </p>
            <div className="h-52 w-full">
              {hydrated ? (
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={STATUS_DISTRIBUTION}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={48}
                      outerRadius={78}
                      paddingAngle={3}
                    >
                      {STATUS_DISTRIBUTION.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        borderRadius: 10,
                        border: "1px solid #E5E7EB",
                        fontSize: 12,
                        fontFamily: "var(--font-mono)",
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              ) : (
                <div className="h-full w-full animate-pulse rounded-lg bg-surface-inset" />
              )}
            </div>
            <ul className="grid grid-cols-2 gap-1.5 text-xs">
              {STATUS_DISTRIBUTION.map((item) => (
                <li key={item.name} className="flex items-center gap-1.5">
                  <span
                    className="h-2.5 w-2.5 shrink-0 rounded-full"
                    style={{ backgroundColor: item.color }}
                    aria-hidden="true"
                  />
                  <span className="truncate text-text-secondary">{item.name}</span>
                  <span className="ml-auto font-mono font-semibold tabular-nums text-text-primary">
                    {item.value}%
                  </span>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Row 4: Sortable Summary Table */}
        <section className="rounded-xl border border-border-muted bg-surface shadow-xs overflow-hidden">
          <div role="status" className="visually-hidden">
            {sortAnnouncement}
          </div>
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="rekap-table-caption"
            className="table-wrapper"
          >
            <table className="w-full min-w-[760px] text-sm">
              <caption
                id="rekap-table-caption"
                className="border-b border-border-muted bg-surface px-4 py-3 text-left font-display text-sm font-bold text-text-primary"
              >
                Tabel Rekap Agregat Harian — Bebas PII ({filteredDaily.length} hari)
              </caption>
              <thead className="bg-surface-raised text-xs uppercase tracking-wider text-text-secondary">
                <tr className="border-b border-border-muted">
                  <th
                    scope="col"
                    aria-sort={sortCol === "date" ? sortDir : undefined}
                    className="border-b border-border-muted font-semibold"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort("date", "Tanggal")}
                      className="sort-header-btn"
                    >
                      <span>Tanggal</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="border-b border-border-muted px-4 py-3 text-left font-semibold">
                    Lokasi Simpul
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortCol === "avgOccupancyPct" ? sortDir : undefined}
                    className="border-b border-border-muted font-semibold"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort("avgOccupancyPct", "Rata-rata Okupansi")}
                      className="sort-header-btn"
                    >
                      <span>Rata-Rata</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortCol === "peakOccupancyCount" ? sortDir : undefined}
                    className="border-b border-border-muted font-semibold"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort("peakOccupancyCount", "Puncak Terisi")}
                      className="sort-header-btn"
                    >
                      <span>Puncak Terisi</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </th>
                  <th
                    scope="col"
                    aria-sort={sortCol === "sensorEvents" ? sortDir : undefined}
                    className="border-b border-border-muted font-semibold"
                  >
                    <button
                      type="button"
                      onClick={() => toggleSort("sensorEvents", "Event Sensor")}
                      className="sort-header-btn"
                    >
                      <span>Sensor / Manual</span>
                      <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                    </button>
                  </th>
                  <th scope="col" className="border-b border-border-muted px-4 py-3 text-left font-semibold">
                    Integritas & Data Gap
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-muted">
                {filteredDaily.map((row) => (
                  <tr key={row.date} className="hover:bg-surface-raised/60 transition-colors">
                    <th scope="row" className="px-4 py-3 text-left font-mono text-xs font-semibold whitespace-nowrap tabular-nums text-text-primary">
                      {row.date}
                    </th>
                    <td className="px-4 py-3 text-xs font-medium text-text-primary">
                      {row.locationName}
                    </td>
                    <td className="px-4 py-3 font-mono text-xs font-bold tabular-nums text-brand-primary">
                      {row.avgOccupancyPct}%
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-text-primary">
                      {row.peakOccupancyCount}/{row.capacity}{" "}
                      <span className="text-text-secondary">({row.peakHourWib})</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs tabular-nums text-text-secondary">
                      {row.sensorEvents} sensor · {row.manualReconciliations} manual
                    </td>
                    <td className="px-4 py-3 text-xs">
                      {row.hasDataGap ? (
                        <div className="space-y-1">
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-200 bg-status-amber-bg px-2 py-0.5 text-[11px] font-semibold text-status-amber">
                            <AlertTriangle className="h-3 w-3" aria-hidden="true" />
                            Data Gap Tercatat
                          </span>
                          <p className="text-[11px] text-text-secondary">{row.gapNote}</p>
                        </div>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-status-green">
                          <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                          Utuh (Non-PII)
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
