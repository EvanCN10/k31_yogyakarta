"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import * as maplibregl from "maplibre-gl";
import { Layers, LocateFixed, Minus, Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import {
  deriveParkAndRideStatus,
  type CorridorAccess,
  type ParkAndRideNode,
} from "@/lib/mock-data";
import { formatElapsedBadge, formatWibTimestamp } from "@/lib/time";
import { StatusBadge } from "./StatusBadge";
import { CapacityGauge } from "./CapacityGauge";

interface JogjaMapProps {
  nodes: ParkAndRideNode[];
  corridors?: CorridorAccess[];
  selectedNodeId?: string | null;
  onSelectNode?: (id: string) => void;
  routePolyline?: [number, number][];
  routeLabel?: string;
  showAlertPulse?: boolean;
  topBannerText?: string;
}

const YOGYA_CENTER: [number, number] = [110.376, -7.786];

const OSM_STREET_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm-tiles",
      type: "raster",
      source: "osm",
      minzoom: 0,
      maxzoom: 19,
    },
  ],
};

const OSM_MINIMAL_STYLE: maplibregl.StyleSpecification = {
  version: 8,
  sources: {
    osm: {
      type: "raster",
      tiles: ["https://tile.openstreetmap.org/{z}/{x}/{y}.png"],
      tileSize: 256,
      attribution: "&copy; OpenStreetMap contributors",
    },
  },
  layers: [
    {
      id: "osm-minimal-tiles",
      type: "raster",
      source: "osm",
      minzoom: 0,
      maxzoom: 19,
      paint: {
        "raster-saturation": -0.65,
        "raster-brightness-min": 0.14,
        "raster-contrast": -0.1,
      },
    },
  ],
};

const STATUS_HEX: Record<string, string> = {
  tersedia: "#16A34A",
  padat: "#D97706",
  penuh: "#DC2626",
  stale: "#4B5563",
};

function shortPinTitle(node: ParkAndRideNode): string {
  if (node.isPilotPrimary) return "Pilot #1";
  if (node.slug.includes("giwangan")) return "Giwangan";
  if (node.slug.includes("gamping")) return "Gamping";
  if (node.slug.includes("maguwo")) return "Maguwo";
  return node.shortName;
}

