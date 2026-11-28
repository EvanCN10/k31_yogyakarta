import { ALERT_OCCUPANCY_RATIO, STALE_THRESHOLD_SECONDS, diffSeconds, POC_REFERENCE_ISO } from "./time";

export type BadgeVariant =
  | "tersedia"
  | "padat"
  | "penuh"
  | "stale"
  | "manual"
  | "simulasi"
  | "unavailable";

export type SourceType = "sensor" | "manual" | "simulation";

export interface ParkAndRideNode {
  id: string;
  slug: string;
  name: string;
  shortName: string;
  corridorArea: string;
  address: string;
  lat: number;
  lng: number;
  capacity: number;
  occupied: number;
  operatingHours: string;
  isPilotPrimary: boolean;
  isSimulated: boolean;
  sourceType: SourceType;
  hardwareSpec: string;
  lastSensorAt: string;
  connectedStops: string[];
  tariffNote: string;
}

export interface CorridorAccess {
  id: string;
  code: "RUAS_1" | "RUAS_2";
  name: string;
  segment: string;
  period: string;
  metricLabel: string;
  metricValue: number | null;
  metricUnit: string;
  level: "lancar" | "padat" | "macet" | "unavailable";
  sourceActor: string;
  sourceType: SourceType | "unavailable";
  updatedAt: string | null;
  isSimulated: boolean;
  coordinates: [number, number][];
}

export interface ServiceAlert {
  id: string;
  severity: "warning" | "critical" | "info";
  triggerType: "occupancy_90" | "stale_120" | "incident";
  targetName: string;
  title: string;
  description: string;
  sourceActor: string;
  reportedAt: string;
  isSimulated: boolean;
}

export interface TransitRouteSchedule {
  id: string;
  mode: "Trans Jogja" | "KRL Commuter";
  corridorCode: string;
  corridorName: string;
  originStop: string;
  destinationStop: string;
  parkAndRideConnection: string;
  firstDeparture: string;
  lastDeparture: string;
  headwayMinutes: number;
  fareRp: string;
  operatingStatus: "Beroperasi (Statis)" | "Data tidak tersedia";
  stops: {
    name: string;
    estimatedMinutesFromStart: number;
    transferNote?: string;
  }[];
  gtfsSource: string;
  gtfsVersionDate: string;
  isStaleFeed: boolean;
  isSimulated: boolean;
}

export interface MultimodalLeg {
  mode: "car" | "walk" | "bus" | "rail";
  modeLabel: string;
  instruction: string;
  from: string;
  to: string;
  durationMinutes: number;
  distanceLabel: string;
  lineBadge?: string;
}

export interface MultimodalRouteOption {
  id: string;
  originLabel: string;
  destinationLabel: string;
  parkAndRideId?: string;
  parkAndRideName?: string;
  parkAndRideAvailableSlots?: number;
  status: "available" | "unavailable";
  unavailableReason?: string;
  totalMinutes: number;
  estimatedSavingsLabel: string;
  transferCount: number;
  legs: MultimodalLeg[];
  polyline: [number, number][];
  gtfsVersion: string;
  isSimulated: boolean;
}

export interface FieldSubmissionItem {
  id: string;
  kind: "Koreksi Slot" | "Pengamatan Ruas" | "Gangguan Layanan";
  targetName: string;
  summary: string;
  sourceType: "manual";
  submittedAt: string;
  syncStatus: "tersinkron" | "menunggu";
  actor: string;
}

export interface GatewayTelemetryNode {
  id: string;
  nodeName: string;
  locationName: string;
  uplinkMode: string;
  deviceModel: string;
  sensorModel: string;
  lastHeartbeatAt: string;
  heartbeatIntervalSec: number;
  sqliteWalQueue: number;
  sensorCount: number;
  manualVerificationCount: number;
  pairingDiff: number;
  packetSuccessRate: string;
  isSimulated: boolean;
}

export interface DailyOccupancyReportRow {
  date: string;
  locationName: string;
  avgOccupancyPct: number | null;
  peakHourWib: string;
  peakOccupancyCount: number | null;
  capacity: number;
  sensorEvents: number;
  manualReconciliations: number;
  hasDataGap: boolean;
  gapNote?: string;
  isSimulated: boolean;
}

export interface AuditLogEntry {
  id: string;
  timestamp: string;
  actorUsername: string;
  actorRole: "petugas" | "operator" | "dishub" | "admin";
  actionType: "KOREKSI_PETAK" | "UPDATE_RUAS" | "TERBIT_INSIDEN" | "TUTUP_INSIDEN" | "IMPOR_GTFS";
  sourceType: "Manual" | "Sensor" | "Sistem";
  entityType: string;
  entityName: string;
  beforeValue: string;
  afterValue: string;
  reason: string;
  isSimulated: boolean;
}

