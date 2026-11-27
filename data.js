// Data Dataset Objek Pariwisata Kabupaten Bogor & Model AHP
// Berdasarkan Laporan Decision Support and Geography Information Systems (FTI Untar)

const AHP_CRITERIA = [
  { id: "K1", name: "Daya Tarik (Attraction)", weight: 0.4658, percentage: "46.58%", desc: "Keunikan bentang alam, keaslian budaya, daya pikat wisatawan" },
  { id: "K2", name: "Aksesibilitas (Accessibility)", weight: 0.2771, percentage: "27.71%", desc: "Kondisi jalan, ketersediaan angkutan, jarak dari pintu tol/pusat kota" },
  { id: "K3", name: "Fasilitas Pendukung (Amenity)", weight: 0.1611, percentage: "16.11%", desc: "Sarana ibadah, toilet bersih, penginapan, warung, air bersih & listrik" },
  { id: "K4", name: "Tata Kelola (Ancillary)", weight: 0.0960, percentage: "9.60%", desc: "Keberadaan Pokdarwis, tiket resmi, pos keselamatan, kebersihan" }
];

const AHP_CONSISTENCY = {
  lambdaMax: 4.0299,
  CI: 0.00998,
  RI: 0.90,
  CR: 0.0111,
  status: "KONSISTEN & VALID (CR < 0.10)"
};

const TOURISM_DESTINATIONS = [
  {
    code: "A2",
    rank: 1,
    name: "Taman Wisata Alam Gunung Pancar",
    category: "Prioritas I",
    categoryClass: "priority-1",
    score: 0.9068,
    lat: -6.5912,
    lng: 106.9045,
    district: "Kecamatan Babakan Madang",
    corridor: "Sub-urban Sentul (Radius dekat Pintu Tol)",
    corridorGroup: "Sentul",
    elevation: "± 300 - 800 mdpl",
    scores: { K1: 4.0, K2: 4.5, K3: 4.5, K4: 4.5 },
    normScores: { K1: 0.8000, K2: 1.0000, K3: 1.0000, K4: 1.0000 },
    thumbnail: "https://images.unsplash.com/photo-1448375240586-882707db888b?auto=format&fit=crop&w=600&q=80",
    description: "Kawasan hutan pinus alami yang sejuk dengan pemandian air panas bumi alami, area berkemah, dan glamping modern. Terletak strategis sangat dekat dengan kawasan Sentul City dan akses tol Jagorawi.",
    recommendation: "Optimalisasi manajemen daya tampung pengunjung (carrying capacity), promosi terpadu skala nasional, penataan sistem tiket digital, dan mitigasi kelestarian ekosistem hutan pinus."
  },
  {
    code: "A1",
    rank: 2,
    name: "Curug Ciherang",
    category: "Prioritas I",
    categoryClass: "priority-1",
    score: 0.8325,
    lat: -6.6348,
    lng: 106.9934,
    district: "Kecamatan Sukamakmur",
    corridor: "Zona Perbukitan Timur (Jalur Puncak II)",
    corridorGroup: "Sukamakmur",
    elevation: "± 900 mdpl",
    scores: { K1: 4.5, K2: 3.0, K3: 4.0, K4: 4.0 },
    normScores: { K1: 0.9000, K2: 0.6667, K3: 0.8889, K4: 0.8889 },
    thumbnail: "https://images.unsplash.com/photo-1546182990-dffeafbe841d?auto=format&fit=crop&w=600&q=80",
    description: "Daya tarik wisata air terjun bertingkat dengan keindahan panorama alam perbukitan, dilengkapi jembatan gantung gantung kayu ikonik dan rumah pohon edukatif.",
    recommendation: "Pelebaran jalan sirip akses di jalur Sukamakmur, pemasangan rambu keselamatan di titik rawan jurang, dan pembinaan pengrajin suvenir serta UMKM lokal."
  },
  {
    code: "A4",
    rank: 3,
    name: "Kampung Budaya Sindang Barang",
    category: "Prioritas II",
    categoryClass: "priority-2",
    score: 0.7830,
    lat: -6.6219,
    lng: 106.7725,
    district: "Kecamatan Tamansari",
    corridor: "Penyangga Kota Bogor (Akses Jalan Perkotaan)",
    corridorGroup: "Tamansari",
    elevation: "± 350 mdpl",
    scores: { K1: 3.5, K2: 4.0, K3: 3.5, K4: 4.0 },
    normScores: { K1: 0.7000, K2: 0.8889, K3: 0.7778, K4: 0.8889 },
    thumbnail: "https://images.unsplash.com/photo-1518709268805-4e9042af9f23?auto=format&fit=crop&w=600&q=80",
    description: "Kampung adat tertua di Bogor yang melestarikan arsitektur rumah adat Sunda kuno, kesenian tradisional, dan upacara adat tahunan Seren Taun.",
    recommendation: "Revitalisasi fasilitas rumah panggung adat, integrasi kurikulum edukasi sekolah, digitalisasi narasi sejarah, dan pengemasan paket wisata budaya berkala."
  },
  {
    code: "A3",
    rank: 4,
    name: "Kawah Ratu - Gunung Salak",
    category: "Prioritas II",
    categoryClass: "priority-2",
    score: 0.7531,
    lat: -6.7025,
    lng: 106.7011,
    district: "Kecamatan Pamijahan",
    corridor: "Lereng Gunung Salak (Zona Konservasi TNGHS)",
    corridorGroup: "Salak",
    elevation: "± 1.437 mdpl",
    scores: { K1: 5.0, K2: 2.0, K3: 2.5, K4: 3.5 },
    normScores: { K1: 1.0000, K2: 0.4444, K3: 0.5556, K4: 0.7778 },
    thumbnail: "https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=600&q=80",
    description: "Kawah vulkanik aktif dengan kepulan belerang dan sungai air hangat di dalam kawasan Taman Nasional Gunung Halimun Salak, sangat diminati oleh wisatawan pecinta alam dan petualang.",
    recommendation: "Peningkatan standar keselamatan jalur pendakian, pos evakuasi medis darurat, penyediaan fasilitas sanitasi ramah lingkungan, dan pos registrasi terpadu."
  },
  {
    code: "A5",
    rank: 5,
    name: "Desa Wisata Malasari",
    category: "Prioritas III",
    categoryClass: "priority-3",
    score: 0.6959,
    lat: -6.7423,
    lng: 106.5186,
    district: "Kecamatan Nanggung",
    corridor: "Pedalaman Bogor Barat (Jarak tempuh > 2.5 jam)",
    corridorGroup: "Malasari",
    elevation: "± 900 - 1.200 mdpl",
    scores: { K1: 4.5, K2: 2.0, K3: 2.5, K4: 3.0 },
    normScores: { K1: 0.9000, K2: 0.4444, K3: 0.5556, K4: 0.6667 },
    thumbnail: "https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=600&q=80",
    description: "Destinasi ekowisata perdesaan terpencil yang menawarkan hamparan terasering persawahan hijau, perkebunan teh Nirmala peninggalan era kolonial, dan canopy trail hutan hujan tropis.",
    recommendation: "Penyusunan rencana induk konektivitas jalan poros Nanggung-Malasari, penyediaan energi surya mandiri, serta pembinaan intensif kelembagaan Pokdarwis dan homestay warga."
  }
];

