"use client";

import { useMemo, useState } from "react";
import {
  ArrowUpDown,
  Bus,
  Clock,
  Info,
  MapPin,
  Search,
  TrainFront,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { TRANSIT_SCHEDULES, type TransitRouteSchedule } from "@/lib/mock-data";
import { AppShell } from "./AppShell";
import { StatusBadge } from "./StatusBadge";

type SortColumn = "corridorCode" | "headwayMinutes" | "firstDeparture";
type SortDir = "ascending" | "descending";

const collator = new Intl.Collator("id", { numeric: true, sensitivity: "base" });

export function ScheduleWorkspace() {
  const [query, setQuery] = useState("");
  const [modeFilter, setModeFilter] = useState<"Semua" | "Trans Jogja" | "KRL Commuter">("Semua");
  const [selectedScheduleId, setSelectedScheduleId] = useState<string>(
    TRANSIT_SCHEDULES[0].id
  );
  const [sortCol, setSortCol] = useState<SortColumn>("corridorCode");
  const [sortDir, setSortDir] = useState<SortDir>("ascending");
  const [sortAnnouncement, setSortAnnouncement] = useState("");

  const filteredAndSorted = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = TRANSIT_SCHEDULES.filter((item) => {
      const matchMode = modeFilter === "Semua" || item.mode === modeFilter;
      const matchQ =
        !q ||
        item.corridorCode.toLowerCase().includes(q) ||
        item.corridorName.toLowerCase().includes(q) ||
        item.parkAndRideConnection.toLowerCase().includes(q) ||
        item.stops.some((s) => s.name.toLowerCase().includes(q));
      return matchMode && matchQ;
    });

    const factor = sortDir === "ascending" ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortCol === "headwayMinutes") {
        return factor * (a.headwayMinutes - b.headwayMinutes);
      }
      return factor * collator.compare(a[sortCol], b[sortCol]);
    });
  }, [query, modeFilter, sortCol, sortDir]);

  const activeSchedule: TransitRouteSchedule | undefined = useMemo(
    () =>
      filteredAndSorted.find((s) => s.id === selectedScheduleId) ??
      filteredAndSorted[0],
    [filteredAndSorted, selectedScheduleId]
  );

  const toggleSort = (col: SortColumn, label: string) => {
    const nextDir: SortDir =
      sortCol === col && sortDir === "ascending" ? "descending" : "ascending";
    setSortCol(col);
    setSortDir(nextDir);
    setSortAnnouncement(
      `Tabel diurutkan berdasarkan ${label}, ${
        nextDir === "ascending" ? "menaik" : "menurun"
      }, ${filteredAndSorted.length} koridor.`
    );
  };

  return (
    <AppShell
      pageTitle="Jadwal Angkutan & Halte Penghubung"
      breadcrumb="Jadwal & Halte"
      freshnessText="GTFS Statis · v0.9-poc"
      roleLabel="Publik · Zero PII"
      scrollableContent
    >
      <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
        {/* Header & Non-Realtime Notice (INV-04) */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border-muted bg-surface p-5 shadow-xs lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="font-display text-xl font-bold text-text-primary">
                Jadwal Statis & Halte Integrasi
              </h1>
              <StatusBadge variant="simulasi" />
            </div>
            <p className="text-sm text-text-secondary">
              Koneksi halte penghubung dari simpul Park-and-Ride ke koridor Trans Jogja dan KRL Commuter.
            </p>
          </div>

          <div className="flex items-start gap-2.5 rounded-lg border border-sky-200 bg-alert-info-bg px-3.5 py-2.5 text-xs text-alert-info lg:max-w-md">
            <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <div>
              <p className="font-semibold">Non-Real-Time Bus Tracking (Batasan PoC)</p>
              <p className="mt-0.5 text-text-secondary">
                Jadwal bersumber dari dataset statis terversi, bukan posisi GPS armada bus langsung.
              </p>
            </div>
          </div>
        </div>

        {/* Filter Toolbar */}
        <search className="flex flex-col gap-3 rounded-xl border border-border-muted bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-sm">
            <label htmlFor="jadwal-search" className="visually-hidden">
              Cari koridor, nama halte, atau simpul P&R
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              id="jadwal-search"
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari koridor (TJ-2A), halte (Jombor, Malioboro)..."
              className="h-10 w-full rounded-lg border border-border-muted bg-surface-inset pr-3 pl-9 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2" role="group" aria-label="Filter moda">
            {(["Semua", "Trans Jogja", "KRL Commuter"] as const).map((m) => (
              <button
                key={m}
                type="button"
                aria-pressed={modeFilter === m}
                onClick={() => setModeFilter(m)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                  modeFilter === m
                    ? "border-brand-primary bg-brand-primary text-white"
                    : "border-border-muted bg-surface text-text-secondary hover:bg-surface-raised"
                )}
              >
                {m}
              </button>
            ))}
          </div>
        </search>

        {/* Grid: Tabel Jadwal Kiri + Panel Urutan Halte Kanan */}
        <div className="grid grid-cols-1 gap-6 xl:grid-cols-3">
          {/* Timetable Table (2 kolom) */}
          <div className="xl:col-span-2 rounded-xl border border-border-muted bg-surface shadow-xs overflow-hidden">
            <div role="status" className="visually-hidden">
              {sortAnnouncement}
            </div>
            <div
              tabIndex={0}
              role="region"
              aria-labelledby="jadwal-table-caption"
              className="table-wrapper"
            >
              <table className="w-full text-sm">
                <caption
                  id="jadwal-table-caption"
                  className="border-b border-border-muted bg-surface px-4 py-3 text-left font-display text-sm font-bold text-text-primary"
                >
                  Daftar Koridor Penghubung Park-and-Ride ({filteredAndSorted.length} koridor)
                </caption>
                <thead className="sticky top-0 z-10 bg-surface-raised text-xs uppercase tracking-wider text-text-secondary">
                  <tr className="border-b border-border-muted">
                    <th
                      scope="col"
                      aria-sort={sortCol === "corridorCode" ? sortDir : undefined}
                      className="border-b border-border-muted text-left font-semibold"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort("corridorCode", "Koridor")}
                        className="sort-header-btn px-3"
                      >
                        <span>Koridor & Moda</span>
                        <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </th>
                    <th scope="col" className="border-b border-border-muted px-3 py-3 text-left font-semibold">
                      Koneksi Park-and-Ride
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortCol === "firstDeparture" ? sortDir : undefined}
                      className="border-b border-border-muted text-left font-semibold"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort("firstDeparture", "Jam Layanan")}
                        className="sort-header-btn px-3"
                      >
                        <span>Jam Layanan</span>
                        <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </th>
                    <th
                      scope="col"
                      aria-sort={sortCol === "headwayMinutes" ? sortDir : undefined}
                      className="border-b border-border-muted text-left font-semibold"
                    >
                      <button
                        type="button"
                        onClick={() => toggleSort("headwayMinutes", "Interval")}
                        className="sort-header-btn px-3"
                      >
                        <span>Interval</span>
                        <ArrowUpDown className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      </button>
                    </th>
                    <th scope="col" className="border-b border-border-muted px-3 py-3 text-left font-semibold">
                      Versi & Status
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-muted">
                  {filteredAndSorted.map((row) => {
                    const selected = activeSchedule?.id === row.id;
                    return (
                      <tr
                        key={row.id}
                        className={cn(
                          "transition-colors",
                          selected ? "bg-surface-raised" : "hover:bg-surface-raised/60"
                        )}
                      >
                        <th scope="row" className="px-3 py-3 text-left align-top font-normal">
                          <button
                            type="button"
                            onClick={() => setSelectedScheduleId(row.id)}
                            className="group text-left focus-visible:rounded"
                          >
                            <div className="flex items-center gap-1.5">
                              {row.mode === "KRL Commuter" ? (
                                <TrainFront className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                              ) : (
                                <Bus className="h-4 w-4 shrink-0 text-brand-primary" aria-hidden="true" />
                              )}
                              <span className="font-mono text-xs font-bold whitespace-nowrap text-brand-primary group-hover:underline">
                                {row.corridorCode}
                              </span>
                            </div>
                            <p className="mt-1 text-xs font-semibold leading-snug text-text-primary">{row.corridorName}</p>
                          </button>
                        </th>

                        <td className="px-3 py-3 align-top text-xs text-text-secondary">
                          <p className="font-medium leading-snug text-text-primary">{row.parkAndRideConnection}</p>
                          <p className="mt-0.5 text-[11px]">
                            {row.originStop} → {row.destinationStop}
                          </p>
                        </td>

                        <td className="px-3 py-3 align-top font-mono text-xs whitespace-nowrap tabular-nums text-text-primary">
                          {row.firstDeparture}–{row.lastDeparture} WIB
                          <span className="mt-0.5 block font-sans text-[11px] whitespace-normal text-text-secondary">
                            Tarif: {row.fareRp}
                          </span>
                        </td>

                        <td className="px-3 py-3 align-top font-mono text-xs font-semibold whitespace-nowrap tabular-nums text-text-primary">
                          {row.headwayMinutes > 0 ? `±${row.headwayMinutes} mnt` : "--"}
                        </td>

                        <td className="px-3 py-3 align-top space-y-1.5">
                          <StatusBadge
                            variant={
                              row.operatingStatus === "Data tidak tersedia"
                                ? "unavailable"
                                : row.isStaleFeed
                                  ? "stale"
                                  : "tersedia"
                            }
                            labelOverride={
                              row.operatingStatus === "Data tidak tersedia"
                                ? "Data tidak tersedia"
                                : row.isStaleFeed
                                  ? "Versi Arsip (Stale)"
                                  : "Statis Terversi"
                            }
                          />
                          <p className="font-mono text-[11px] text-text-secondary">
                            {row.gtfsVersionDate}
                          </p>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Detail Urutan Halte Panel Kanan */}
          <aside
            aria-label="Detail urutan halte koridor terpilih"
            className="rounded-xl border border-border-muted bg-surface p-5 shadow-xs space-y-4"
          >
            {activeSchedule ? (
              <>
                <div className="space-y-1 border-b border-border-muted pb-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-brand-primary">
                      {activeSchedule.corridorCode} · {activeSchedule.mode}
                    </span>
                    <StatusBadge
                      variant={
                        activeSchedule.operatingStatus === "Data tidak tersedia"
                          ? "unavailable"
                          : activeSchedule.isStaleFeed
                            ? "stale"
                            : "simulasi"
                      }
                    />
                  </div>
                  <h2 className="font-display text-base font-bold text-text-primary">
                    {activeSchedule.corridorName}
                  </h2>
                  <p className="text-xs text-text-secondary">
                    Sumber: {activeSchedule.gtfsSource}
                  </p>
                  <p className="font-mono text-[11px] text-text-secondary">
                    Versi Data: {activeSchedule.gtfsVersionDate}
                  </p>
                </div>

                {activeSchedule.stops.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-gray-300 bg-status-stale-bg p-4 text-xs text-text-secondary">
                    Data tidak tersedia — daftar halte dan jadwal koridor ini belum disuplai oleh operator angkutan resmi.
                  </div>
                ) : (
                  <ol className="relative ml-2.5 space-y-3 border-l-2 border-border-strong pl-5">
                    {activeSchedule.stops.map((stop, index) => (
                      <li key={stop.name} className="relative">
                        <span
                          className={cn(
                            "absolute -left-[25px] top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full border-2 border-white",
                            index === 0 ? "bg-brand-accent" : "bg-brand-primary"
                          )}
                          aria-hidden="true"
                        />
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="flex items-center gap-1.5 text-xs font-semibold text-text-primary">
                              <MapPin className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                              {stop.name}
                            </p>
                            {stop.transferNote && (
                              <p className="mt-0.5 text-[11px] text-brand-primary">
                                {stop.transferNote}
                              </p>
                            )}
                          </div>
                          <span className="inline-flex shrink-0 items-center gap-1 font-mono text-xs tabular-nums text-text-secondary">
                            <Clock className="h-3 w-3" aria-hidden="true" />
                            +{stop.estimatedMinutesFromStart} mnt
                          </span>
                        </div>
                      </li>
                    ))}
                  </ol>
                )}
              </>
            ) : (
              <p className="text-xs text-text-secondary">
                Pilih koridor pada tabel untuk meninjau daftar halte penghubung.
              </p>
            )}
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