export function deriveParkAndRideStatus(node: ParkAndRideNode, referenceIso = POC_REFERENCE_ISO): BadgeVariant {
  const ageSeconds = diffSeconds(node.lastSensorAt, referenceIso);
  if (ageSeconds > STALE_THRESHOLD_SECONDS) return "stale";
  const available = Math.max(0, node.capacity - node.occupied);
  if (available === 0) return "penuh";
  if (node.occupied / node.capacity >= ALERT_OCCUPANCY_RATIO) return "padat";
  return "tersedia";
}

export const PARK_AND_RIDE_NODES: ParkAndRideNode[] = [
  {
    id: "pr-utara-pilot",
    slug: "simpul-utara-jombor",
    name: "P&R Simpul Utara — Jombor (Pilot #1)",
    shortName: "Simpul Utara (Pilot #1)",
    corridorArea: "Perbatasan Sleman – Kota Yogyakarta",
    address: "Jl. Magelang Km 5,2, Sinduadi / Perbatasan Utara",
    lat: -7.7478,
    lng: 110.3618,
    capacity: 120,
    occupied: 86,
    operatingHours: "05.30 – 21.30 WIB",
    isPilotPrimary: true,
    isSimulated: true,
    sourceType: "sensor",
    hardwareSpec: "2x OMRON E3Z-T61 + Raspberry Pi 4 (Ethernet)",
    lastSensorAt: "2026-11-28T09:44:18+07:00", // 42 dtk lalu -> Terkini & Tersedia
    connectedStops: ["Halte Jombor (TJ-2A / TJ-5B)", "Halte Monjali"],
    tariffNote: "Skema tarif terintegrasi P&R dalam penyusunan Dishub",
  },
  {
    id: "pr-selatan-giwangan",
    slug: "simpul-selatan-giwangan",
    name: "P&R Simpul Selatan — Giwangan (Skenario >=90%)",
    shortName: "Simpul Selatan (Giwangan)",
    corridorArea: "Perbatasan Bantul – Kota Yogyakarta",
    address: "Jl. Imogiri Timur / Kawasan Terminal Giwangan",
    lat: -7.8336,
    lng: 110.3919,
    capacity: 100,
    occupied: 93,
    operatingHours: "05.30 – 22.00 WIB",
    isPilotPrimary: false,
    isSimulated: true,
    sourceType: "manual",
    hardwareSpec: "Simulasi Uji Alert Okupansi >=90% (Input Manual)",
    lastSensorAt: "2026-11-28T09:43:50+07:00", // 70 dtk lalu -> Padat (>=90%)
    connectedStops: ["Halte Terminal Giwangan (TJ-3A / TJ-3B / TJ-4A)"],
    tariffNote: "Simulasi PoC — pengamatan okupansi padat",
  },
  {
    id: "pr-barat-gamping",
    slug: "simpul-barat-gamping",
    name: "P&R Simpul Barat — Gamping (Skenario Penuh)",
    shortName: "Simpul Barat (Gamping)",
    corridorArea: "Koridor Jl. Wates / Barat",
    address: "Jl. Wates Km 4, Ambarketawang, Gamping",
    lat: -7.7998,
    lng: 110.3282,
    capacity: 80,
    occupied: 80,
    operatingHours: "06.00 – 21.00 WIB",
    isPilotPrimary: false,
    isSimulated: true,
    sourceType: "sensor",
    hardwareSpec: "Simulasi Uji Kapasitas Penuh (0 slot)",
    lastSensorAt: "2026-11-28T09:44:05+07:00", // 55 dtk lalu -> Penuh (0 slot)
    connectedStops: ["Halte Gamping (TJ-10)", "Halte Ngabean"],
    tariffNote: "Simulasi PoC — kondisi penuh jam sibuk",
  },
  {
    id: "pr-timur-maguwo",
    slug: "simpul-timur-maguwo",
    name: "P&R Simpul Timur — Maguwo (Skenario Stale >120d)",
    shortName: "Simpul Timur (Maguwo)",
    corridorArea: "Koridor Jl. Solo / Timur",
    address: "Jl. Raya Solo Km 8, Dekat Stasiun KRL Maguwo",
    lat: -7.7834,
    lng: 110.4295,
    capacity: 110,
    occupied: 64,
    operatingHours: "05.00 – 22.00 WIB",
    isPilotPrimary: false,
    isSimulated: true,
    sourceType: "simulation",
    hardwareSpec: "Simulasi Uji TTL Kedaluwarsa (>120 detik tanpa heartbeat)",
    lastSensorAt: "2026-11-28T09:38:10+07:00", // 410 dtk lalu -> Stale (>120d)
    connectedStops: ["Stasiun KRL Maguwo", "Halte Bandara Adisutjipto (TJ-1A)"],
    tariffNote: "Data kedaluwarsa — jangan jadikan rujukan terkini",
  },
];

