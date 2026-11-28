"use client";

import { useMemo, useState } from "react";
import { toast } from "sonner";
import {
  ArrowRight,
  Copy,
  Lock,
  ScrollText,
  Search,
} from "lucide-react";
import { cn } from "@/lib/cn";
import { AUDIT_LOGS, type AuditLogEntry } from "@/lib/mock-data";
import { formatWibTimestamp } from "@/lib/time";
import { AppShell } from "./AppShell";
import { StatusBadge } from "./StatusBadge";

const PAGE_SIZE = 4;

export function AdminAuditWorkspace() {
  const [query, setQuery] = useState("");
  const [sourceFilter, setSourceFilter] = useState<"Semua" | AuditLogEntry["sourceType"]>("Semua");
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return AUDIT_LOGS.filter((log) => {
      const matchSrc = sourceFilter === "Semua" || log.sourceType === sourceFilter;
      const matchQ =
        !q ||
        log.actorUsername.toLowerCase().includes(q) ||
        log.entityName.toLowerCase().includes(q) ||
        log.reason.toLowerCase().includes(q) ||
        log.actionType.toLowerCase().includes(q) ||
        log.id.toLowerCase().includes(q);
      return matchSrc && matchQ;
    });
  }, [query, sourceFilter]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pagedLogs = useMemo(
    () => filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filtered, safePage]
  );

  const handleCopyId = async (id: string) => {
    try {
      await navigator.clipboard.writeText(id);
      toast.success(`ID uuidv7 disalin: ${id.slice(0, 8)}…`);
    } catch {
      toast.info(`ID event: ${id}`);
    }
  };

  return (
    <AppShell
      pageTitle="Log Audit Perubahan Immutable"
      breadcrumb="Admin / Log Audit"
      freshnessText="Append-Only Ledger · F07 & NF05"
      roleLabel="Admin Dishub · Read-Only"
      scrollableContent
    >
      <div className="mx-auto w-full max-w-7xl space-y-6 p-4 sm:p-6">
        {/* Header Card */}
        <div className="flex flex-col justify-between gap-4 rounded-xl border border-border-muted bg-surface p-5 shadow-xs lg:flex-row lg:items-center">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <ScrollText className="h-5 w-5 text-brand-primary" aria-hidden="true" />
              <h1 className="font-display text-xl font-bold text-text-primary">
                Jejak Audit Perubahan (Append-Only)
              </h1>
              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-surface-raised px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
                <Lock className="h-3 w-3" aria-hidden="true" />
                Read-Only · Tanpa Edit/Hapus
              </span>
              <StatusBadge variant="simulasi" />
            </div>
            <p className="text-xs text-text-secondary">
              Merekam setiap koreksi manual petugas & pembaruan sistem (akun, waktu WIB, asal, nilai sebelum → sesudah, alasan) sesuai INV-08.
            </p>
          </div>
        </div>

        {/* Search & Filter */}
        <search className="flex flex-col gap-3 rounded-xl border border-border-muted bg-surface p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative flex-1 sm:max-w-md">
            <label htmlFor="audit-search" className="visually-hidden">
              Cari log audit menurut akun, entitas, alasan, atau ID
            </label>
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-text-secondary"
              aria-hidden="true"
            />
            <input
              id="audit-search"
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Cari akun (ptg-jombor-01), lokasi, alasan, atau ID..."
              className="h-10 w-full rounded-lg border border-border-muted bg-surface-inset pr-3 pl-9 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter sumber perubahan">
            {(["Semua", "Manual", "Sensor", "Sistem"] as const).map((src) => (
              <button
                key={src}
                type="button"
                aria-pressed={sourceFilter === src}
                onClick={() => {
                  setSourceFilter(src);
                  setPage(1);
                }}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors",
                  sourceFilter === src
                    ? "border-brand-primary bg-brand-primary text-white"
                    : "border-border-muted bg-surface text-text-secondary hover:bg-surface-raised"
                )}
              >
                {src}
              </button>
            ))}
          </div>
        </search>

        {/* Read-only Audit Table */}
        <section className="rounded-xl border border-border-muted bg-surface shadow-xs overflow-hidden">
          <div
            tabIndex={0}
            role="region"
            aria-labelledby="audit-table-caption"
            className="table-wrapper"
          >
            <table className="w-full min-w-[920px] text-sm">
              <caption
                id="audit-table-caption"
                className="border-b border-border-muted bg-surface px-4 py-3 text-left font-display text-sm font-bold text-text-primary"
              >
                Log Perubahan Immutable ({filtered.length} rekaman ditemukan)
              </caption>
              <thead className="bg-surface-raised text-xs uppercase tracking-wider text-text-secondary">
                <tr className="border-b border-border-muted">
                  <th scope="col" className="border-b border-border-muted px-4 py-3 text-left font-semibold">
                    Waktu (WIB) & ID
                  </th>
                  <th scope="col" className="border-b border-border-muted px-4 py-3 text-left font-semibold">
                    Akun & Peran
                  </th>
                  <th scope="col" className="border-b border-border-muted px-4 py-3 text-left font-semibold">
                    Aksi & Entitas
                  </th>
                  <th scope="col" className="border-b border-border-muted px-4 py-3 text-left font-semibold">
                    Nilai Sebelum → Sesudah
                  </th>
                  <th scope="col" className="border-b border-border-muted px-4 py-3 text-left font-semibold">
                    Alasan Tercatat
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border-muted">
                {pagedLogs.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="px-4 py-8 text-center text-xs text-text-secondary">
                      Tidak ada catatan audit yang cocok dengan filter pencarian.
                    </td>
                  </tr>
                ) : (
                  pagedLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-raised/60 transition-colors">
                      <td className="px-4 py-3.5 align-top">
                        <p className="font-mono text-xs font-semibold whitespace-nowrap tabular-nums text-text-primary">
                          {formatWibTimestamp(log.timestamp)}
                        </p>
                        <button
                          type="button"
                          onClick={() => handleCopyId(log.id)}
                          aria-label={`Salin ID event lengkap ${log.id}`}
                          className="mt-1 inline-flex items-center gap-1 rounded bg-surface-inset px-1.5 py-0.5 font-mono text-[11px] text-text-secondary hover:bg-brand-light hover:text-brand-primary"
                        >
                          <span>{log.id.slice(0, 8)}…</span>
                          <Copy className="h-3 w-3" aria-hidden="true" />
                        </button>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <p className="font-mono text-xs font-semibold text-text-primary">
                          {log.actorUsername}
                        </p>
                        <div className="mt-1 flex items-center gap-1.5">
                          <span className="rounded bg-surface-inset px-1.5 py-0.5 text-[11px] font-medium uppercase text-text-secondary">
                            {log.actorRole}
                          </span>
                          <StatusBadge
                            variant={
                              log.sourceType === "Manual"
                                ? "manual"
                                : log.sourceType === "Sensor"
                                  ? "tersedia"
                                  : "simulasi"
                            }
                            labelOverride={log.sourceType}
                          />
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <span className="font-mono text-[11px] font-bold text-brand-primary">
                          {log.actionType}
                        </span>
                        <p className="mt-0.5 text-xs font-semibold text-text-primary">
                          {log.entityName}
                        </p>
                        <p className="text-[11px] text-text-secondary">{log.entityType}</p>
                      </td>

                      <td className="px-4 py-3.5 align-top">
                        <div className="flex flex-wrap items-center gap-1.5 font-mono text-xs">
                          <span className="rounded bg-red-50 px-2 py-0.5 text-status-red">
                            {log.beforeValue}
                          </span>
                          <ArrowRight className="h-3.5 w-3.5 shrink-0 text-text-secondary" aria-hidden="true" />
                          <span className="rounded bg-emerald-50 px-2 py-0.5 font-semibold text-status-green">
                            {log.afterValue}
                          </span>
                        </div>
                      </td>

                      <td className="px-4 py-3.5 align-top text-xs leading-relaxed text-text-secondary max-w-xs">
                        {log.reason}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination Footer */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border-muted bg-bg-base/60 px-4 py-3 text-xs">
            <span className="font-mono tabular-nums text-text-secondary">
              Halaman {safePage} dari {totalPages} · {filtered.length} total rekaman
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-lg border border-border-muted bg-surface px-3 py-1.5 font-semibold text-text-primary hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-45"
              >
                Sebelumnya
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="rounded-lg border border-border-muted bg-surface px-3 py-1.5 font-semibold text-text-primary hover:bg-surface-raised disabled:cursor-not-allowed disabled:opacity-45"
              >
                Berikutnya
              </button>
            </div>
          </div>
        </section>
      </div>
    </AppShell>
  );
}
