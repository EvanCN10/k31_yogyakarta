"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowRight,
  Car,
  Navigation,
  ParkingSquare,
  Search,
  Waypoints,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  ACTIVE_ALERTS,
  CORRIDOR_ACCESS_LIST,
  PARK_AND_RIDE_NODES,
  deriveParkAndRideStatus,
} from "@/lib/mock-data";
import { formatElapsedBadge } from "@/lib/time";
import { AppShell } from "./AppShell";
import { StatusBadge } from "./StatusBadge";
import { CapacityGauge } from "./CapacityGauge";
import { JogjaMap } from "./JogjaMap";
import type { StatusBarPill } from "./BottomStatusBar";

type StatusFilter = "all" | "tersedia" | "padat" | "penuh" | "stale";

export function HomeWorkspace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    PARK_AND_RIDE_NODES[0].id
  );
  const [simulateMissingCorridor, setSimulateMissingCorridor] = useState(false);

  const enrichedNodes = useMemo(
    () =>
      PARK_AND_RIDE_NODES.map((node) => ({
        node,
        status: deriveParkAndRideStatus(node),
        available: Math.max(0, node.capacity - node.occupied),
      })),
    []
  );

  const counts = useMemo(() => {
    const c = { tersedia: 0, padat: 0, penuh: 0, stale: 0 };
    for (const item of enrichedNodes) {
      if (item.status === "tersedia") c.tersedia += 1;
      else if (item.status === "padat") c.padat += 1;
      else if (item.status === "penuh") c.penuh += 1;
      else if (item.status === "stale") c.stale += 1;
    }
    return c;
  }, [enrichedNodes]);

  const filteredNodes = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return enrichedNodes.filter(({ node, status }) => {
      const matchesStatus = statusFilter === "all" || status === statusFilter;
      const matchesQuery =
        !q ||
        node.name.toLowerCase().includes(q) ||
        node.address.toLowerCase().includes(q) ||
        node.corridorArea.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [enrichedNodes, searchQuery, statusFilter]);

  const displayedCorridors = useMemo(() => {
    if (!simulateMissingCorridor) return CORRIDOR_ACCESS_LIST;
    return CORRIDOR_ACCESS_LIST.map((c, idx) =>
      idx === 1
        ? {
            ...c,
            metricValue: null,
            level: "unavailable" as const,
            sourceType: "unavailable" as const,
            sourceActor: "Belum ada pengamatan petugas",
            updatedAt: null,
          }
        : c
    );
  }, [simulateMissingCorridor]);

  const bottomPills: StatusBarPill[] = [
    { label: "Tersedia", count: counts.tersedia, tone: "green" },
    { label: "Padat >=90%", count: counts.padat, tone: "amber" },
    { label: "Penuh", count: counts.penuh, tone: "red" },
    { label: "Stale >120d", count: counts.stale, tone: "stale" },
    { label: "Total Simpul", count: enrichedNodes.length, tone: "neutral" },
  ];

  const filterChips: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "Semua", count: enrichedNodes.length },
    { key: "tersedia", label: "Tersedia", count: counts.tersedia },
    { key: "padat", label: "Padat", count: counts.padat },
    { key: "penuh", label: "Penuh", count: counts.penuh },
    { key: "stale", label: "Kedaluwarsa", count: counts.stale },
  ];

  const criticalAlerts = ACTIVE_ALERTS.filter((a) => a.severity !== "info");

  return (
    <AppShell
      pageTitle="Status Park-and-Ride & 2 Ruas Akses"
      breadcrumb="Beranda Publik"
      freshnessText="Pembaruan Simulasi · 09:45 WIB"
      roleLabel="Publik · Zero PII"
      bottomPills={bottomPills}
      bottomSyncLabel="TTL Kedaluwarsa: >120 detik · Alt. A Ethernet"
    >
      <div className="flex h-full w-full flex-col overflow-hidden lg:flex-row">
        {/* Panel List Kiri (GoRute bottom-sheet -> Desktop side panel ASCEND 360px) */}
        <section
          aria-label="Daftar simpul Park-and-Ride dan ruas akses"
          className="flex h-[52%] w-full shrink-0 flex-col border-b border-border-muted bg-surface lg:h-full lg:w-[370px] lg:border-r lg:border-b-0 xl:w-[400px]"
        >
          {/* Header Panel + Search + Filter Chips */}
          <div className="shrink-0 space-y-3 border-b border-border-muted px-4 py-3.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="font-display text-base font-bold text-text-primary">
                  Simpul Park-and-Ride & Ruas
                </h1>
                <p className="text-xs text-text-secondary">
                  1 unit pilot OMRON E3Z-T61 + 3 skenario uji ambang PoC
                </p>
              </div>
              <Link
                href="/rute"
                className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-brand-primary px-2.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-brand-primary-hover"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Cari Rute</span>
              </Link>
            </div>

            <search>
              <label htmlFor="search-pr" className="visually-hidden">
                Cari lokasi Park-and-Ride atau ruas penyangga
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  id="search-pr"
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari Jombor, Giwangan, Gamping..."
                  className="h-9 w-full rounded-lg border border-border-muted bg-surface-inset pr-3 pl-9 text-sm text-text-primary placeholder:text-text-disabled focus:border-brand-primary focus:bg-surface"
                />
              </div>
            </search>

            {/* Filter Chips (GoRute transport/status filter pattern) */}
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status simpul">
              {filterChips.map((chip) => {
                const active = statusFilter === chip.key;
                return (
                  <button
                    key={chip.key}
                    type="button"
                    aria-pressed={active}
                    onClick={() => setStatusFilter(chip.key)}
                    className={cn(
                      "inline-flex min-h-7 items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-medium transition-colors",
                      active
                        ? "border-brand-primary bg-brand-primary text-white"
                        : "border-border-muted bg-surface text-text-secondary hover:bg-surface-raised hover:text-text-primary"
                    )}
                  >
                    <span>{chip.label}</span>
                    <span
                      className={cn(
                        "font-mono text-[11px] tabular-nums",
                        active ? "text-emerald-200" : "text-text-secondary"
                      )}
                    >
                      {chip.count}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Scrollable Cards Area */}
          <div className="scroll-panel flex-1 divide-y divide-border-muted">
            {/* Peringatan Dini Aktif (F06) */}
            {criticalAlerts.length > 0 && (
              <div className="bg-alert-warning-bg/70 px-4 py-3">
                <div className="flex items-center gap-2 text-xs font-semibold text-status-amber">
                  <AlertTriangle className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Peringatan Operasional Aktif ({criticalAlerts.length})</span>
                </div>
                <ul className="mt-1.5 space-y-1">
                  {criticalAlerts.map((al) => (
                    <li key={al.id} className="text-xs text-text-primary">
                      <span className="font-semibold">{al.targetName}:</span> {al.title}
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Daftar Lokasi Park-and-Ride */}
            {filteredNodes.length === 0 ? (
              <div className="p-6 text-center text-xs text-text-secondary">
                Tidak ada simpul Park-and-Ride yang sesuai filter pencarian.
              </div>
            ) : (
              filteredNodes.map(({ node, status, available }) => {
                const isSelected = node.id === selectedNodeId;
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => setSelectedNodeId(node.id)}
                    aria-pressed={isSelected}
                    className={cn(
                      "flex w-full gap-3 p-4 text-left transition-colors",
                      isSelected
                        ? "border-l-4 border-brand-accent bg-surface-raised"
                        : "hover:bg-surface-raised/60"
                    )}
                  >
                    <div
                      className={cn(
                        "flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border",
                        status === "tersedia"
                          ? "border-emerald-200 bg-status-green-bg text-status-green"
                          : status === "padat"
                            ? "border-amber-200 bg-status-amber-bg text-status-amber"
                            : status === "penuh"
                              ? "border-red-200 bg-status-red-bg text-status-red"
                              : "border-gray-300 bg-status-stale-bg text-status-stale"
                      )}
                    >
                      <ParkingSquare className="h-5 w-5" aria-hidden="true" />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="block font-display text-sm font-bold leading-snug text-text-primary">
                            {node.name}
                          </span>
                          <span className="mt-0.5 block text-xs text-text-secondary">
                            {node.corridorArea}
                          </span>
                        </div>
                        <StatusBadge variant={status} />
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-baseline justify-between gap-2">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-mono text-xl font-bold tabular-nums text-brand-primary">
                            {status === "stale" ? "--" : available}
                          </span>
                          <span className="text-xs text-text-secondary">
                            / <span className="font-mono tabular-nums">{node.capacity}</span> petak kosong
                          </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-1">
                          {node.sourceType === "manual" && <StatusBadge variant="manual" />}
                          <StatusBadge variant="simulasi" />
                        </div>
                      </div>

                      <CapacityGauge
                        occupied={node.occupied}
                        capacity={node.capacity}
                        isStale={status === "stale"}
                        className="mt-2"
                      />

                      <div className="mt-2 flex flex-wrap items-center justify-between gap-1 font-mono text-[11px] tabular-nums text-text-secondary">
                        <span>{formatElapsedBadge(node.lastSensorAt)}</span>
                        <span>{node.operatingHours}</span>
                      </div>

                      {node.isPilotPrimary && (
                        <p className="mt-1.5 text-[11px] font-medium text-brand-primary">
                          Halte terhubung: {node.connectedStops[0]}
                        </p>
                      )}
                    </div>
                  </button>
                );
              })
            )}

            {/* Seksi 2 Ruas Akses Penyangga (F05) */}
            <div className="bg-bg-base/60 p-4 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <Waypoints className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                  <h2 className="font-display text-xs font-bold uppercase tracking-wider text-text-primary">
                    Indikator 2 Ruas Akses Penyangga (F05)
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() => setSimulateMissingCorridor((prev) => !prev)}
                  className="rounded border border-border-muted bg-surface px-2 py-0.5 text-[11px] font-medium text-text-secondary hover:border-brand-primary hover:text-brand-primary"
                >
                  {simulateMissingCorridor ? "Pulihkan Ruas 2" : "Uji Ruas Kosong"}
                </button>
              </div>

              <div className="space-y-2.5">
                {displayedCorridors.map((ruas) => (
                  <article
                    key={ruas.id}
                    className="rounded-xl border border-border-muted bg-surface p-3 shadow-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="font-display text-xs font-bold text-text-primary">
                          {ruas.name}
                        </p>
                        <p className="text-[11px] text-text-secondary">{ruas.segment}</p>
                      </div>
                      <StatusBadge
                        variant={
                          ruas.level === "lancar"
                            ? "lancar"
                            : ruas.level === "padat" || ruas.level === "macet"
                              ? "macet"
                              : "unavailable"
                        }
                      />
                    </div>

                    {ruas.metricValue !== null && ruas.updatedAt ? (
                      <div className="mt-2.5 flex items-end justify-between border-t border-border-muted pt-2">
                        <div>
                          <span className="font-mono text-base font-bold tabular-nums text-text-primary">
                            {ruas.metricValue}
                          </span>{" "}
                          <span className="text-xs text-text-secondary">{ruas.metricUnit}</span>
                          <p className="mt-0.5 text-[11px] text-text-secondary">
                            Periode: {ruas.period}
                          </p>
                        </div>
                        <div className="text-right">
                          <StatusBadge variant="manual" />
                          <p className="mt-1 font-mono text-[11px] tabular-nums text-text-secondary">
                            {formatElapsedBadge(ruas.updatedAt)}
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="mt-2.5 rounded-lg border border-dashed border-gray-300 bg-status-stale-bg px-3 py-2 text-xs text-text-secondary">
                        Data tidak tersedia — menunggu laporan pengamatan agregat petugas.
                      </div>
                    )}
                  </article>
                ))}
              </div>

              {/* Aksi cepat multimoda */}
              <Link
                href="/rute"
                className="flex items-center justify-between rounded-xl border border-border bg-brand-xlight px-3.5 py-2.5 text-xs font-semibold text-brand-primary transition-colors hover:bg-brand-light"
              >
                <span className="flex items-center gap-2">
                  <Car className="h-4 w-4" aria-hidden="true" />
                  Lanjutkan ke Perencana Rute First/Last-Mile
                </span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </section>

        {/* Map Canvas Kanan */}
        <section
          aria-label="Peta interaktif Jogja Transit"
          className="min-h-0 flex-1"
        >
          <JogjaMap
            nodes={PARK_AND_RIDE_NODES}
            corridors={displayedCorridors}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            topBannerText="Aglomerasi Kartamantul · 1 Pilot P&R + 2 Ruas Akses (Simulasi PoC)"
          />
        </section>
      </div>
    </AppShell>
  );
}