export const CORRIDOR_ACCESS_LIST: CorridorAccess[] = [
  {
    id: "ruas-1",
    code: "RUAS_1",
    name: "Ruas 1: Koridor Jl. Magelang — Simpang Jombor",
    segment: "Perbatasan Sleman → Pusat Kota (Segmen Penyangga Pilot)",
    period: "06.45 – 07.45 WIB (Jam Sibuk Pagi)",
    metricLabel: "Arus Teramati",
    metricValue: 420,
    metricUnit: "kendaraan/jam",
    level: "padat",
    sourceActor: "Petugas Pos Jombor (Manual)",
    sourceType: "manual",
    updatedAt: "2026-11-28T09:42:00+07:00",
    isSimulated: true,
    coordinates: [
      [110.3612, -7.7435],
      [110.3621, -7.7525],
      [110.3635, -7.7642],
    ],
  },
  {
    id: "ruas-2",
    code: "RUAS_2",
    name: "Ruas 2: Koridor Jl. Bantul — Simpang Dongkelan",
    segment: "Perbatasan Bantul → Simpang Pojok Beteng Kulon",
    period: "06.45 – 07.45 WIB (Jam Sibuk Pagi)",
    metricLabel: "Arus Teramati",
    metricValue: 245,
    metricUnit: "kendaraan/jam",
    level: "lancar",
    sourceActor: "Petugas Pos Dongkelan (Manual)",
    sourceType: "manual",
    updatedAt: "2026-11-28T09:43:30+07:00",
    isSimulated: true,
    coordinates: [
      [110.3544, -7.8325],
      [110.3559, -7.8214],
      [110.3578, -7.8108],
    ],
  },
];

export const ACTIVE_ALERTS: ServiceAlert[] = [
  {
    id: "alrt-1",
    severity: "warning",
    triggerType: "occupancy_90",
    targetName: "P&R Simpul Selatan — Giwangan",
    title: "Okupansi mencapai 93% (Ambang peringatan >=90%)",
    description: "Tersisa 7 petak parkir. Rekomendasikan alihan komuter ke halte penghubung lebih awal.",
    sourceActor: "Mesin Peringatan Dini (F06)",
    reportedAt: "2026-11-28T09:43:50+07:00",
    isSimulated: true,
  },
  {
    id: "alrt-2",
    severity: "critical",
    triggerType: "stale_120",
    targetName: "P&R Simpul Timur — Maguwo",
    title: "Telemetri kedaluwarsa (>120 detik tanpa heartbeat)",
    description: "Pembaruan terakhir masuk 6 menit 50 detik lalu. Status ditandai Kedaluwarsa / Stale.",
    sourceActor: "Mesin Kesegaran Data (INV-02)",
    reportedAt: "2026-11-28T09:38:10+07:00",
    isSimulated: true,
  },
  {
    id: "alrt-3",
    severity: "info",
    triggerType: "incident",
    targetName: "Halte Malioboro 1 (TJ-1A)",
    title: "Peningkatan antrean halte pada jam padat pagi",
    description: "Penumpukan penumpang sekitar 15 orang. Tidak ada perubahan jadwal GTFS resmi.",
    sourceActor: "Petugas Koridor 01 (Manual)",
    reportedAt: "2026-11-28T09:35:00+07:00",
    isSimulated: true,
  },
];

