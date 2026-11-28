import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "sonner";
import "maplibre-gl/dist/maplibre-gl.css";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-jetbrains-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Jogja Transit — Civic Mobility Kota Yogyakarta",
    template: "%s | Jogja Transit",
  },
  description:
    "Platform informasi Park-and-Ride, perencanaan rute multimoda first-mile/last-mile, kondisi 2 ruas akses penyangga, dan konsol operasional Dishub Kota Yogyakarta (Kelompok 31).",
};

export const viewport: Viewport = {
  themeColor: "#0F3D22",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="id"
      className={`${plusJakarta.variable} ${inter.variable} ${jetbrainsMono.variable} h-full antialiased`}
    >
      <body className="min-h-full bg-bg-base text-text-primary font-sans">
        <a
          href="#main-content"
          className="visually-hidden fixed top-3 left-3 z-[100] rounded-lg bg-sidebar-bg px-4 py-2 text-sm font-semibold text-white shadow-md"
        >
          Lewati ke konten utama
        </a>
        {children}
        <Toaster
          position="top-right"
          richColors
          closeButton
          toastOptions={{
            className: "font-sans text-sm border border-border-muted",
          }}
        />
      </body>
    </html>
  );
}
