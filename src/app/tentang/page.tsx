import {
  CheckCircle2,
  Cpu,
  Database,
  EyeOff,
  FileSpreadsheet,
  Lock,
  Network,
  ShieldCheck,
  Users,
} from "lucide-react";
import { cacheLife } from "next/cache";
import { AppShell } from "@/components/AppShell";
import { StatusBadge } from "@/components/StatusBadge";
import { YOGYAKARTA_BASELINE_PROFILE } from "@/lib/mock-data";

export const metadata = {
  title: "Profil Kota Yogyakarta & Transparansi PoC",
};

export default async function TentangPage() {
  "use cache";
  cacheLife("hours");

  return (
    <AppShell
      pageTitle="Profil Kota & Transparansi PoC"
      breadcrumb="Profil & Privasi"
      freshnessText="Statis SSOT · Modul 1–3"
      roleLabel="Publik · Zero PII"
      scrollableContent
    >
      <div className="mx-auto w-full max-w-5xl space-y-6 p-4 sm:p-8">
        {/* Hero Civic Card */}
        <section className="rounded-2xl border border-border bg-surface p-6 shadow-xs sm:p-8">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge variant="simulasi" />
            <span className="rounded-full border border-emerald-200 bg-surface-raised px-2.5 py-0.5 text-xs font-semibold text-brand-primary">
              Smart Living (Utama) · Smart Governance / Economy / Environment
            </span>
          </div>

          <h1 className="mt-4 font-display text-2xl font-extrabold tracking-tight text-text-primary sm:text-4xl">
            <span>Jogja Transit: </span>
            <span className="text-brand-primary">Mobilitas Civic Kartamantul</span>
          </h1>
          <p className="mt-3 max-w-3xl text-sm leading-relaxed text-text-secondary sm:text-base">
            Platform integrasi informasi ketersediaan petak <strong className="text-text-primary">Park-and-Ride</strong>,
            perencanaan perjalanan <strong className="text-text-primary">first-mile / last-mile</strong>, pemantauan agregat{" "}
            <strong className="text-text-primary">2 ruas akses penyangga</strong>, serta konsol operasional Dinas Perhubungan Kota Yogyakarta.
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-border-muted pt-5 sm:grid-cols-3">
            <div className="rounded-xl border border-border-muted bg-bg-base p-3.5">
              <p className="text-xs font-medium text-text-secondary">Isu Prioritas (Rank 1)</p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums text-brand-primary">
                APKL {YOGYAKARTA_BASELINE_PROFILE.issueScores.apkl} · USG{" "}
                {YOGYAKARTA_BASELINE_PROFILE.issueScores.usg}
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">
                {YOGYAKARTA_BASELINE_PROFILE.priorityIssue}
              </p>
            </div>
            <div className="rounded-xl border border-border-muted bg-bg-base p-3.5">
              <p className="text-xs font-medium text-text-secondary">Jam Sibuk & Arus Komuter</p>
              <p className="mt-1 font-mono text-sm font-bold tabular-nums text-text-primary">
                {YOGYAKARTA_BASELINE_PROFILE.peakHours}
              </p>
              <p className="mt-1 text-xs text-text-secondary">
                {YOGYAKARTA_BASELINE_PROFILE.commuterShare} ({YOGYAKARTA_BASELINE_PROFILE.modalShare})
              </p>
            </div>
            <div className="rounded-xl border border-border-muted bg-bg-base p-3.5">
              <p className="text-xs font-medium text-text-secondary">Paket Terpilih (AHP & WDM)</p>
              <p className="mt-1 font-mono text-lg font-bold tabular-nums text-brand-primary">
                WDM {YOGYAKARTA_BASELINE_PROFILE.wdmSelection.score}
              </p>
              <p className="mt-0.5 text-xs text-text-secondary">
                {YOGYAKARTA_BASELINE_PROFILE.wdmSelection.chosen} ({YOGYAKARTA_BASELINE_PROFILE.wdmSelection.consistencyRatio})
              </p>
            </div>
          </div>
        </section>

        {/* Baseline Profil Kota Yogyakarta */}
        <section className="space-y-3" aria-labelledby="profil-kota-heading">
          <div className="flex items-center justify-between">
            <h2 id="profil-kota-heading" className="font-display text-lg font-bold text-text-primary">
              Baseline Profil Kota Yogyakarta (SSOT Modul 1.1–1.4)
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-text-secondary">
              <FileSpreadsheet className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
              Sumber: Kelompok31_YOGYAKARTA
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {YOGYAKARTA_BASELINE_PROFILE.metrics.map((m) => (
              <div
                key={m.label}
                className="rounded-xl border border-border-muted bg-surface p-4 shadow-xs"
              >
                <p className="text-xs font-medium text-text-secondary">{m.label}</p>
                <p className="mt-1.5 font-mono text-lg font-bold tabular-nums text-brand-primary">
                  {m.value}
                </p>
                <p className="mt-1 text-[11px] text-text-secondary">{m.note}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Disclaimer Eksplisit PoC & Zero PII */}
        <section
          aria-labelledby="poc-disclaimer-heading"
          className="rounded-2xl border border-sky-200 bg-alert-info-bg/70 p-6 space-y-4"
        >
          <div className="flex items-center gap-2 text-alert-info">
            <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
            <h2 id="poc-disclaimer-heading" className="font-display text-base font-bold">
              Batasan Eksplisit Proof-of-Concept & Jaminan Privasi (Zero PII — UU PDP)
            </h2>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-sky-200 bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-text-primary">
                <EyeOff className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                Zero PII Ketat (INV-03)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                Sistem hanya menghitung dan mengekspor data agregat anonim. Tidak pernah merekam wajah, nomor plat kendaraan, identitas pribadi komuter, ataupun riwayat koordinat GPS individu.
              </p>
            </div>

            <div className="rounded-xl border border-sky-200 bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-text-primary">
                <Lock className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                Non-ATCS & Non-Real-Time Bus (INV-04)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                Tidak terhubung ke kendali lampu lalu lintas (ATCS) tanpa izin dan tidak menampilkan klaim posisi bus real-time fiktif. Jadwal angkutan berasal dari dataset GTFS statis bertanggal versi.
              </p>
            </div>

            <div className="rounded-xl border border-sky-200 bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-text-primary">
                <Cpu className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                Arsitektur Edge Alternatif A (Ethernet)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                2 set sensor through-beam OMRON E3Z-T61 (12–24V NPN + optoisolasi 3,3V) terhubung ke Raspberry Pi 4 (SQLite WAL buffer 30 menit) lewat kabel Ethernet UTP Cat6.
              </p>
            </div>

            <div className="rounded-xl border border-sky-200 bg-surface p-4">
              <p className="flex items-center gap-2 text-xs font-bold text-text-primary">
                <Database className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                Kejujuran Status & TTL Kesegaran (INV-02, INV-05)
              </p>
              <p className="mt-1 text-xs leading-relaxed text-text-secondary">
                Data berusia &gt;120 detik otomatis ditandai Kedaluwarsa / Stale. Seluruh data peragaan PoC dilabeli &ldquo;Simulasi PoC&rdquo;, penyesuaian petugas dilabeli &ldquo;Manual&rdquo;, dan feed yang belum terpasang tampil &ldquo;Data tidak tersedia&rdquo;.
              </p>
            </div>
          </div>
        </section>

        {/* Profil Tim Kelompok 31 */}
        <section className="rounded-2xl border border-border-muted bg-surface p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="flex items-center gap-2 font-display text-base font-bold text-text-primary">
              <Users className="h-5 w-5 text-brand-primary" aria-hidden="true" />
              Tim Penyusun Kelompok 31 — Kota Yogyakarta
            </h2>
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-brand-primary">
              <Network className="h-4 w-4" aria-hidden="true" />
              Aglomerasi Kartamantul
            </span>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {YOGYAKARTA_BASELINE_PROFILE.teamMembers.map((member) => (
              <div
                key={member.nrp}
                className="flex items-center gap-3 rounded-xl border border-border-muted bg-bg-base p-3.5"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-primary font-display text-sm font-bold text-white">
                  {member.name
                    .split(" ")
                    .slice(0, 2)
                    .map((n) => n[0])
                    .join("")}
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold leading-snug text-text-primary">
                    {member.name}
                  </p>
                  <p className="font-mono text-xs tabular-nums text-text-secondary">
                    {member.nrp} · {member.role}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <p className="flex flex-wrap items-center gap-2 text-xs text-text-secondary">
            <CheckCircle2 className="h-4 w-4 text-status-green" aria-hidden="true" />
            <span>
              Rujukan standar teknis dan tata kelola data:{" "}
              <code className="font-mono">context/FLOW.md</code> &amp;{" "}
              <code className="font-mono">context/DESIGN.md</code>.
            </span>
          </p>
        </section>
      </div>
    </AppShell>
  );
}