export const TRANSIT_SCHEDULES: TransitRouteSchedule[] = [
  {
    id: "sch-tj-2a",
    mode: "Trans Jogja",
    corridorCode: "TJ-2A",
    corridorName: "Terminal Jombor – Condongcatur – Malioboro – XT Square",
    originStop: "Halte Terminal Jombor",
    destinationStop: "Halte Malioboro 1",
    parkAndRideConnection: "P&R Simpul Utara — Jombor (Pilot #1)",
    firstDeparture: "05:30",
    lastDeparture: "21:30",
    headwayMinutes: 12,
    fareRp: "Rp3.600",
    operatingStatus: "Beroperasi (Statis)",
    stops: [
      { name: "Halte Terminal Jombor (Terhubung Pilot #1)", estimatedMinutesFromStart: 0, transferNote: "Jalan kaki ±200 m dari gerbang keluar P&R" },
      { name: "Halte Monjali", estimatedMinutesFromStart: 7 },
      { name: "Halte RS Sardjito / UGM", estimatedMinutesFromStart: 15, transferNote: "Integrasi Koridor TJ-3A & TJ-4A" },
      { name: "Halte Sudirman (Bumiputera)", estimatedMinutesFromStart: 22 },
      { name: "Halte Malioboro 1", estimatedMinutesFromStart: 28, transferNote: "Terhubung Stasiun KRL Tugu" },
    ],
    gtfsSource: "Data Uji Statis PoC (Menunggu Feed Resmi Dishub DIY)",
    gtfsVersionDate: "v0.9-poc — 2026-11-20",
    isStaleFeed: false,
    isSimulated: true,
  },
  {
    id: "sch-tj-5b",
    mode: "Trans Jogja",
    corridorCode: "TJ-5B",
    corridorName: "Terminal Jombor – UGM – Bandara Adisutjipto",
    originStop: "Halte Terminal Jombor",
    destinationStop: "Halte Bandara Adisutjipto",
    parkAndRideConnection: "P&R Simpul Utara — Jombor (Pilot #1)",
    firstDeparture: "05:30",
    lastDeparture: "21:00",
    headwayMinutes: 15,
    fareRp: "Rp3.600",
    operatingStatus: "Beroperasi (Statis)",
    stops: [
      { name: "Halte Terminal Jombor", estimatedMinutesFromStart: 0 },
      { name: "Halte Kentungan", estimatedMinutesFromStart: 10 },
      { name: "Halte Colombo / UNY", estimatedMinutesFromStart: 18 },
      { name: "Halte Maguwoharjo", estimatedMinutesFromStart: 29, transferNote: "Dekat P&R Simpul Timur & Stasiun KRL" },
      { name: "Halte Bandara Adisutjipto", estimatedMinutesFromStart: 35 },
    ],
    gtfsSource: "Data Uji Statis PoC (Menunggu Feed Resmi Dishub DIY)",
    gtfsVersionDate: "v0.9-poc — 2026-11-20",
    isStaleFeed: false,
    isSimulated: true,
  },
  {
    id: "sch-tj-3a",
    mode: "Trans Jogja",
    corridorCode: "TJ-3A",
    corridorName: "Terminal Giwangan – Kotagede – Adisutjipto – Malioboro",
    originStop: "Halte Terminal Giwangan",
    destinationStop: "Halte Stasiun Tugu",
    parkAndRideConnection: "P&R Simpul Selatan — Giwangan",
    firstDeparture: "05:30",
    lastDeparture: "21:30",
    headwayMinutes: 14,
    fareRp: "Rp3.600",
    operatingStatus: "Beroperasi (Statis)",
    stops: [
      { name: "Halte Terminal Giwangan", estimatedMinutesFromStart: 0 },
      { name: "Halte Tegalgendu (Kotagede)", estimatedMinutesFromStart: 9 },
      { name: "Halte Kusumanegara", estimatedMinutesFromStart: 18 },
      { name: "Halte Lempuyangan", estimatedMinutesFromStart: 24, transferNote: "Integrasi Stasiun KRL Lempuyangan" },
      { name: "Halte Stasiun Tugu", estimatedMinutesFromStart: 31 },
    ],
    gtfsSource: "Data Uji Statis PoC (Menunggu Feed Resmi Dishub DIY)",
    gtfsVersionDate: "v0.9-poc — 2026-11-20",
    isStaleFeed: false,
    isSimulated: true,
  },
  {
    id: "sch-krl-yog",
    mode: "KRL Commuter",
    corridorCode: "KRL-YS",
    corridorName: "Lin Yogyakarta – Palur (Segmen Aglomerasi Kota)",
    originStop: "Stasiun Maguwo",
    destinationStop: "Stasiun Yogyakarta (Tugu)",
    parkAndRideConnection: "P&R Simpul Timur — Maguwo",
    firstDeparture: "05:05",
    lastDeparture: "22:35",
    headwayMinutes: 45,
    fareRp: "Rp8.000",
    operatingStatus: "Beroperasi (Statis)",
    stops: [
      { name: "Stasiun Maguwo", estimatedMinutesFromStart: 0 },
      { name: "Stasiun Lempuyangan", estimatedMinutesFromStart: 9, transferNote: "Transfer Trans Jogja TJ-3A" },
      { name: "Stasiun Yogyakarta (Tugu)", estimatedMinutesFromStart: 13, transferNote: "Pusat Kota / Malioboro" },
    ],
    gtfsSource: "Jadwal Statis PT KCI (Perlu Verifikasi Versi Terbaru)",
    gtfsVersionDate: "v0.8-arsip — 2026-09-12",
    isStaleFeed: true,
    isSimulated: true,
  },
  {
    id: "sch-piyungan-na",
    mode: "Trans Jogja",
    corridorCode: "KOR-TIMUR-2",
    corridorName: "Piyungan – Wonosari – Pusat Kota (Belum Tersedia Feed)",
    originStop: "Simpul Piyungan",
    destinationStop: "Pusat Kota Yogyakarta",
    parkAndRideConnection: "Belum ada simpul P&R berizin",
    firstDeparture: "--:--",
    lastDeparture: "--:--",
    headwayMinutes: 0,
    fareRp: "Data tidak tersedia",
    operatingStatus: "Data tidak tersedia",
    stops: [],
    gtfsSource: "Data tidak tersedia — Feed operator belum terhubung",
    gtfsVersionDate: "Belum tersedia",
    isStaleFeed: true,
    isSimulated: true,
  },
];