export function JogjaMap({
  nodes,
  corridors = [],
  selectedNodeId,
  onSelectNode,
  routePolyline,
  routeLabel,
  showAlertPulse = false,
  topBannerText,
}: JogjaMapProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const markersRef = useRef<maplibregl.Marker[]>([]);
  const onSelectNodeRef = useRef(onSelectNode);
  useEffect(() => {
    onSelectNodeRef.current = onSelectNode;
  }, [onSelectNode]);

  const [mapStyleMode, setMapStyleMode] = useState<"minimal" | "street">("minimal");
  const prevStyleModeRef = useRef<"minimal" | "street">("minimal");
  const hasInteractedSelectionRef = useRef(false);
  const initialSelectedIdRef = useRef(selectedNodeId);
  const [mapReadyVersion, setMapReadyVersion] = useState(0);
  const [webglUnavailable, setWebglUnavailable] = useState(false);

  const selectedNode = useMemo(
    () => nodes.find((n) => n.id === selectedNodeId) ?? nodes[0] ?? null,
    [nodes, selectedNodeId]
  );

  // GeoJSON overlays (2 ruas + active multimodal route polyline)
  const overlayGeoJson = useMemo(() => {
    const features: GeoJSON.Feature<GeoJSON.LineString>[] = corridors
      .filter((c) => c.coordinates.length >= 2)
      .map((c) => ({
        type: "Feature",
        properties: {
          id: c.id,
          name: c.name,
          width: 5,
          color:
            c.level === "lancar"
              ? "#16A34A"
              : c.level === "padat" || c.level === "macet"
                ? "#D97706"
                : "#6B7280",
        },
        geometry: {
          type: "LineString",
          coordinates: c.coordinates,
        },
      }));

    if (routePolyline && routePolyline.length >= 2) {
      features.push({
        type: "Feature",
        properties: {
          id: "active-route",
          name: routeLabel ?? "Rute Multimoda Estimasi",
          width: 6,
          color: "#1A6B3A",
        },
        geometry: {
          type: "LineString",
          coordinates: routePolyline,
        },
      });
    }

    return {
      type: "FeatureCollection" as const,
      features,
    };
  }, [corridors, routePolyline, routeLabel]);

  const applyOverlays = useCallback(
    (map: maplibregl.Map, data: GeoJSON.FeatureCollection<GeoJSON.LineString>) => {
      try {
        if (!map.getSource("jogja-overlays")) {
          map.addSource("jogja-overlays", {
            type: "geojson",
            data,
          });
          map.addLayer({
            id: "jogja-corridor-lines",
            type: "line",
            source: "jogja-overlays",
            layout: {
              "line-cap": "round",
              "line-join": "round",
            },
            paint: {
              "line-color": ["get", "color"],
              "line-width": ["coalesce", ["get", "width"], 5],
              "line-opacity": 0.9,
            },
          });
        } else {
          const src = map.getSource("jogja-overlays") as maplibregl.GeoJSONSource | undefined;
          src?.setData(data);
        }
      } catch {
        // Style belum siap sepenuhnya; style.load akan memanggil ulang
      }
    },
    []
  );

  // Inisialisasi worker & instance MapLibre sekali (gaya ditukar dengan setStyle agar worker & marker tidak hancur)
  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    // Arahkan worker MapLibre ke bundel worker lokal Next.js Turbopack
    try {
      const workerHref = new URL(
        "maplibre-gl/dist/maplibre-gl-worker.mjs",
        import.meta.url
      ).href;
      if (workerHref && maplibregl.getWorkerUrl() !== workerHref) {
        maplibregl.setWorkerUrl(workerHref);
      }
    } catch {
      // Abaikan bila resolver worker tidak tersedia
    }

    let map: maplibregl.Map;
    try {
      map = new maplibregl.Map({
        container,
        style: OSM_MINIMAL_STYLE,
        center: YOGYA_CENTER,
        zoom: 11.4,
        attributionControl: false,
      });
    } catch {
      queueMicrotask(() => setWebglUnavailable(true));
      return;
    }

    mapRef.current = map;

    const handleStyleReady = () => {
      applyOverlays(map, overlayGeoJson);
      setMapReadyVersion((v) => v + 1);
    };

    map.once("load", () => {
      if (!routePolyline && nodes.length > 1) {
        const bounds = new maplibregl.LngLatBounds();
        nodes.forEach((n) => bounds.extend([n.lng, n.lat]));
        map.fitBounds(bounds, {
          padding: { top: 64, bottom: 185, left: 64, right: 96 },
          maxZoom: 12.2,
          duration: 0,
        });
      }
      handleStyleReady();
    });
    map.on("style.load", handleStyleReady);

    return () => {
      markersRef.current.forEach((m) => m.remove());
      markersRef.current = [];
      map.remove();
      mapRef.current = null;
    };
    // Mount sekali; pembaruan style & data ditangani efek di bawah
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tukar gaya peta hanya saat user mengubah toggle agar tidak memicu style diff warning saat mount
  useEffect(() => {
    if (prevStyleModeRef.current === mapStyleMode) return;
    prevStyleModeRef.current = mapStyleMode;
    const map = mapRef.current;
    if (!map) return;
    map.setStyle(mapStyleMode === "minimal" ? OSM_MINIMAL_STYLE : OSM_STREET_STYLE);
  }, [mapStyleMode]);

  // Sinkronkan GeoJSON overlay saat data rute/koridor berubah atau style selesai dimuat
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;
    applyOverlays(map, overlayGeoJson);
  }, [overlayGeoJson, mapReadyVersion, applyOverlays]);

  // Sinkronkan markers P&R saat load pertama maupun saat state berubah
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    markersRef.current.forEach((m) => m.remove());
    markersRef.current = [];

    nodes.forEach((node) => {
      const status = deriveParkAndRideStatus(node);
      const available = Math.max(0, node.capacity - node.occupied);
      const color = STATUS_HEX[status] ?? "#16A34A";
      const isSelected = node.id === selectedNodeId;
      const pinLabel = shortPinTitle(node);

      const el = document.createElement("button");
      el.type = "button";
      el.ariaLabel = `${node.name}: ${
        status === "stale" ? "Kedaluwarsa lebih dari 120 detik" : `${available} petak tersedia`
      }`;
      el.className = cn(
        "group relative flex items-center gap-1.5 rounded-full border-2 border-white px-2.5 py-1 text-xs font-bold text-white shadow-md whitespace-nowrap transition-transform focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-accent",
        isSelected && "scale-110 ring-4 ring-brand-accent/45"
      );
      el.style.backgroundColor = color;
      el.innerHTML = `<span class="font-mono tabular-nums">${
        status === "stale" ? "STALE" : `${available}`
      }</span><span class="hidden sm:inline font-sans font-semibold">${pinLabel}</span>`;

      if (showAlertPulse && (status === "padat" || status === "penuh" || status === "stale")) {
        const ring = document.createElement("span");
        ring.className =
          "pointer-events-none absolute -inset-1.5 animate-ping rounded-full opacity-35";
        ring.style.backgroundColor = color;
        el.prepend(ring);
      }

      el.addEventListener("click", () => {
        onSelectNodeRef.current?.(node.id);
      });

      const marker = new maplibregl.Marker({ element: el })
        .setLngLat([node.lng, node.lat])
        .addTo(map);
      markersRef.current.push(marker);
    });
  }, [nodes, selectedNodeId, showAlertPulse, mapReadyVersion]);

  // Sesuaikan viewport peta: fit route polyline bila ada, atau pusatkan ke node terpilih
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (routePolyline && routePolyline.length >= 2) {
      const bounds = new maplibregl.LngLatBounds();
      routePolyline.forEach((pt) => bounds.extend(pt));
      map.fitBounds(bounds, {
        padding: { top: 72, bottom: 190, left: 64, right: 90 },
        maxZoom: 13.4,
        duration: 500,
      });
      return;
    }

    if (selectedNodeId) {
      if (
        !hasInteractedSelectionRef.current &&
        selectedNodeId === initialSelectedIdRef.current
      ) {
        return;
      }
      hasInteractedSelectionRef.current = true;
      const target = nodes.find((n) => n.id === selectedNodeId);
      if (target) {
        map.flyTo({ center: [target.lng, target.lat], zoom: 12.6, duration: 500 });
      }
    }
  }, [selectedNodeId, nodes, routePolyline]);

  const handleZoom = (delta: number) => {
    const map = mapRef.current;
    if (!map) return;
    map.zoomTo(map.getZoom() + delta, { duration: 250 });
  };

  const handleRecenter = () => {
    const map = mapRef.current;
    if (!map) return;
    const bounds = new maplibregl.LngLatBounds();
    nodes.forEach((n) => bounds.extend([n.lng, n.lat]));
    map.fitBounds(bounds, {
      padding: { top: 64, bottom: 185, left: 64, right: 96 },
      maxZoom: 12.2,
      duration: 450,
    });
  };

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#E8F1EB]">
      {!webglUnavailable ? (
        <div
          ref={containerRef}
          className="h-full w-full"
          role="region"
          aria-label="Peta interaktif Park-and-Ride dan ruas penyangga Kota Yogyakarta"
        />
      ) : (
        <div
          className="relative flex h-full w-full flex-col items-center justify-center bg-[#EAF2EC] p-6"
          role="region"
          aria-label="Peta skematis simpul Yogyakarta (fallback non-WebGL)"
        >
          <div className="w-full max-w-xl rounded-xl border border-border bg-surface p-5 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-brand-primary">
              Peta Skematis Yogyakarta (Fallback Non-WebGL)
            </p>
            <p className="mt-1 text-xs text-text-secondary">
              Konteks WebGL tidak tersedia di peramban ini. Pilih simpul di bawah untuk inspeksi:
            </p>
            <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
              {nodes.map((node) => {
                const st = deriveParkAndRideStatus(node);
                const avail = Math.max(0, node.capacity - node.occupied);
                return (
                  <button
                    key={node.id}
                    type="button"
                    onClick={() => onSelectNode?.(node.id)}
                    className={cn(
                      "flex items-center justify-between rounded-lg border p-3 text-left transition-colors",
                      node.id === selectedNodeId
                        ? "border-brand-primary bg-surface-raised"
                        : "border-border-muted hover:bg-surface-raised"
                    )}
                  >
                    <div>
                      <p className="text-xs font-semibold text-text-primary">{node.shortName}</p>
                      <p className="font-mono text-xs tabular-nums text-text-secondary">
                        {avail}/{node.capacity} petak
                      </p>
                    </div>
                    <StatusBadge variant={st} />
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* Overlay Banner Kiri Atas di Peta */}
      <div className="pointer-events-none absolute top-3 left-3 right-16 z-10 flex flex-wrap items-center gap-2">
        <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-border-muted bg-surface/95 px-3 py-1.5 text-xs font-medium text-text-primary shadow-sm backdrop-blur-xs">
          <span className="h-2 w-2 rounded-full bg-brand-accent" aria-hidden="true" />
          <span>{topBannerText ?? "Aglomerasi Kartamantul · Simulasi PoC"}</span>
        </div>
        {routeLabel && (
          <div className="pointer-events-auto inline-flex items-center gap-2 rounded-lg border border-emerald-200 bg-brand-primary px-3 py-1.5 text-xs font-semibold text-white shadow-sm">
            <span>Rute Aktif: {routeLabel}</span>
          </div>
        )}
      </div>

      {/* Floating Info Card Node Terpilih */}
      {selectedNode && (
        <div className="absolute bottom-3 left-3 z-10 w-[calc(100%-6rem)] max-w-sm rounded-xl border border-border-muted bg-surface/95 p-4 shadow-md backdrop-blur-xs">
          {(() => {
            const st = deriveParkAndRideStatus(selectedNode);
            const available = Math.max(0, selectedNode.capacity - selectedNode.occupied);
            return (
              <>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-primary">
                      {selectedNode.isPilotPrimary ? "Unit Pilot Utama" : "Skenario Uji PoC"}
                    </p>
                    <h2 className="font-display text-sm font-bold leading-snug text-text-primary">
                      {selectedNode.name}
                    </h2>
                  </div>
                  <StatusBadge variant={st} />
                </div>

                <p className="mt-1 text-xs text-text-secondary">{selectedNode.address}</p>

                <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <span className="font-mono text-2xl font-bold tabular-nums text-brand-primary">
                      {st === "stale" ? "--" : available}
                    </span>
                    <span className="ml-1.5 text-xs text-text-secondary">
                      petak tersedia
                    </span>
                  </div>
                  <div className="flex flex-wrap items-center gap-1">
                    {selectedNode.sourceType === "manual" && (
                      <StatusBadge variant="manual" />
                    )}
                    <StatusBadge variant="simulasi" />
                  </div>
                </div>

                <CapacityGauge
                  occupied={selectedNode.occupied}
                  capacity={selectedNode.capacity}
                  isStale={st === "stale"}
                  className="mt-2.5"
                />

                <div className="mt-2.5 flex flex-wrap items-center justify-between gap-1 border-t border-border-muted pt-2 font-mono text-[11px] tabular-nums text-text-secondary">
                  <span>{formatElapsedBadge(selectedNode.lastSensorAt)}</span>
                  <span>{formatWibTimestamp(selectedNode.lastSensorAt)}</span>
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* Map Controls Pojok Kanan Bawah */}
      <div className="absolute right-3 bottom-3 z-10 flex flex-col items-end gap-2">
        <div className="flex flex-col overflow-hidden rounded-lg border border-border-muted bg-surface shadow-sm">
          <button
            type="button"
            onClick={() => handleZoom(1)}
            aria-label="Perbesar peta"
            className="flex h-9 w-9 items-center justify-center border-b border-border-muted text-text-primary hover:bg-surface-raised"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => handleZoom(-1)}
            aria-label="Perkecil peta"
            className="flex h-9 w-9 items-center justify-center border-b border-border-muted text-text-primary hover:bg-surface-raised"
          >
            <Minus className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={handleRecenter}
            aria-label="Pusatkan peta ke seluruh simpul Yogyakarta"
            className="flex h-9 w-9 items-center justify-center text-text-primary hover:bg-surface-raised"
          >
            <LocateFixed className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <button
          type="button"
          onClick={() =>
            setMapStyleMode((prev) => (prev === "minimal" ? "street" : "minimal"))
          }
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border-muted bg-surface px-3 text-xs font-semibold text-text-primary shadow-sm hover:bg-surface-raised"
        >
          <Layers className="h-3.5 w-3.5 text-brand-primary" aria-hidden="true" />
          <span>{mapStyleMode === "minimal" ? "Peta Jalan (OSM)" : "Peta Minimal"}</span>
        </button>
      </div>
    </div>
  );
}
