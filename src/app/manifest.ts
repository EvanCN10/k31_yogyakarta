import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Jogja Transit — Kota Yogyakarta",
    short_name: "Jogja Transit",
    description:
      "Pemantauan Park-and-Ride, perencanaan rute multimoda, dan pelaporan operasional lapangan tanpa PII (Kelompok 31 Kota Yogyakarta).",
    start_url: "/",
    display: "standalone",
    background_color: "#F7FAF8",
    theme_color: "#0F3D22",
    lang: "id",
  };
}