export const MULTIMODAL_PRESET_ROUTES: MultimodalRouteOption[] = [
  {
    id: "route-jombor-malioboro",
    originLabel: "Jombor / Jl. Magelang Km 6 (Sleman)",
    destinationLabel: "Kawasan Malioboro & Kantor Kepatihan",
    parkAndRideId: "pr-utara-pilot",
    parkAndRideName: "P&R Simpul Utara — Jombor (Pilot #1)",
    parkAndRideAvailableSlots: 34,
    status: "available",
    totalMinutes: 36,
    estimatedSavingsLabel: "Estimasi hindari kepadatan pusat kota",
    transferCount: 1,
    gtfsVersion: "v0.9-poc (Statis)",
    isSimulated: true,
    legs: [
      {
        mode: "car",
        modeLabel: "Kendaraan Pribadi (First-Mile)",
        instruction: "Arahkan kendaraan menuju P&R Simpul Utara (34 petak tersedia)",
        from: "Jl. Magelang Km 6 (Sleman)",
        to: "P&R Simpul Utara — Jombor (Pilot #1)",
        durationMinutes: 6,
        distanceLabel: "2,1 km",
      },
      {
        mode: "walk",
        modeLabel: "Jalan Kaki",
        instruction: "Keluar gerbang pejalan kaki menuju Halte Terminal Jombor",
        from: "P&R Simpul Utara",
        to: "Halte Terminal Jombor",
        durationMinutes: 3,
        distanceLabel: "200 m",
      },
      {
        mode: "bus",
        modeLabel: "Trans Jogja",
        lineBadge: "Koridor TJ-2A",
        instruction: "Naik Trans Jogja TJ-2A arah Malioboro (jadwal statis)",
        from: "Halte Terminal Jombor",
        to: "Halte Malioboro 1",
        durationMinutes: 24,
        distanceLabel: "7,4 km",
      },
      {
        mode: "walk",
        modeLabel: "Jalan Kaki (Last-Mile)",
        instruction: "Berjalan ke tujuan akhir di kawasan Malioboro",
        from: "Halte Malioboro 1",
        to: "Kawasan Malioboro & Kepatihan",
        durationMinutes: 3,
        distanceLabel: "220 m",
      },
    ],
    polyline: [
      [110.3595, -7.7340],
      [110.3618, -7.7478],
      [110.3658, -7.7685],
      [110.3665, -7.7924],
    ],
  },
  {
    id: "route-jombor-ugm",
    originLabel: "Jombor / Jl. Magelang Km 6 (Sleman)",
    destinationLabel: "Kawasan Kampus UGM Bulaksumur",
    parkAndRideId: "pr-utara-pilot",
    parkAndRideName: "P&R Simpul Utara — Jombor (Pilot #1)",
    parkAndRideAvailableSlots: 34,
    status: "available",
    totalMinutes: 25,
    estimatedSavingsLabel: "Estimasi transit langsung",
    transferCount: 1,
    gtfsVersion: "v0.9-poc (Statis)",
    isSimulated: true,
    legs: [
      {
        mode: "car",
        modeLabel: "Kendaraan Pribadi (First-Mile)",
        instruction: "Parkir di P&R Simpul Utara (34 petak tersedia)",
        from: "Jl. Magelang Km 6",
        to: "P&R Simpul Utara — Jombor",
        durationMinutes: 6,
        distanceLabel: "2,1 km",
      },
      {
        mode: "walk",
        modeLabel: "Jalan Kaki",
        instruction: "Menuju Halte Terminal Jombor",
        from: "P&R Simpul Utara",
        to: "Halte Terminal Jombor",
        durationMinutes: 3,
        distanceLabel: "200 m",
      },
      {
        mode: "bus",
        modeLabel: "Trans Jogja",
        lineBadge: "Koridor TJ-5B",
        instruction: "Naik Trans Jogja TJ-5B turun di Halte RS Sardjito / UGM",
        from: "Halte Terminal Jombor",
        to: "Halte UGM / Kopma",
        durationMinutes: 14,
        distanceLabel: "4,3 km",
      },
      {
        mode: "walk",
        modeLabel: "Jalan Kaki (Last-Mile)",
        instruction: "Menuju Gedung Pusat UGM",
        from: "Halte UGM / Kopma",
        to: "UGM Bulaksumur",
        durationMinutes: 2,
        distanceLabel: "160 m",
      },
    ],
    polyline: [
      [110.3595, -7.7340],
      [110.3618, -7.7478],
      [110.3775, -7.7709],
    ],
  },
  {
    id: "route-giwangan-tugu",
    originLabel: "Bantul Utara / Jl. Imogiri Timur",
    destinationLabel: "Stasiun Yogyakarta (Tugu)",
    parkAndRideId: "pr-selatan-giwangan",
    parkAndRideName: "P&R Simpul Selatan — Giwangan",
    parkAndRideAvailableSlots: 7,
    status: "available",
    totalMinutes: 40,
    estimatedSavingsLabel: "Peringatan: P&R Giwangan >=90% terisi (sisa 7 petak)",
    transferCount: 1,
    gtfsVersion: "v0.9-poc (Statis)",
    isSimulated: true,
    legs: [
      {
        mode: "car",
        modeLabel: "Kendaraan Pribadi (First-Mile)",
        instruction: "Parkir di P&R Simpul Selatan (kapasitas padat, sisa 7 petak)",
        from: "Jl. Imogiri Timur",
        to: "P&R Simpul Selatan — Giwangan",
        durationMinutes: 8,
        distanceLabel: "2,9 km",
      },
      {
        mode: "bus",
        modeLabel: "Trans Jogja",
        lineBadge: "Koridor TJ-3A",
        instruction: "Naik Trans Jogja TJ-3A via Lempuyangan menuju Stasiun Tugu",
        from: "Halte Terminal Giwangan",
        to: "Halte Stasiun Tugu",
        durationMinutes: 29,
        distanceLabel: "8,7 km",
      },
      {
        mode: "walk",
        modeLabel: "Jalan Kaki (Last-Mile)",
        instruction: "Pintu Selatan Stasiun Tugu",
        from: "Halte Stasiun Tugu",
        to: "Stasiun Yogyakarta (Tugu)",
        durationMinutes: 3,
        distanceLabel: "180 m",
      },
    ],
    polyline: [
      [110.3915, -7.8520],
      [110.3919, -7.8336],
      [110.3752, -7.7902],
      [110.3635, -7.7892],
    ],
  },
  {
    id: "route-piyungan-unavailable",
    originLabel: "Piyungan (Bantul Timur)",
    destinationLabel: "Kawasan Malioboro",
    status: "unavailable",
    unavailableReason:
      "Data tidak tersedia: Koneksi angkutan pengumpan dan feed GTFS resmi untuk koridor Piyungan–Pusat Kota belum terverifikasi dalam cakupan PoC saat ini.",
    totalMinutes: 0,
    estimatedSavingsLabel: "Data tidak tersedia",
    transferCount: 0,
    gtfsVersion: "Belum terpasang",
    isSimulated: true,
    legs: [],
    polyline: [],
  },
];

