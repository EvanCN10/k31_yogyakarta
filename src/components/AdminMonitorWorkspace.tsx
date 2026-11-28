"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  Activity,
  AlertTriangle,
  BarChart2,
  Cpu,
  ParkingSquare,
  ScrollText,
  Search,
  Server,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  ACTIVE_ALERTS,
  CORRIDOR_ACCESS_LIST,
  GATEWAY_TELEMETRY,
  PARK_AND_RIDE_NODES,
  deriveParkAndRideStatus,
} from "@/lib/mock-data";
import { formatElapsedBadge } from "@/lib/time";
import { AppShell } from "./AppShell";
import { StatusBadge } from "./StatusBadge";
import { CapacityGauge } from "./CapacityGauge";
import { JogjaMap } from "./JogjaMap";
import type { StatusBarPill } from "./BottomStatusBar";

type MonitorTab = "semua" | "alert" | "gateway";

export function AdminMonitorWorkspace() {
  const [tab, setTab] = useState<MonitorTab>("semua");
  const [query, setQuery] = useState("");
  const [selectedNodeId, setSelectedNodeId] = useState<string>(
    PARK_AND_RIDE_NODES[0].id
  );
  const [dismissedAlerts, setDismissedAlerts] = useState<string[]>([]);

  const visibleAlerts = useMemo(
    () => ACTIVE_ALERTS.filter((a) => !dismissedAlerts.includes(a.id)),
    [dismissedAlerts]
  );

  const filteredNodes = useMemo(() => {
    const q = query.trim().toLowerCase();
    return PARK_AND_RIDE_NODES.filter(
      (n) =>
        !q ||
        n.name.toLowerCase().includes(q) ||
        n.corridorArea.toLowerCase().includes(q)
    );
  }, [query]);

  const counts = useMemo(() => {
    let tersedia = 0;
    let padat = 0;
    let penuh = 0;
    let stale = 0;
    for (const node of PARK_AND_RIDE_NODES) {
      const st = deriveParkAndRideStatus(node);
      if (st === "tersedia") tersedia += 1;
      else if (st === "padat") padat += 1;
      else if (st === "penuh") penuh += 1;
      else stale += 1;
    }
    return { tersedia, padat, penuh, stale };
  }, []);

  const bottomPills: StatusBarPill[] = [
    { label: "Tersedia", count: counts.tersedia, tone: "green" },
    { label: "Padat >=90%", count: counts.padat, tone: "amber" },
    { label: "Penuh", count: counts.penuh, tone: "red" },
    { label: "Alert Aktif", count: visibleAlerts.length, tone: "amber" },
    { label: "Gateway Pi 4", count: GATEWAY_TELEMETRY.length, tone: "neutral" },
  ];

  return (
    <AppShell
      pageTitle="Console Operasional Dishub"
      breadcrumb="Admin / Monitoring"
      freshnessText="Stream Telemetri PoC · 09:45 WIB"
      roleLabel="Admin Dishub · adm-dishub-kota"
      bottomPills={bottomPills}
      bottomSyncLabel="Heartbeat Pi 4 <=60d · Selisih Sensor/Manual <=2 petak (NF03)"
    >
      <div className="flex h-full w-full flex-col overflow-hidden lg:flex-row">
        {/* Panel Monitoring Kiri (ASCEND 3-col split) */}
        <section
          aria-label="Panel telemetri dan peringatan Dishub"
          className="flex h-[54%] w-full shrink-0 flex-col border-b border-border-muted bg-surface lg:h-full lg:w-[400px] lg:border-r lg:border-b-0 xl:w-[430px]"
        >
          <div className="shrink-0 space-y-3 border-b border-border-muted p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="font-display text-base font-bold text-text-primary">
                  Monitoring Telemetri & Alert
                </h1>
                <p className="text-xs text-text-secondary">
                  Pengawasan Pi 4 Ethernet, kalibrasi OMRON vs Manual, dan gangguan
                </p>
              </div>
              <div className="flex items-center gap-1.5">
                <Link
                  href="/admin/rekap"
                  aria-label="Buka Rekap Harian"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-muted bg-surface-raised px-2.5 text-xs font-semibold text-brand-primary hover:bg-brand-light"
                >
                  <BarChart2 className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Rekap</span>
                </Link>
                <Link
                  href="/admin/audit"
                  aria-label="Buka Log Audit"
                  className="inline-flex h-8 items-center gap-1 rounded-lg border border-border-muted bg-surface px-2.5 text-xs font-semibold text-text-primary hover:bg-surface-raised"
                >
                  <ScrollText className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Audit</span>
                </Link>
              </div>
            </div>

            <search>
              <label htmlFor="admin-search" className="visually-hidden">
                Cari simpul atau node gateway
              </label>
              <div className="relative">
                <Search
                  className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-secondary"
                  aria-hidden="true"
                />
                <input
                  id="admin-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Filter lokasi atau node Pi 4..."
                  className="h-9 w-full rounded-lg border border-border-muted bg-surface-inset pr-3 pl-9 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                />
              </div>
            </search>

            <div className="flex gap-1.5" role="tablist" aria-label="Kategori panel monitoring">
              {(
                [
                  { id: "semua", label: "Ringkasan" },
                  { id: "alert", label: `Alert (${visibleAlerts.length})` },
                  { id: "gateway", label: `Gateway (${GATEWAY_TELEMETRY.length})` },
                ] as const
              ).map((item) => (
                <button
                  key={item.id}
                  type="button"
                  role="tab"
                  aria-selected={tab === item.id}
                  onClick={() => setTab(item.id)}
                  className={cn(
                    "flex-1 rounded-lg border px-2.5 py-1.5 text-xs font-semibold transition-colors",
                    tab === item.id
                      ? "border-brand-primary bg-brand-primary text-white"
                      : "border-border-muted bg-surface text-text-secondary hover:bg-surface-raised"
                  )}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <div className="scroll-panel flex-1 divide-y divide-border-muted">
            {/* Active Alerts Block */}
            {(tab === "semua" || tab === "alert") && (
              <div className="p-4 space-y-2.5 bg-bg-base/50">
                <div className="flex items-center justify-between">
                  <h2 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-text-primary">
                    <AlertTriangle className="h-4 w-4 text-status-amber" aria-hidden="true" />
                    Mesin Peringatan Aktif (F06)
                  </h2>
                  {dismissedAlerts.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setDismissedAlerts([])}
                      className="text-[11px] font-semibold text-brand-primary hover:underline"
                    >
                      Pulihkan ({dismissedAlerts.length})
                    </button>
                  )}
                </div>

                {visibleAlerts.length === 0 ? (
                  <p className="rounded-lg border border-border-muted bg-surface p-3 text-xs text-text-secondary">
                    Seluruh peringatan aktif telah ditandai selesai pada pratinjau UI ini.
                  </p>
                ) : (
                  visibleAlerts.map((alert) => (
                    <article
                      key={alert.id}
                      className={cn(
                        "rounded-xl border p-3 shadow-xs",
                        alert.severity === "critical"
                          ? "border-red-200 bg-alert-danger-bg"
                          : alert.severity === "warning"
                            ? "border-amber-200 bg-alert-warning-bg"
                            : "border-sky-200 bg-alert-info-bg"
                      )}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <p className="text-xs font-bold text-text-primary">
                          {alert.targetName}
                        </p>
                        <StatusBadge
                          variant={
                            alert.severity === "critical"
                              ? "penuh"
                              : alert.severity === "warning"
                                ? "padat"
                                : "simulasi"
                          }
                          labelOverride={
                            alert.severity === "critical"
                              ? "Kritis"
                              : alert.severity === "warning"
                                ? "Peringatan"
                                : "Info"
                          }
                        />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-text-primary">
                        {alert.title}
                      </p>
                      <p className="mt-0.5 text-[11px] text-text-secondary">
                        {alert.description}
                      </p>
                      <div className="mt-2 flex items-center justify-between border-t border-black/5 pt-2 text-[11px]">
                        <span className="font-mono text-text-secondary">
                          {alert.sourceActor} · {formatElapsedBadge(alert.reportedAt)}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            setDismissedAlerts((prev) => [...prev, alert.id])
                          }
                          className="font-semibold text-brand-primary hover:underline"
                        >
                          Selesaikan
                        </button>
                      </div>
                    </article>
                  ))
                )}
              </div>
            )}

            {/* Gateway Pi 4 & Kalibrasi Sensor vs Manual */}
            {(tab === "semua" || tab === "gateway") && (
              <div className="p-4 space-y-2.5">
                <h2 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-text-primary">
                  <Server className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                  Telemetri Edge Pi 4 & Kalibrasi (NF02, NF03)
                </h2>

                {GATEWAY_TELEMETRY.map((gw) => {
                  const isStale = gw.sqliteWalQueue > 0;
                  return (
                    <article
                      key={gw.id}
                      className="rounded-xl border border-border-muted bg-surface p-3.5 shadow-xs space-y-2"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <p className="font-mono text-xs font-bold text-brand-primary">
                            {gw.nodeName}
                          </p>
                          <p className="text-xs font-semibold text-text-primary">
                            {gw.locationName}
                          </p>
                        </div>
                        <StatusBadge
                          variant={isStale ? "stale" : "tersedia"}
                          labelOverride={isStale ? "Terputus >120d" : "Heartbeat <=60d"}
                        />
                      </div>

                      <p className="text-[11px] text-text-secondary">
                        <Cpu className="mr-1 inline h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
                        {gw.sensorModel}
                      </p>

                      <div className="grid grid-cols-3 gap-2 rounded-lg bg-bg-base p-2 text-center">
                        <div>
                          <span className="block text-[10px] text-text-secondary">Sensor</span>
                          <span className="font-mono text-sm font-bold tabular-nums text-text-primary">
                            {gw.sensorCount}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-text-secondary">Manual</span>
                          <span className="font-mono text-sm font-bold tabular-nums text-status-manual">
                            {gw.manualVerificationCount}
                          </span>
                        </div>
                        <div>
                          <span className="block text-[10px] text-text-secondary">Selisih</span>
                          <span className="font-mono text-sm font-bold tabular-nums text-status-green">
                            ±{gw.pairingDiff}
                          </span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between font-mono text-[11px] tabular-nums text-text-secondary">
                        <span>SQLite WAL Queue: {gw.sqliteWalQueue}</span>
                        <span>Sukses: {gw.packetSuccessRate}</span>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}

            {/* Status Simpul P&R */}
            {tab === "semua" && (
              <div className="p-4 space-y-2.5">
                <h2 className="flex items-center gap-1.5 font-display text-xs font-bold uppercase tracking-wider text-text-primary">
                  <Activity className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                  Status Simpul Park-and-Ride
                </h2>

                {filteredNodes.map((node) => {
                  const st = deriveParkAndRideStatus(node);
                  const selected = node.id === selectedNodeId;
                  return (
                    <button
                      key={node.id}
                      type="button"
                      onClick={() => setSelectedNodeId(node.id)}
                      className={cn(
                        "w-full rounded-xl border p-3 text-left transition-colors",
                        selected
                          ? "border-brand-primary bg-surface-raised"
                          : "border-border-muted bg-surface hover:bg-surface-raised/60"
                      )}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 truncate text-xs font-bold text-text-primary">
                          <ParkingSquare className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
                          <span className="truncate">{node.shortName}</span>
                        </span>
                        <StatusBadge variant={st} />
                      </div>
                      <CapacityGauge
                        occupied={node.occupied}
                        capacity={node.capacity}
                        isStale={st === "stale"}
                        className="mt-2"
                      />
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Peta Monitoring Dishub Kanan */}
        <section aria-label="Peta sebaran simpul dan alert Dishub" className="min-h-0 flex-1">
          <JogjaMap
            nodes={PARK_AND_RIDE_NODES}
            corridors={CORRIDOR_ACCESS_LIST}
            selectedNodeId={selectedNodeId}
            onSelectNode={setSelectedNodeId}
            showAlertPulse
            topBannerText="Command Center Dishub · Alert Pulse Aktif (Simulasi PoC)"
          />
        </section>
      </div>
    </AppShell>
  );
}