// Koridor Spasial Kewilayahan Kabupaten Bogor untuk Visualisasi Layer ArcGIS
const SPATIAL_ZONES = [
  {
    name: "Koridor Sentul - Babakan Madang",
    color: "#10b981", // Hijau
    bounds: [
      [-6.565, 106.870],
      [-6.565, 106.940],
      [-6.620, 106.940],
      [-6.620, 106.870]
    ],
    info: "Koridor Akses Cepat Tol Jagorawi (Prioritas Tinggi Pengembangan)"
  },
  {
    name: "Koridor Sukamakmur - Jalur Puncak II",
    color: "#3b82f6", // Biru
    bounds: [
      [-6.600, 106.960],
      [-6.600, 107.030],
      [-6.670, 107.030],
      [-6.670, 106.960]
    ],
    info: "Koridor Lanskap Alam Timur & Wisata Air Terjun (Perlu Peningkatan Jalan)"
  },
  {
    name: "Koridor Pamijahan - Lereng Gunung Salak",
    color: "#f59e0b", // Oranye
    bounds: [
      [-6.670, 106.660],
      [-6.670, 106.740],
      [-6.735, 106.740],
      [-6.735, 106.660]
    ],
    info: "Zona Konservasi & Wisata Petualangan Vulkanik (Pariwisata Terbatas)"
  },
  {
    name: "Koridor Nanggung - Taman Nasional Halimun",
    color: "#ef4444", // Merah
    bounds: [
      [-6.700, 106.470],
      [-6.700, 106.560],
      [-6.780, 106.560],
      [-6.780, 106.470]
    ],
    info: "Zona Pedalaman Ekowisata Berkelanjutan (Prioritas Rintisan Jangka Panjang)"
  }
];