export const GATEWAY_TELEMETRY: GatewayTelemetryNode[] = [
  {
    id: "gw-01",
    nodeName: "gw-pi4-jombor-01",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    uplinkMode: "Ethernet UTP Cat6 → VLAN Dishub → TLS 1.3",
    deviceModel: "Raspberry Pi 4 Model B (4 GB)",
    sensorModel: "2x OMRON E3Z-T61 (12–24V NPN + Optoisolasi 3,3V)",
    lastHeartbeatAt: "2026-11-28T09:44:18+07:00", // 42 dtk lalu (<=60d normal)
    heartbeatIntervalSec: 60,
    sqliteWalQueue: 0,
    sensorCount: 86,
    manualVerificationCount: 85,
    pairingDiff: 1, // Sesuai NF03 <= 2 petak
    packetSuccessRate: "99,4%",
    isSimulated: true,
  },
  {
    id: "gw-02",
    nodeName: "gw-pi4-maguwo-sim",
    locationName: "P&R Simpul Timur — Maguwo (Simulasi Putus)",
    uplinkMode: "Ethernet UTP Cat6 (Terputus Uji Buffering SQLite WAL)",
    deviceModel: "Raspberry Pi 4 Model B (4 GB)",
    sensorModel: "2x OMRON E3Z-T61 (Simulasi Uji >120d)",
    lastHeartbeatAt: "2026-11-28T09:38:10+07:00", // >120d stale
    heartbeatIntervalSec: 60,
    sqliteWalQueue: 18,
    sensorCount: 64,
    manualVerificationCount: 64,
    pairingDiff: 0,
    packetSuccessRate: "91,2%",
    isSimulated: true,
  },
];

export const INITIAL_FIELD_SUBMISSIONS: FieldSubmissionItem[] = [
  {
    id: "fld-101",
    kind: "Koreksi Slot",
    targetName: "P&R Simpul Selatan — Giwangan",
    summary: "Terisi 93 / 100 petak (Alasan: kendaraan roda dua parkir padat dekat pintu keluar)",
    sourceType: "manual",
    submittedAt: "2026-11-28T09:43:50+07:00",
    syncStatus: "tersinkron",
    actor: "ptg-giwangan-02",
  },
  {
    id: "fld-102",
    kind: "Pengamatan Ruas",
    targetName: "Ruas 2: Koridor Jl. Bantul — Simpang Dongkelan",
    summary: "245 kendaraan/jam (06.45–07.45 WIB) · Tingkat: Lancar",
    sourceType: "manual",
    submittedAt: "2026-11-28T09:43:30+07:00",
    syncStatus: "tersinkron",
    actor: "ptg-dongkelan-01",
  },
  {
    id: "fld-103",
    kind: "Pengamatan Ruas",
    targetName: "Ruas 1: Koridor Jl. Magelang — Simpang Jombor",
    summary: "420 kendaraan/jam (06.45–07.45 WIB) · Tingkat: Padat",
    sourceType: "manual",
    submittedAt: "2026-11-28T09:42:00+07:00",
    syncStatus: "tersinkron",
    actor: "ptg-jombor-01",
  },
];

