"use client";

import { useMemo, useState, type FormEvent } from "react";
import Link from "next/link";
import {
  AlertCircle,
  Bus,
  Car,
  Clock,
  Footprints,
  Navigation,
  ParkingSquare,
  Route,
  ShieldCheck,
  TrainFront,
} from "lucide-react";
import { cn } from "@/lib/cn";
import {
  MULTIMODAL_PRESET_ROUTES,
  PARK_AND_RIDE_NODES,
  type MultimodalLeg,
} from "@/lib/mock-data";
import { AppShell } from "./AppShell";
import { StatusBadge } from "./StatusBadge";
import { JogjaMap } from "./JogjaMap";

const LEG_ICONS: Record<MultimodalLeg["mode"], typeof Bus> = {
  car: Car,
  walk: Footprints,
  bus: Bus,
  rail: TrainFront,
};

export function RoutePlannerWorkspace() {
  const [selectedPresetId, setSelectedPresetId] = useState<string>(
    MULTIMODAL_PRESET_ROUTES[0].id
  );
  const [originInput, setOriginInput] = useState(
    MULTIMODAL_PRESET_ROUTES[0].originLabel
  );
  const [destinationInput, setDestinationInput] = useState(
    MULTIMODAL_PRESET_ROUTES[0].destinationLabel
  );
  const [departureTime, setDepartureTime] = useState("06:45");
  const [customUnavailable, setCustomUnavailable] = useState(false);

  const activeRoute = useMemo(() => {
    if (customUnavailable) {
      return {
        ...MULTIMODAL_PRESET_ROUTES[3],
        originLabel: originInput || "Lokasi tidak terdaftar",
        destinationLabel: destinationInput || "Tujuan tidak terdaftar",
      };
    }
    return (
      MULTIMODAL_PRESET_ROUTES.find((r) => r.id === selectedPresetId) ??
      MULTIMODAL_PRESET_ROUTES[0]
    );
  }, [selectedPresetId, customUnavailable, originInput, destinationInput]);

  const handlePresetSelect = (presetId: string) => {
    const found = MULTIMODAL_PRESET_ROUTES.find((r) => r.id === presetId);
    if (!found) return;
    setCustomUnavailable(false);
    setSelectedPresetId(found.id);
    setOriginInput(found.originLabel);
    setDestinationInput(found.destinationLabel);
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const matched = MULTIMODAL_PRESET_ROUTES.find(
      (r) =>
        r.originLabel.toLowerCase() === originInput.trim().toLowerCase() &&
        r.destinationLabel.toLowerCase() === destinationInput.trim().toLowerCase()
    );
    if (matched) {
      setCustomUnavailable(false);
      setSelectedPresetId(matched.id);
    } else {
      setCustomUnavailable(true);
    }
  };

  return (
    <AppShell
      pageTitle="Perencana Rute Multimoda"
      breadcrumb="Perencanaan Rute"
      freshnessText="Mesin Rute Statis · v0.9-poc"
      roleLabel="Publik · Zero PII"
    >
      <div className="flex h-full w-full flex-col overflow-hidden lg:flex-row">
        {/* Panel Kiri: Form Asal-Tujuan + Itinerary Vertikal */}
        <section
          aria-label="Form perencana rute dan hasil rencana perjalanan"
          className="flex h-[54%] w-full shrink-0 flex-col border-b border-border-muted bg-surface lg:h-full lg:w-[400px] lg:border-r lg:border-b-0 xl:w-[430px]"
        >
          <div className="shrink-0 space-y-3 border-b border-border-muted p-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <h1 className="font-display text-base font-bold text-text-primary">
                  Rencana Perjalanan Multimoda
                </h1>
                <p className="text-xs text-text-secondary">
                  Park-and-Ride + Angkutan Umum + Last-Mile (OpenTripPlanner 2.x PoC)
                </p>
              </div>
              <StatusBadge variant="simulasi" />
            </div>

            {/* Preset Uji F04 */}
            <div>
              <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-wide text-text-secondary">
                Pasangan Uji Kartamantul (F04)
              </p>
              <div className="flex flex-wrap gap-1.5">
                {MULTIMODAL_PRESET_ROUTES.map((preset) => {
                  const active = !customUnavailable && selectedPresetId === preset.id;
                  const shortTitle =
                    preset.id === "route-jombor-malioboro"
                      ? "Jombor → Malioboro"
                      : preset.id === "route-jombor-ugm"
                        ? "Jombor → UGM"
                        : preset.id === "route-giwangan-tugu"
                          ? "Giwangan → Tugu"
                          : "Piyungan → Malioboro (N/A)";
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePresetSelect(preset.id)}
                      aria-pressed={active}
                      className={cn(
                        "rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                        active
                          ? "border-brand-primary bg-brand-primary text-white"
                          : preset.status === "unavailable"
                            ? "border-gray-300 bg-status-stale-bg text-text-secondary hover:bg-gray-200"
                            : "border-border-muted bg-surface-raised text-brand-primary hover:bg-brand-light"
                      )}
                    >
                      {shortTitle}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Form Pencarian */}
            <form onSubmit={handleSubmit} className="space-y-2.5">
              <div>
                <label
                  htmlFor="rute-origin"
                  className="mb-1 block text-xs font-medium text-text-primary"
                >
                  Titik Asal (Aglomerasi)
                </label>
                <input
                  id="rute-origin"
                  name="origin"
                  list="origin-suggestions"
                  required
                  value={originInput}
                  onChange={(e) => setOriginInput(e.target.value)}
                  placeholder="Pilih titik asal..."
                  className="field-input h-10 w-full rounded-lg border border-border-muted bg-surface-inset px-3 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                />
                <datalist id="origin-suggestions">
                  {MULTIMODAL_PRESET_ROUTES.map((r) => (
                    <option key={r.id} value={r.originLabel} />
                  ))}
                </datalist>
              </div>

              <div>
                <label
                  htmlFor="rute-dest"
                  className="mb-1 block text-xs font-medium text-text-primary"
                >
                  Tujuan Pusat Kota
                </label>
                <input
                  id="rute-dest"
                  name="destination"
                  list="dest-suggestions"
                  required
                  value={destinationInput}
                  onChange={(e) => setDestinationInput(e.target.value)}
                  placeholder="Pilih tujuan..."
                  className="field-input h-10 w-full rounded-lg border border-border-muted bg-surface-inset px-3 text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                />
                <datalist id="dest-suggestions">
                  {MULTIMODAL_PRESET_ROUTES.map((r) => (
                    <option key={r.id} value={r.destinationLabel} />
                  ))}
                </datalist>
              </div>

              <div className="flex items-end gap-2">
                <div className="w-32 shrink-0">
                  <label
                    htmlFor="rute-time"
                    className="mb-1 block text-xs font-medium text-text-primary"
                  >
                    Jam Berangkat
                  </label>
                  <input
                    id="rute-time"
                    type="time"
                    value={departureTime}
                    onChange={(e) => setDepartureTime(e.target.value)}
                    className="h-10 w-full rounded-lg border border-border-muted bg-surface-inset px-2.5 font-mono text-sm text-text-primary focus:border-brand-primary focus:bg-surface"
                  />
                </div>

                <button
                  type="submit"
                  className="flex h-10 flex-1 items-center justify-center gap-2 rounded-xl bg-brand-primary px-3 text-sm font-semibold text-white transition-colors hover:bg-brand-primary-hover"
                >
                  <Navigation className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>Cari Rute</span>
                </button>
              </div>
            </form>

            <p className="flex items-center gap-1.5 text-[11px] text-text-secondary">
              <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-brand-primary" aria-hidden="true" />
              <span>Zero PII: kueri rute tidak menyimpan riwayat lokasi pribadi komuter.</span>
            </p>
          </div>

          {/* Hasil Itinerary */}
          <div className="scroll-panel flex-1 p-4 space-y-4">
            {activeRoute.status === "unavailable" ? (
              <div className="rounded-xl border border-gray-300 bg-status-stale-bg p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display text-sm font-bold text-text-primary">
                    Koneksi Tidak Tersedia
                  </span>
                  <StatusBadge variant="unavailable" />
                </div>
                <p className="text-xs leading-relaxed text-text-secondary">
                  {activeRoute.unavailableReason}
                </p>
                <p className="text-[11px] font-medium text-text-primary">
                  Sesuai kontrak kejujuran data (INV-05), sistem tidak membuat jadwal atau rute rekaan.
                </p>
              </div>
            ) : (
              <>
                {/* Ringkasan Rute */}
                <div className="rounded-xl border border-border bg-surface-raised p-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="inline-flex items-center gap-1 rounded bg-emerald-100 px-2 py-0.5 text-[11px] font-semibold text-brand-primary">
                        <Clock className="h-3 w-3" aria-hidden="true" />
                        Waktu Tempuh: Estimasi
                      </span>
                      <p className="mt-1.5 font-mono text-2xl font-bold tabular-nums text-text-primary">
                        {activeRoute.totalMinutes}{" "}
                        <span className="font-sans text-sm font-normal text-text-secondary">
                          menit · Berangkat {departureTime} WIB
                        </span>
                      </p>
                    </div>
                    <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-xs font-semibold tabular-nums text-brand-primary">
                      {activeRoute.transferCount} Transfer
                    </span>
                  </div>

                  {activeRoute.parkAndRideName && (
                    <div className="mt-3 flex items-center justify-between gap-2 rounded-lg border border-border-muted bg-surface px-3 py-2 text-xs">
                      <span className="flex items-center gap-1.5 font-medium text-text-primary">
                        <ParkingSquare className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                        {activeRoute.parkAndRideName}
                      </span>
                      <span className="font-mono font-semibold tabular-nums text-status-green">
                        {activeRoute.parkAndRideAvailableSlots} petak
                      </span>
                    </div>
                  )}

                  {activeRoute.estimatedSavingsLabel.includes("Peringatan") && (
                    <div className="mt-2 flex items-center gap-1.5 rounded-lg bg-status-amber-bg px-3 py-1.5 text-xs font-medium text-status-amber">
                      <AlertCircle className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                      <span>{activeRoute.estimatedSavingsLabel}</span>
                    </div>
                  )}
                </div>

                {/* Vertical Multimodal Timeline (GoRute / JakLingko pattern) */}
                <div>
                  <h2 className="mb-3 flex items-center gap-2 font-display text-xs font-bold uppercase tracking-wider text-text-secondary">
                    <Route className="h-4 w-4 text-brand-primary" aria-hidden="true" />
                    Tahapan Perjalanan ({activeRoute.gtfsVersion})
                  </h2>

                  <ol className="relative ml-3 space-y-4 border-l-2 border-border-strong pl-5">
                    {activeRoute.legs.map((leg, idx) => {
                      const LegIcon = LEG_ICONS[leg.mode];
                      return (
                        <li key={`${leg.from}-${idx}`} className="relative">
                          <span
                            className="absolute -left-[29px] top-0.5 flex h-6 w-6 items-center justify-center rounded-full border-2 border-white bg-brand-primary text-white shadow-xs"
                            aria-hidden="true"
                          >
                            <LegIcon className="h-3.5 w-3.5" />
                          </span>

                          <div className="rounded-xl border border-border-muted bg-surface p-3 shadow-xs">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className="font-display text-xs font-bold text-text-primary">
                                  {leg.modeLabel}
                                </span>
                                {leg.lineBadge && (
                                  <span className="rounded bg-brand-light px-2 py-0.5 font-mono text-[11px] font-semibold text-brand-primary">
                                    {leg.lineBadge}
                                  </span>
                                )}
                              </div>
                              <span className="font-mono text-xs font-semibold tabular-nums text-brand-primary">
                                Estimasi {leg.durationMinutes} mnt · {leg.distanceLabel}
                              </span>
                            </div>

                            <p className="mt-1.5 text-xs text-text-primary">
                              {leg.instruction}
                            </p>
                            <p className="mt-1 font-mono text-[11px] text-text-secondary">
                              {leg.from} → {leg.to}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ol>
                </div>

                <div className="pt-1">
                  <Link
                    href="/jadwal"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-brand-primary hover:underline"
                  >
                    Cek detail jadwal statis halte di halaman Jadwal →
                  </Link>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Map Kanan dengan Route Polyline */}
        <section
          aria-label="Visualisasi rute di peta Yogyakarta"
          className="min-h-0 flex-1"
        >
          <JogjaMap
            nodes={PARK_AND_RIDE_NODES}
            selectedNodeId={activeRoute.parkAndRideId ?? null}
            routePolyline={activeRoute.polyline}
            routeLabel={
              activeRoute.status === "available"
                ? `${activeRoute.originLabel} → ${activeRoute.destinationLabel} (Estimasi ${activeRoute.totalMinutes} mnt)`
                : "Data rute tidak tersedia"
            }
            topBannerText="Perencana Multimoda · Waktu Estimasi Non-Real-Time"
          />
        </section>
      </div>
    </AppShell>
  );
}
