/**
 * Utilitas zona waktu eksplisit Asia/Jakarta (WIB) untuk konsistensi SSR/Client
 * dan kepatuhan tampilan monospace pada seluruh metrik operasional.
 */

export const WIB_TIME_ZONE = "Asia/Jakarta";

/** Referensi waktu deterministik untuk data simulasi PoC agar hidrasi SSR bebas mismatch */
export const POC_REFERENCE_ISO = "2026-11-28T09:45:00+07:00";

const dateTimePartsFormatter = new Intl.DateTimeFormat("en-CA", {
  timeZone: WIB_TIME_ZONE,
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hour12: false,
});

const dateTimeShortFormatter = new Intl.DateTimeFormat("id-ID", {
  timeZone: WIB_TIME_ZONE,
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
});

function toEpochMs(iso: string): number {
  // Gunakan Temporal.Instant bila runtime Node 26+ atau browser modern menyediakannya
  const maybeTemporal = (
    globalThis as {
      Temporal?: { Instant?: { from: (val: string) => { epochMilliseconds: number } } };
    }
  ).Temporal;
  if (maybeTemporal?.Instant) {
    return maybeTemporal.Instant.from(iso).epochMilliseconds;
  }
  return Date.parse(iso);
}

/** Format `YYYY-MM-DD HH:mm:ss WIB` sesuai kontrak tabel audit & telemetri DESIGN.md */
export function formatWibTimestamp(iso: string): string {
  const parts = dateTimePartsFormatter.formatToParts(new Date(toEpochMs(iso)));
  const get = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((p) => p.type === type)?.value ?? "00";
  const hour = get("hour") === "24" ? "00" : get("hour");
  return `${get("year")}-${get("month")}-${get("day")} ${hour}:${get("minute")}:${get("second")} WIB`;
}

/** Format ringkas `28 Nov 2026, 09.45 WIB` */
export function formatWibShort(iso: string): string {
  return `${dateTimeShortFormatter.format(new Date(toEpochMs(iso)))} WIB`;
}

/** Hitung selisih detik terhadap waktu acuan */
export function diffSeconds(fromIso: string, referenceIso: string = POC_REFERENCE_ISO): number {
  return Math.max(0, Math.round((toEpochMs(referenceIso) - toEpochMs(fromIso)) / 1000));
}

/** Format durasi ringkas bahasa Indonesia (mis. `42 dtk lalu`, `6 mnt lalu`, `Stale 3j`) */
export function formatElapsedBadge(
  fromIso: string,
  referenceIso: string = POC_REFERENCE_ISO
): string {
  const sec = diffSeconds(fromIso, referenceIso);
  if (sec < 60) return `${sec} dtk lalu`;
  const min = Math.floor(sec / 60);
  if (min < 60) return `${min} mnt lalu`;
  const hr = Math.floor(min / 60);
  return `${hr} jam lalu`;
}

/** Batas TTL data segar sesuai INV-02 FLOW.md */
export const STALE_THRESHOLD_SECONDS = 120;
export const ALERT_OCCUPANCY_RATIO = 0.9;