export const HOURLY_OCCUPANCY_SERIES = [
  { jam: "05:00", sensor: 14, manual: 14, kapasitas: 120 },
  { jam: "06:00", sensor: 42, manual: 43, kapasitas: 120 },
  { jam: "07:00", sensor: 96, manual: 95, kapasitas: 120 },
  { jam: "08:00", sensor: 108, manual: 109, kapasitas: 120 },
  { jam: "09:00", sensor: 86, manual: 85, kapasitas: 120 },
  { jam: "10:00", sensor: 78, manual: 78, kapasitas: 120 },
  { jam: "12:00", sensor: 65, manual: 66, kapasitas: 120 },
  { jam: "15:00", sensor: 74, manual: 74, kapasitas: 120 },
  { jam: "16:30", sensor: 112, manual: 111, kapasitas: 120 },
  { jam: "18:00", sensor: 68, manual: 69, kapasitas: 120 },
  { jam: "20:00", sensor: 24, manual: 24, kapasitas: 120 },
];

export const DAILY_RECAP_7D: DailyOccupancyReportRow[] = [
  {
    date: "2026-11-22",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    avgOccupancyPct: 58,
    peakHourWib: "07:15 WIB",
    peakOccupancyCount: 92,
    capacity: 120,
    sensorEvents: 318,
    manualReconciliations: 2,
    hasDataGap: false,
    isSimulated: true,
  },
  {
    date: "2026-11-23",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    avgOccupancyPct: 79,
    peakHourWib: "07:20 WIB",
    peakOccupancyCount: 114,
    capacity: 120,
    sensorEvents: 486,
    manualReconciliations: 3,
    hasDataGap: false,
    isSimulated: true,
  },
  {
    date: "2026-11-24",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    avgOccupancyPct: 82,
    peakHourWib: "16:40 WIB",
    peakOccupancyCount: 118,
    capacity: 120,
    sensorEvents: 504,
    manualReconciliations: 1,
    hasDataGap: false,
    isSimulated: true,
  },
  {
    date: "2026-11-25",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    avgOccupancyPct: 68,
    peakHourWib: "07:10 WIB",
    peakOccupancyCount: 102,
    capacity: 120,
    sensorEvents: 412,
    manualReconciliations: 2,
    hasDataGap: true,
    gapNote: "Data Gap 11.10–11.35 WIB (pemeliharaan switch VLAN lokasi, 25 mnt tidak terekam)",
    isSimulated: true,
  },
  {
    date: "2026-11-26",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    avgOccupancyPct: 85,
    peakHourWib: "07:30 WIB",
    peakOccupancyCount: 119,
    capacity: 120,
    sensorEvents: 528,
    manualReconciliations: 1,
    hasDataGap: false,
    isSimulated: true,
  },
  {
    date: "2026-11-27",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    avgOccupancyPct: 77,
    peakHourWib: "16:35 WIB",
    peakOccupancyCount: 110,
    capacity: 120,
    sensorEvents: 468,
    manualReconciliations: 2,
    hasDataGap: false,
    isSimulated: true,
  },
  {
    date: "2026-11-28",
    locationName: "P&R Simpul Utara — Jombor (Pilot #1)",
    avgOccupancyPct: 72,
    peakHourWib: "08:00 WIB",
    peakOccupancyCount: 108,
    capacity: 120,
    sensorEvents: 356,
    manualReconciliations: 1,
    hasDataGap: false,
    isSimulated: true,
  },
];

