---
description: "Daftar larangan pola generik AI (Anti-Slop) untuk menjaga keaslian antarmuka civic mobility dan kepatuhan SSOT pada platform Jogja Transit (Kelompok 31 — Kota Yogyakarta)."
globs: ["src/**/*.tsx", "src/**/*.ts", "src/**/*.css"]
alwaysApply: true
---
# Anti-Slop Guidelines — Jogja Transit (Kota Yogyakarta)

Seluruh pola UI AI generik dan pelanggaran aturan data SSOT berikut **DILARANG KERAS** pada repositori **Jogja Transit**:

## 1. Dilarang Gradient Ungu-ke-Biru Generik & Estetika Cyberpunk
- ❌ **Dilarang:** `bg-gradient-to-r from-purple-500 to-blue-500`, `from-indigo-600 to-purple-600`, atau efek neon glow berlebihan.
- ✅ **Gunakan:** Palet **Civic Mobility Yogyakarta** dengan keterbacaan tinggi (terang & kontras di luar ruang) dan warna semantik operasional yang tegas: hijau (tersedia/lancar), kuning/amber (peringatan okupansi `≥90%` / padat), merah (penuh / gangguan layanan), dan abu-abu/amber eksplisit untuk status kedaluwarsa (`>120 detik`) atau `Data tidak tersedia`.

## 2. Dilarang Card SaaS Polos Tanpa Struktur Operasional
- ❌ **Dilarang:** Card `bg-white shadow-lg rounded-3xl` polos tanpa batas tegas, hierarki status, atau metadata sumber/waktu pembaruan.
- ✅ **Gunakan:** Panel instrumen transit terstruktur dengan border hairline tegas, sudut kompak (`8px–12px`), dan metadata operasional wajib (*waktu pembaruan terakhir*, *sumber data*, serta *badge status* pada setiap entitas).

## 3. Dilarang Hero Section Marketing Klise
- ❌ **Dilarang:** Judul raksasa *center-aligned* + subjudul 2 baris + tombol *Get Started / Learn More*.
- ✅ **Gunakan:** Antarmuka *map & status-first* yang langsung fungsional: status petak *Park-and-Ride*, akses cepat perencana rute *first-mile/last-mile*, kondisi 2 ruas akses, dan banner kejujuran status PoC.

## 4. Dilarang Ikon Lucide Mentah Tanpa Konteks Status
- ❌ **Dilarang:** Ikon Lucide ukuran besar tanpa gaya, kontainer, atau konteks status.
- ✅ **Gunakan:** Ikon proporsional (`w-4 h-4`, `stroke-[1.75]`), dipasangkan dengan indikator status dot atau micro-badge (`Terkini`, `Kedaluwarsa >120d`, `Okupansi ≥90%`, `Simulasi PoC`).

## 5. Dilarang Layout Simetris Tengah Seragam & Angka Tidak Sejajar
- ❌ **Dilarang:** Menaruh semua judul dan metrik rata tengah (`text-center`) secara seragam.
- ✅ **Gunakan:** *Instrument alignment* — judul dan label rata kiri; seluruh angka kapasitas, sisa petak, selisih hitung, TTL `120 detik`, *timestamp*, dan metrik rekap wajib memakai `font-mono tabular-nums`.

## 6. Dilarang Menggunakan Emoji Sebagai Ikon Produksi
- ❌ **Dilarang:** Menaruh emoji (`🚀`, `💡`, `🚗`, `⚠️`, dll.) di tombol, header, tabel, atau badge produksi.
- ✅ **Gunakan:** Ikon SVG/Lucide resmi, indikator dot semantik, atau simbol standar yang konsisten.

## 7. Dilarang Data Palsu, Klaim Real-Time Fiktif, Pelanggaran Privasi (PII), & Copy Salah Bahasa
- ❌ **Dilarang:** *Lorem ipsum*, angka statistik karangan, mengklaim posisi bus *real-time* atau kendali ATCS, menyembunyikan data simulasi seolah nyata, menyimpan wajah/plat/koordinat individu komuter, atau memakai copy antarmuka bahasa Inggris penuh tanpa alasan.
- ✅ **Gunakan:** Bahasa Indonesia yang lugas dan konsisten (istilah teknis seperti *Park-and-Ride*, *first-mile/last-mile*, *OpenTripPlanner*, *CSV* mengikuti SSOT), label eksplisit `Simulasi PoC` / `Manual` / `Data tidak tersedia`, serta kepatuhan penuh **Zero PII** (hanya data agregat).
