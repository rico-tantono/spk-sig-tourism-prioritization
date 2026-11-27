# SPK-SIG Prioritas Pengembangan Pariwisata Kabupaten Bogor
### Penerapan Metode Analytical Hierarchy Process (AHP) Berbasis Esri ArcGIS
**Mata Kuliah:** Decision Support and Geography Information Systems (DSGIS)  
**Program Studi:** Sistem Informasi, Fakultas Teknologi Informasi, Universitas Tarumanagara  
**Tim Penyusun:**
- Carlo Rafael Kurniaji (825240020)
- Rico Tantono (825240033)
- William Liauw (825240135)

---

## 🚀 Fitur Utama Sistem

1. **Integrasi Resmi Esri ArcGIS Basemaps (Layer Switcher di Pojok Kanan Atas):**
   - 🗺️ **ArcGIS Topographic:** Menampilkan kontur elevasi pegunungan dan kontur topografis Kabupaten Bogor.
   - 🛰️ **ArcGIS World Imagery:** Citra satelit resolusi tinggi dari Esri.
   - 🏙️ **ArcGIS Streets:** Peta jaringan jalan dan fasilitas perkotaan.
   - 🌙 **ArcGIS Dark Gray Canvas:** Tampilan modern bertema gelap khusus dashboard operasional GIS.

2. **Analisis Spasial Visual Khas ArcGIS:**
   - **Buffer Proximity Jangkauan (Radius 3 km & 5 km):** Analisis zona keterjangkauan jalan dan fasilitas pendukung di sekitar destinasi.
   - **Poligon Koridor Kewilayahan:** Visualisasi batas zona strategis (Sentul, Sukamakmur, Pamijahan, dan Halimun Barat).
   - **Layer Control (TOC):** Pengguna dapat mengaktifkan/menonaktifkan layer titik prioritas, buffer, dan koridor.

3. **Dashboard Sistem Pendukung Keputusan (AHP):**
   - **Tabel Peringkat Otomatis:** Menampilkan peringkat 1 sampai 5 hasil kalkulasi AHP terbobot.
   - **Interaktivitas Dua Arah:** Klik baris tabel akan langsung memperbesar (*flyTo*) dan membuka *popup* di peta ArcGIS; klik marker di peta akan menyorot baris tabel dan memperbarui kartu detail.
   - **Detail Destinasi & Bar Skor 4A:** Menampilkan nilai rinci *Attraction, Accessibility, Amenity, Ancillary* dan rekomendasi program intervensi untuk Pemda/Dinas Pariwisata.
   - **Modal Uji Konsistensi:** Menampilkan matriks perbandingan berpasangan Saaty dan bukti rasio konsistensi **CR = 0.0111 < 0.10** (Valid).
   - **Filter Kategori Cepat:** Tombol filter untuk menampilkan Semua, Prioritas I, Prioritas II, atau Prioritas III.

---

## 💻 Cara Menjalankan Secara Lokal (Offline / Standalone)

Web ini dirancang **100% murni tanpa backend dan tanpa database yang rumit**, sehingga sangat ringan:

1. Buka folder `C:\_DATA\Documents\Tugas Kuliah\semester 5\Decision Support\UAS`.
2. Klik ganda file **`index.html`**.
3. Aplikasi akan langsung terbuka di Google Chrome, Microsoft Edge, atau browser lainnya secara instan.

---

## 🌐 Cara Deploy ke Vercel (Gratis & Online dalam 1 Menit)

### Cara 1: Menggunakan Vercel Dashboard (Tarik & Lepas / Drag and Drop)
1. Buka [https://vercel.com](https://vercel.com) dan login (bisa login menggunakan akun GitHub atau Google).
2. Di halaman Dashboard Vercel, klik tombol **"Add New..."** lalu pilih **"Project"**.
3. Di bagian bawah (*"Deploy a template or import a repository"*), Anda dapat mengunggah / *drag & drop* seluruh folder ini (`UAS`).
4. Beri nama proyek, misalnya: `spk-wisata-bogor`.
5. Klik **"Deploy"**. Dalam waktu kurang dari 30 detik, web Anda sudah online dengan link seperti:  
   `https://spk-wisata-bogor.vercel.app`.

### Cara 2: Melalui GitHub (Rekomendasi untuk Update Otomatis)
1. Buat repositori baru di GitHub (misal: `spk-gis-bogor`).
2. Masukkan semua file (`index.html`, `style.css`, `data.js`, `app.js`, `vercel.json`) ke repositori GitHub tersebut.
3. Di Vercel, klik **"Import"** repositori GitHub tersebut.
4. Klik **"Deploy"**. Setiap kali Anda memperbarui kode di GitHub, Vercel akan otomatis meng-update web Anda.

---

## 📁 Struktur File Proyek

```text
UAS/
├── index.html        <-- Antarmuka utama aplikasi (Dashboard + Leaflet Esri)
├── style.css         <-- Styling tema ArcGIS Operations Dashboard & animasi pin
├── data.js           <-- Dataset spasial, skor kriteria 4A, dan model bobot AHP
├── app.js            <-- Logika interaktivitas peta ArcGIS, layer buffer, filter, & modal
├── vercel.json       <-- Konfigurasi routing static files untuk Vercel
└── README.md         <-- Dokumentasi proyek dan panduan deployment
```