export const AUDIT_LOGS: AuditLogEntry[] = [
  {
    id: "019371a8-4c10-7b21-98a4-4f3c9101a001",
    timestamp: "2026-11-28T09:43:50+07:00",
    actorUsername: "ptg-giwangan-02",
    actorRole: "petugas",
    actionType: "KOREKSI_PETAK",
    sourceType: "Manual",
    entityType: "Park-and-Ride",
    entityName: "P&R Simpul Selatan — Giwangan",
    beforeValue: "88/100 terisi (Tersedia)",
    afterValue: "93/100 terisi (Padat >=90%)",
    reason: "Rekonsiliasi visual lapangan antrean masuk jam pagi",
    isSimulated: true,
  },
  {
    id: "019371a8-2a04-7d12-89b1-190a4e21b002",
    timestamp: "2026-11-28T09:43:30+07:00",
    actorUsername: "ptg-dongkelan-01",
    actorRole: "petugas",
    actionType: "UPDATE_RUAS",
    sourceType: "Manual",
    entityType: "Ruas Akses",
    entityName: "Ruas 2: Jl. Bantul — Dongkelan",
    beforeValue: "290 kend/jam (Padat)",
    afterValue: "245 kend/jam (Lancar)",
    reason: "Pencacahan agregat 15 menit interval 09.25–09.40 WIB",
    isSimulated: true,
  },
  {
    id: "019371a7-f881-7e30-a119-83be7120c003",
    timestamp: "2026-11-28T09:42:00+07:00",
    actorUsername: "ptg-jombor-01",
    actorRole: "petugas",
    actionType: "UPDATE_RUAS",
    sourceType: "Manual",
    entityType: "Ruas Akses",
    entityName: "Ruas 1: Jl. Magelang — Jombor",
    beforeValue: "395 kend/jam (Padat)",
    afterValue: "420 kend/jam (Padat)",
    reason: "Peningkatan arus komuter arah selatan",
    isSimulated: true,
  },
  {
    id: "019371a6-5501-7c90-b441-52da8914d004",
    timestamp: "2026-11-28T09:35:00+07:00",
    actorUsername: "op-dishub-01",
    actorRole: "operator",
    actionType: "TERBIT_INSIDEN",
    sourceType: "Manual",
    entityType: "Halte Integrasi",
    entityName: "Halte Malioboro 1 (TJ-1A)",
    beforeValue: "Status Normal",
    afterValue: "Peringatan Info: Antrean 15 penumpang",
    reason: "Laporan pos pengawasan lapangan Malioboro",
    isSimulated: true,
  },
  {
    id: "0193719f-1208-7a14-8720-90fc1220e005",
    timestamp: "2026-11-28T08:15:12+07:00",
    actorUsername: "ptg-jombor-01",
    actorRole: "petugas",
    actionType: "KOREKSI_PETAK",
    sourceType: "Manual",
    entityType: "Park-and-Ride",
    entityName: "P&R Simpul Utara — Jombor (Pilot #1)",
    beforeValue: "109/120 terisi (Sensor)",
    afterValue: "108/120 terisi (Terverifikasi)",
    reason: "Kalibrasi selisih 1 petak (dalam batas toleransi <=2 petak NF03)",
    isSimulated: true,
  },
  {
    id: "01936f21-0041-7b02-910c-44bc3001f006",
    timestamp: "2026-11-20T14:00:00+07:00",
    actorUsername: "adm-dishub-kota",
    actorRole: "admin",
    actionType: "IMPOR_GTFS",
    sourceType: "Sistem",
    entityType: "GTFS Metadata",
    entityName: "Trans Jogja Static Uji PoC",
    beforeValue: "v0.8-poc (2026-10-15)",
    afterValue: "v0.9-poc (2026-11-20)",
    reason: "Pembaruan jadwal statis uji coba koridor TJ-2A & TJ-5B",
    isSimulated: true,
  },
];

export const YOGYAKARTA_BASELINE_PROFILE = {
  city: "Kota Yogyakarta",
  agglomeration: "Kartamantul (Kota Yogyakarta – Kab. Sleman – Kab. Bantul)",
  priorityIssue: "Beban Kemacetan Lalu Lintas Komuter vs Kapasitas Jaringan Jalan",
  issueScores: { apkl: "19", usg: "15", rank: "1" },
  peakHours: "06.45–07.45 WIB & 16.15–17.15 WIB",
  commuterShare: ">60% arus dari wilayah aglomerasi penyangga",
  modalShare: "<10% angkutan umum vs >80% kendaraan pribadi",
  wdmSelection: {
    chosen: "Alternatif A — Jogja Transit (Ethernet UTP Cat6)",
    score: "3,45",
    competitors: "Alt C (4G): 3,26 · Alt B (Wi-Fi): 3,17",
    consistencyRatio: "CR AHP 2,5%",
  },
  metrics: [
    { label: "Luas Wilayah", value: "32,82 km²", note: "Modul 1.1" },
    { label: "Jumlah Penduduk", value: "415.605 jiwa", note: "Open Data 2024 (415.779 di dokumen pembanding)" },
    { label: "Kepadatan Penduduk", value: "12.664 jiwa/km²", note: "12.669 jiwa/km² di lembar validasi" },
    { label: "PDRB per Kapita", value: "Rp140,64 juta", note: "Tahun 2024" },
    { label: "Panjang Jalan Kota", value: "233,24 km", note: "Open Data PUPKP 2024 (232,24 km di BPS/Sheet 1.4)" },
    { label: "Indeks Pembangunan Manusia", value: "89,53", note: "2025 — Kategori Sangat Tinggi" },
    { label: "TPT & Kemiskinan (2025)", value: "5,72% / 6,14%", note: "Tingkat Pengangguran Terbuka / Penduduk Miskin" },
    { label: "RTH Publik vs Target UU", value: "8,06% / 20%", note: "RTH Total 23,35% (Publik 265 ha vs 656,38 ha target UU)" },
  ],
  teamMembers: [
    { name: "Evan Christian Nainggolan", nrp: "5027241026", role: "Kelompok 31" },
    { name: "Nadia Fauziazahra Kusumastuti", nrp: "5027241094", role: "Kelompok 31" },
    { name: "Mohamad Arkan Zahir Asyafiq", nrp: "5027241120", role: "Kelompok 31" },
  ],
};
