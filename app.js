/* ==========================================================================
   WAWANCELLCOMP — MAIN APPLICATION SCRIPT (v2.0)
   Domain : wawancellcomp.my.id
   Backend: Firebase Realtime Database + Cloudinary Upload
   Fitur  : Dynamic Sync dari setting.html + Diagnosa Kerusakan Bertingkat
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  get,
  child,
  runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// ==========================================================================
// 1. KONFIGURASI FIREBASE & CLOUDINARY
// ==========================================================================
const firebaseConfig = {
  apiKey: "AIzaSyDdM-1ziZLq2r8P1qpgHM763ke8GUPitvw",
  authDomain: "dasborusaha.firebaseapp.com",
  databaseURL: "https://dasborusaha-default-rtdb.asia-southeast1.firebasedatabase.app",
  projectId: "dasborusaha",
  storageBucket: "dasborusaha.firebasestorage.app",
  messagingSenderId: "427165972600",
  appId: "1:427165972600:web:a0731cbf737717d567558d",
  measurementId: "G-TL37HXZ834"
};

const CLOUDINARY_CONFIG = {
  cloudName: "y2k0oqrl",
  uploadPreset: "photobooth"
};

const DB_ROOT = "wawancellcomp";
const RTDB_TICKETS = `${DB_ROOT}/tickets`;
const DEFAULT_CONTACT_EMAIL = "cs@wawancellcomp.my.id";
const STORE_LOCATION = {
  lat: 2.9689977,
  lng: 99.6861369,
  address: "Jln. Besar Sei Kamah II, Kec. Sei Dadap, Kab. Asahan, Sumatera Utara"
};

// Inisialisasi Firebase
const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

// ==========================================================================
// 2. DATA DEFAULT (Akan otomatis ditimpa jika sudah disetting di setting.html)
// ==========================================================================
let SITE_CONFIG = {
  brandName: "WAWANCELLCOMP",
  brandSub: "REPARASI • CETAK • STUDIO",
  logoUrl: "logo.jpg",
  waNumber: "6282211882667",
  waDisplay: "0822-1188-2667",
  email: DEFAULT_CONTACT_EMAIL,
  address: "Jln. Besar Sei Kamah II, Kec. Sei Dadap, Kab. Asahan, Sumatera Utara",
  hours: "Buka: Senin – Sabtu • 08.00 – 21.00 WIB",
  studioUrl: "https://photobooth.wawancellcomp.my.id",
  heroBadge: "WAWANCELLCOMP • SEI KAMAH II",
  heroTitle: "Presisi dalam perbaikan.<br /><em>Sempurna</em> dalam setiap cetak.",
  heroSubtitle:
    "Pusat solusi teknologi dan kreativitas terpadu: Service PC & Laptop bergaransi, Sparepart Original & Logitech Wireless, Percetakan resolusi tinggi, hingga Studio Foto modern.",
  bookingStatusText: "Menerima Booking"
};

const HERO_MODES = {
  service: {
    themeClass: "theme-service",
    badge: () => SITE_CONFIG.heroBadge,
    title: () => SITE_CONFIG.heroTitle,
    subtitle: () => SITE_CONFIG.heroSubtitle,
    ctaPrimaryText: "Booking & Konsultasi",
    ctaPrimaryHref: "#booking-form-section",
    ctaPrimaryExternal: false,
    ctaSecondaryText: "Lihat Katalog",
    ctaSecondaryHref: "#katalog",
    visualTag: "LAYANAN UNGGULAN 01",
    visualIcon: "cpu",
    visualTitle: "Service PC & Laptop",
    visualDesc:
      "Diagnosa menyeluruh, perbaikan hardware & software, pembersihan cooling, hingga upgrade performa instan.",
    specs: [
      { label: "Estimasi", value: "Transparan" },
      { label: "Konsultasi", value: "Gratis" },
      { label: "Tracking", value: "Real-Time" }
    ]
  },
  sparepart: {
    themeClass: "theme-sparepart",
    badge: () => "SPAREPART & LOGITECH WIRELESS",
    title: () => "Upgrade kecepatan.<br />Kerja <em>tanpa batas kabel.</em>",
    subtitle: () =>
      "Tersedia SSD SATA/NVMe, HDD, RAM Laptop & PC, serta koleksi eksklusif Keyboard & Mouse Wireless merek Logitech untuk produktivitas harian.",
    ctaPrimaryText: "Belanja Sparepart",
    ctaPrimaryHref: "#katalog",
    ctaPrimaryExternal: false,
    ctaSecondaryText: "Konsultasi Upgrade",
    ctaSecondaryHref: "#booking-form-section",
    visualTag: "KOMPONEN & AKSESORIS",
    visualIcon: "keyboard",
    visualTitle: "Sparepart & Logitech",
    visualDesc:
      "Pilihan SSD, HDD, RAM bergaransi, ditambah Keyboard & Mouse Wireless original Logitech yang stabil dan awet.",
    specs: [
      { label: "Storage", value: "SSD & HDD" },
      { label: "Memori", value: "RAM DDR3–5" },
      { label: "Wireless", value: "Logitech" }
    ]
  },
  percetakan: {
    themeClass: "theme-percetakan",
    badge: () => "PERCETAKAN RESOLUSI TINGGI",
    title: () => "Warna tajam.<br />Detail <em>rapi & berkelas.</em>",
    subtitle: () =>
      "Cetak dokumen, spanduk, banner, pas foto/foto keluarga, hingga sertifikat dan piagam. Unggah file desain Anda langsung dari rumah.",
    ctaPrimaryText: "Upload & Order Cetak",
    ctaPrimaryHref: "#booking-form-section",
    ctaPrimaryExternal: false,
    ctaSecondaryText: "Daftar Harga Cetak",
    ctaSecondaryHref: "#katalog",
    visualTag: "LAYANAN UNGGULAN 02",
    visualIcon: "printer",
    visualTitle: "Percetakan Lengkap",
    visualDesc:
      "Mendukung cetak dokumen cepat, spanduk/banner tahan cuaca, cetak foto glossy, serta sertifikat kertas premium.",
    specs: [
      { label: "Format", value: "Dokumen–Banner" },
      { label: "Upload", value: "Online" },
      { label: "Hasil", value: "High-Res" }
    ]
  },
  studio: {
    themeClass: "theme-studio",
    badge: () => "STUDIO FOTO & PHOTOBOOTH",
    title: () => "Abadikan momen.<br /><em>Ekspresikan gaya Anda.</em>",
    subtitle: () =>
      `Pesan sesi Studio Foto & Photobooth secara praktis melalui portal khusus kami di ${SITE_CONFIG.studioUrl.replace(/^https?:\/\//, "")}.`,
    ctaPrimaryText: "Buka Studio Photobooth",
    ctaPrimaryHref: () => SITE_CONFIG.studioUrl,
    ctaPrimaryExternal: true,
    ctaSecondaryText: "Info Lokasi Toko",
    ctaSecondaryHref: "#kontak",
    visualTag: "LAYANAN UNGGULAN 03",
    visualIcon: "aperture",
    visualTitle: "Studio Foto",
    visualDesc:
      "Portal resmi reservasi sesi foto, pilihan frame kreatif, dan akses galeri digital langsung di Studio Foto WAWANCELLCOMP.",
    specs: [
      { label: "Portal", value: "Photobooth" },
      { label: "Cetak", value: "Instan" },
      { label: "Akses", value: "Online 24/7" }
    ]
  }
};

let CATALOG_ITEMS = [
  {
    id: "srv-install",
    category: "service",
    categoryLabel: "Service PC/Laptop",
    brand: "Bergaransi",
    icon: "laptop",
    name: "Instal Ulang OS & Aplikasi Kerja",
    desc: "Windows bersih, driver lengkap, Office, antivirus & optimasi performa.",
    price: 75000,
    unit: "/ unit",
    active: true
  },
  {
    id: "srv-cleaning",
    category: "service",
    categoryLabel: "Service PC/Laptop",
    brand: "Perawatan",
    icon: "fan",
    name: "Cleaning Cooling & Ganti Thermal Paste",
    desc: "Atasi laptop cepat panas, kipas berisik, dan penurunan performa.",
    price: 85000,
    unit: "/ unit",
    active: true
  },
  {
    id: "srv-diagnosa",
    category: "service",
    categoryLabel: "Service PC/Laptop",
    brand: "Hardware",
    icon: "wrench",
    name: "Jasa Ganti LCD / keyboard",
    desc: "Jasa penggantian LCD atau keyboard laptop dengan pengecekan dan pemasangan.",
    price: 100000,
    unit: "mulai dari",
    active: true
  },
  {
    id: "srv-recovery",
    category: "service",
    categoryLabel: "Service PC/Laptop",
    brand: "Data Aman",
    icon: "hard-drive-download",
    name: "Backup & Recovery Data",
    desc: "Penyelamatan dokumen penting dari laptop bermasalah atau gagal booting.",
    price: 90000,
    unit: "mulai dari",
    active: true
  },
  {
    id: "sp-ssd-256",
    category: "sparepart",
    categoryLabel: "Sparepart",
    brand: "Upgrade Cepat",
    icon: "hard-drive",
    name: "SSD 256GB (SATA / NVMe)",
    desc: "SSD 256GB untuk upgrade penyimpanan dan performa laptop atau PC.",
    price: 1000000,
    unit: "/ pcs",
    active: true
  },
  {
    id: "sp-hdd-1tb",
    category: "sparepart",
    categoryLabel: "Sparepart",
    brand: "Storage Besar",
    icon: "database",
    name: "HDD 1TB Internal / Eksternal",
    desc: "Penyimpanan 1TB untuk file kerja, foto, video, dan arsip.",
    price: 900000,
    unit: "/ pcs",
    active: true
  },
  {
    id: "sp-ram-8gb",
    category: "sparepart",
    categoryLabel: "Sparepart",
    brand: "Multitasking",
    icon: "memory-stick",
    name: "RAM 8GB",
    desc: "Modul RAM 8GB untuk menambah kapasitas memori laptop atau PC.",
    price: 350000,
    unit: "/ keping",
    active: true
  },
  {
    id: "sp-logitech-combo",
    category: "sparepart",
    categoryLabel: "Sparepart Wireless",
    brand: "Logitech",
    icon: "keyboard",
    name: "Logitech Wireless Keyboard & Mouse Combo",
    desc: "Paket Keyboard + Mouse nirkabel 2.4GHz original Logitech, plug & play.",
    price: 380000,
    unit: "/ set",
    active: true
  },
  {
    id: "sp-logitech-mouse",
    category: "sparepart",
    categoryLabel: "Sparepart",
    brand: "Rakit PC",
    icon: "computer",
    name: "Rakit PC",
    desc: "Layanan rakit PC sesuai kebutuhan kerja, belajar, desain, dan gaming.",
    price: 4500000,
    unit: "/ unit",
    active: true
  },
  {
    id: "prt-dokumen",
    category: "percetakan",
    categoryLabel: "Percetakan",
    brand: "Cepat & Rapi",
    icon: "file-text",
    name: "Cetak Dokumen & Skripsi (Paket 50 Lbr)",
    desc: "Print HVS A4/F4 hitam-putih atau warna, hasil tajam + opsi jilid rapi.",
    price: 25000,
    unit: "/ paket",
    active: true
  },
  {
    id: "prt-spanduk",
    category: "percetakan",
    categoryLabel: "Percetakan",
    brand: "Outdoor",
    icon: "flag",
    name: "Cetak Spanduk Flexi High-Res",
    desc: "Bahan flexi kuat tahan cuaca lengkap dengan finishing mata ayam.",
    price: 30000,
    unit: "/ meter",
    active: true
  },
  {
    id: "prt-banner",
    category: "percetakan",
    categoryLabel: "Percetakan",
    brand: "Display Promo",
    icon: "panel-top",
    name: "Cetak Banner / X-Banner (60×160 cm)",
    desc: "Lengkap cetak resolusi tinggi + rangka penyangga siap pajang.",
    price: 95000,
    unit: "/ set",
    active: true
  },
  {
    id: "prt-foto",
    category: "percetakan",
    categoryLabel: "Percetakan",
    brand: "Glossy / Silky",
    icon: "image",
    name: "Paket Cetak Foto (Pas Foto / 4R / 10R)",
    desc: "Kertas foto premium anti luntur dengan warna kulit natural.",
    price: 20000,
    unit: "/ paket",
    active: true
  },
  {
    id: "prt-sertifikat",
    category: "percetakan",
    categoryLabel: "Percetakan",
    brand: "Kertas Tebal",
    icon: "award",
    name: "Cetak Sertifikat / Piagam (10 Lembar)",
    desc: "Art Carton / Linen 230–260gsm ukuran A4, cocok untuk event & lembaga.",
    price: 45000,
    unit: "/ 10 lbr",
    active: true
  }
];

let BUNDLES = [
  {
    id: "bnd-ngebut",
    featured: true,
    badge: "PALING POPULER",
    title: "Paket Laptop Lawas Jadi Ngebut",
    desc: "Upgrade dan perawatan untuk membantu laptop lawas kembali responsif.",
    items: [
      "SSD 128GB Original + RAM DDR3 8GB",
      "Instal Ulang OS & Aplikasi Kerja",
      "Cleaning Kipas & Ganti Thermal Paste"
    ],
    oldPrice: 1000000,
    price: 1000000
  },
  {
    id: "bnd-workstation",
    featured: false,
    badge: "PRODUKTIVITAS",
    title: "Paket Kerja Maksimal",
    desc: "Penyimpanan eksternal, pengecekan perangkat, dan cloud storage untuk kerja.",
    items: [
      "Hardisk Eksternal 1 TB",
      "Cek Kesehatan Sistem dan perangkat",
      "Aplikasi penyimpanan cloud 1 TB"
    ],
    oldPrice: 1000000,
    price: 1000000
  },
  {
    id: "bnd-event",
    featured: false,
    badge: "PHOTOBOOTH",
    title: "Paket Event Photobooth",
    desc: "Paket photobooth praktis untuk memeriahkan acara dan mengabadikan momen.",
    items: [
      "1 Set X-Banner 60×160 cm",
      "40 Lembar Foto Strip",
      "Durasi 1 Jam",
      "Free Sewa Backdrop + Aksesoris"
    ],
    oldPrice: 450000,
    price: 450000
  }
];

let activeDiscountBundle = null;
let activeDiscountTrigger = null;
let bundleDiscountRequestId = 0;
let pendingBundleDiscountReminder = null;

const LEGACY_BUNDLE_REPLACEMENTS = {
  "bnd-ngebut": {
    legacyTitle: "Paket Laptop Ngebut",
    replacement: BUNDLES[0]
  },
  "bnd-workstation": {
    legacyTitle: "Paket Kerja Logitech",
    replacement: BUNDLES[1]
  },
  "bnd-event": {
    legacyTitle: "Paket Cetak Event Lengkap",
    replacement: BUNDLES[2]
  }
};

function migrateLegacyBundles(bundles) {
  return bundles.map((bundle) => {
    const migration = LEGACY_BUNDLE_REPLACEMENTS[bundle?.id];
    return migration?.legacyTitle === bundle?.title
      ? { ...bundle, ...migration.replacement }
      : bundle;
  });
}

const LEGACY_CATALOG_TITLES = {
  "srv-diagnosa": "Perbaikan Hardware / Ganti LCD & Keyboard",
  "sp-ssd-256": "SSD 256GB (SATA / NVMe)",
  "sp-hdd-1tb": "HDD 1TB Internal / Eksternal",
  "sp-ram-8gb": "RAM 8GB DDR4 Laptop / PC",
  "sp-logitech-combo": "Logitech Wireless Keyboard & Mouse Combo",
  "sp-logitech-mouse": "Logitech Wireless Mouse M170 / M185"
};

function migrateLegacyCatalog(items) {
  const defaultsById = new Map(CATALOG_ITEMS.map((item) => [item.id, item]));
  return items.map((item) => {
    const replacement = defaultsById.get(item?.id);
    return LEGACY_CATALOG_TITLES[item?.id] === item?.name && replacement
      ? { ...item, ...replacement }
      : item;
  });
}

let TESTIMONIALS = [
  {
    name: "Rizal Pratama",
    service: "Upgrade SSD & Service Laptop",
    rating: 5,
    text: "Laptop kerja saya awalnya lemot parah. Setelah konsultasi dan upgrade SSD + instal ulang di sini, langsung ngebut dan dikasih tahu progresnya jelas."
  },
  {
    name: "Siti Rahmawati",
    service: "Percetakan Spanduk & Sertifikat",
    rating: 5,
    text: "Pesan spanduk kegiatan dan sertifikat peserta sekaligus. Hasil cetaknya tajam, potongan rapi, dan selesai tepat waktu sebelum hari-H."
  },
  {
    name: "Hendra Gunawan",
    service: "Sparepart Logitech & Cetak Foto",
    rating: 5,
    text: "Beli paket keyboard & mouse wireless Logitech di sini barangnya original, sekalian cetak foto keluarga. Layanan ramah dan lengkap dalam satu tempat."
  }
];

let FAQ_DATA = [
  {
    q: "Apakah bisa konsultasi kerusakan laptop sebelum dibawa ke toko?",
    a: "Bisa. Gunakan form Booking & Konsultasi di website ini, tuliskan keluhan dan unggah foto kerusakan (opsional), atau hubungi langsung WhatsApp kami."
  },
  {
    q: "Sparepart dan aksesoris wireless apa saja yang tersedia?",
    a: "Kami menyediakan SSD (SATA/NVMe), HDD, RAM Laptop & PC, serta Keyboard dan Mouse Wireless original merek Logitech."
  },
  {
    q: "Format file apa yang bisa dikirim untuk order percetakan?",
    a: "Anda bisa mengunggah file JPG, PNG, maupun PDF langsung melalui form Order Percetakan. Untuk spanduk/banner berukuran besar, Anda juga bisa mengirimkan tautan Google Drive di kolom catatan."
  },
  {
    q: "Bagaimana cara memesan layanan Studio Foto atau Photobooth?",
    a: "Klik menu Studio Foto di navigasi atas atau seksi Studio Foto—Anda akan langsung diarahkan ke portal khusus kami di photobooth.wawancellcomp.my.id."
  },
  {
    q: "Bagaimana cara mengecek status servis atau pesanan cetak saya?",
    a: "Setelah mengirim form atau checkout, Anda akan menerima kode tiket singkat (contoh: A1234). Klik tombol 'Lacak Order' di bagian atas website dan masukkan kode tiket Anda."
  }
];

const BOOKING_CATEGORY_OPTIONS = {
  service: [
    "Laptop / PC Lemot (Upgrade SSD / RAM)",
    "Instal Ulang Windows & Aplikasi",
    "Mati Total / Tidak Bisa Nyala",
    "Layar LCD / Keyboard / Baterai Bermasalah",
    "Cleaning Cooling & Overheat",
    "Konsultasi Kerusakan & Estimasi Biaya"
  ],
  percetakan: [
    "Cetak Dokumen / Skripsi / Jilid",
    "Cetak Spanduk (Outdoor)",
    "Cetak Banner / X-Banner",
    "Cetak Foto (Pas Foto / 4R / 10R)",
    "Cetak Sertifikat / Piagam",
    "Order Percetakan Custom"
  ]
};

// ==========================================================================
// 3. PANDUAN CEPAT: DIAGNOSA MASALAH UMUM (RINGAN -> SEDANG -> BERAT)
// ==========================================================================
const DIAGNOSTIC_TOPICS = [
  {
    id: "lemot_hang",
    icon: "gauge",
    title: "Laptop / PC Sangat Lambat, Hang, atau Blue Screen",
    shortDesc: "Booting lama, aplikasi not responding, atau Windows sering error."
  },
  {
    id: "panas_mati",
    icon: "flame",
    title: "Cepat Panas, Kipas Berisik, atau Mati Sendiri",
    shortDesc: "Suhu bodi panas, kipas berdengung kencang, mati mendadak saat dipakai."
  },
  {
    id: "layar_lcd",
    icon: "monitor-off",
    title: "Layar Gelap, Bergaris, Berkedip, atau Pecah",
    shortDesc: "Mesin menyala tetapi layar hitam, ada garis vertikal/horizontal, atau retak."
  },
  {
    id: "mati_total",
    icon: "power-off",
    title: "Mati Total atau Tidak Mau Mengisi Daya (Charging)",
    shortDesc: "Tombol power ditekan tidak merespons atau indikator charger mati."
  },
  {
    id: "input_aksesoris",
    icon: "keyboard",
    title: "Keyboard Mengetik Sendiri, Tombol Mati, atau Touchpad Error",
    shortDesc: "Sebagian tombol tidak berfungsi, kursor bergerak sendiri, atau butuh wireless."
  },
  {
    id: "cetak_studio",
    icon: "printer",
    title: "Kebutuhan Percetakan & Studio Foto / Photobooth",
    shortDesc: "Cetak dokumen, spanduk, banner, foto, sertifikat, atau booking studio foto."
  }
];

const DIAGNOSTIC_DETAILS = {
  lemot_hang: {
    tag: "DIAGNOSA PERFORMA & SISTEM",
    title: "Laptop / PC Lambat, Hang, atau Sering Blue Screen",
    summary:
      "Berikut perkiraan tingkat kerusakan mulai dari ringan hingga berat beserta estimasi penanganan di WAWANCELLCOMP:",
    levels: [
      {
        severity: "ringan",
        label: "Kerusakan Ringan",
        cause:
          "File sampah menumpuk, virus/malware, aplikasi startup terlalu banyak, atau sistem Windows & driver korup.",
        handling:
          "Optimasi sistem, pembersihan virus, atau Instal Ulang Windows + Driver + Aplikasi Kerja (data aman di-backup terlebih dahulu).",
        eta: "1 – 3 Jam • Est. mulai Rp 75.000"
      },
      {
        severity: "sedang",
        label: "Kerusakan Sedang",
        cause:
          "Hardisk (HDD) lama sudah melemah/bad sector (Disk 100%) atau kapasitas RAM terlalu kecil untuk aplikasi modern.",
        handling:
          "Upgrade ke SSD 256GB/512GB + cloning/instal bersih dan/atau penambahan RAM 8GB agar kecepatan naik hingga 5× lipat.",
        eta: "2 – 5 Jam • Est. Rp 340.000 – Rp 465.000"
      },
      {
        severity: "berat",
        label: "Kerusakan Berat",
        cause:
          "Storage rusak parah sehingga gagal terbaca (butuh recovery khusus), atau kerusakan jalur chipset/memori pada motherboard.",
        handling:
          "Proses recovery data khusus di workshop & pemeriksaan mendalam rangkaian motherboard dengan persetujuan biaya sebelum pengerjaan.",
        eta: "1 – 4 Hari Kerja • Cek Fisik Gratis"
      }
    ],
    bookingNote: "Keluhan: Laptop/PC sangat lambat / hang / blue screen. Mohon dicek tingkat kerusakannya.",
    recommendedBundleId: "bnd-ngebut",
    recommendedFilter: "sparepart"
  },

  panas_mati: {
    tag: "DIAGNOSA SUHU & PENDINGIN",
    title: "Perangkat Cepat Panas (Overheat) atau Mati Mendadak",
    summary:
      "Panas berlebih yang dibiarkan dapat merembet ke kerusakan prosesor atau motherboard. Ini perkiraan kondisi dan penanganannya:",
    levels: [
      {
        severity: "ringan",
        label: "Kerusakan Ringan",
        cause:
          "Ventilasi udara tersumbat debu tebal dan thermal paste prosesor sudah mengering sehingga panas tidak tersalurkan.",
        handling:
          "Bongkar menyeluruh, pembersihan debu heatsink/kipas (deep cleaning), dan penggantian thermal paste kualitas tinggi.",
        eta: "1 – 2 Jam • Est. Rp 85.000"
      },
      {
        severity: "sedang",
        label: "Kerusakan Sedang",
        cause:
          "Motor kipas (fan cooling) aus/macet total, atau sensor suhu/baterai sudah drop sehingga daya terputus saat beban berat.",
        handling:
          "Penggantian kipas cooling baru atau penggantian baterai yang sesuai tipe laptop disertai uji kestabilan suhu.",
        eta: "1 – 2 Hari • Tergantung tipe unit"
      },
      {
        severity: "berat",
        label: "Kerusakan Berat",
        cause:
          "Overheat kronis mengakibatkan chip VGA/GPU atau komponen VRM/IC Power pada motherboard melemah atau short.",
        handling:
          "Perbaikan komponen SMD/IC motherboard oleh teknisi hardware setelah diagnosa alat ukur dan konfirmasi estimasi biaya.",
        eta: "2 – 5 Hari Kerja • Cek Fisik Gratis"
      }
    ],
    bookingNote: "Keluhan: Laptop/PC cepat panas, kipas berisik, atau sering mati sendiri.",
    recommendedBundleId: null,
    recommendedFilter: "service"
  },

  layar_lcd: {
    tag: "DIAGNOSA DISPLAY & LAYAR",
    title: "Layar Gelap, Bergaris, Berkedip, atau Retak",
    summary:
      "Layar bermasalah tidak selalu harus ganti panel baru. Teknisi kami selalu mengecek dari kemungkinan paling ringan terlebih dahulu:",
    levels: [
      {
        severity: "ringan",
        label: "Kerusakan Ringan",
        cause:
          "Driver grafis (VGA) error setelah update Windows, pengaturan display keliru, atau RAM kotor/longgar sehingga layar tidak tampil.",
        handling:
          "Reset CMOS/RAM, pembersihan pin memori, dan instal ulang driver VGA tanpa perlu penggantian sparepart.",
        eta: "1 – 2 Jam • Est. Rp 50.000 – Rp 85.000"
      },
      {
        severity: "sedang",
        label: "Kerusakan Sedang",
        cause:
          "Kabel fleksibel LCD longgar/terjepit di engsel (layar berkedip saat buka-tutup) atau engsel casing mulai patah.",
        handling:
          "Perbaikan/penggantian kabel fleksibel LCD dan perapian dudukan engsel agar aman dibuka-tutup kembali.",
        eta: "1 – 2 Hari • Est. mulai Rp 150.000"
      },
      {
        severity: "berat",
        label: "Kerusakan Berat",
        cause:
          "Panel LCD pecah, bergaris permanen, bercak hitam (dead pixel), atau jalur backlight / chip GPU pada motherboard rusak.",
        handling:
          "Penggantian panel LCD/LED baru bergaransi (HD/Full HD IPS) atau perbaikan rangkaian backlight motherboard.",
        eta: "1 – 3 Hari Kerja • Cek Tipe Panel"
      }
    ],
    bookingNote: "Keluhan: Layar laptop/monitor gelap, bergaris, berkedip, atau pecah.",
    recommendedBundleId: null,
    recommendedFilter: "service"
  },

  mati_total: {
    tag: "DIAGNOSA POWER & MOTHERBOARD",
    title: "Laptop / PC Mati Total atau Tidak Bisa Di-Charge",
    summary:
      "Gejala mati total memiliki rentang penyebab luas. Hindari menyalakan paksa berulang kali (terutama jika terkena air):",
    levels: [
      {
        severity: "ringan",
        label: "Kerusakan Ringan",
        cause:
          "Muatan listrik statis menumpuk, adaptor/charger putus kabel, atau tombol power / baterai perlu reset daya.",
        handling:
          "Uji tegangan adaptor, hard reset jalur daya/CMOS, serta pengecekan arus masuk secara transparan di depan pelanggan.",
        eta: "30 Menit – 2 Jam • Mulai Rp 50.000"
      },
      {
        severity: "sedang",
        label: "Kerusakan Sedang",
        cause:
          "Adaptor charger rusak permanen, soket DC-In/port charger longgar, baterai rusak/kembung, atau Power Supply (PSU) PC mati.",
        handling:
          "Penggantian adaptor charger, penggantian baterai/PSU PC, atau soldering ulang port DC-In yang kendur.",
        eta: "1 Hari Kerja • Konfirmasi harga awal"
      },
      {
        severity: "berat",
        label: "Kerusakan Berat",
        cause:
          "Short (konslet) pada jalur 3V/5V/19V motherboard, IC Charging/IC Power terbakar, atau korosi parah akibat tumpahan cairan.",
        handling:
          "Pembersihan korosi ultrasonik, pelacakan short dengan skematik, serta penggantian komponen IC/MOSFET motherboard.",
        eta: "2 – 6 Hari Kerja • Cek Fisik Gratis"
      }
    ],
    bookingNote: "Keluhan: Perangkat mati total / tidak mau mengisi daya. Mohon dicek kerusakan daya/motherboard.",
    recommendedBundleId: null,
    recommendedFilter: "service"
  },

  input_aksesoris: {
    tag: "DIAGNOSA INPUT & AKSESORIS",
    title: "Keyboard Mengetik Sendiri, Tombol Mati, atau Touchpad Error",
    summary:
      "Gangguan input sangat menghambat pekerjaan. Berikut perkiraan tingkat kerusakan serta opsi solusi cepat maupun permanen:",
    levels: [
      {
        severity: "ringan",
        label: "Kerusakan Ringan",
        cause:
          "Kotoran/debu menyelip di bawah tombol, driver touchpad/keyboard error, atau fleksibel keyboard sedikit bergeser.",
        handling:
          "Pembersihan tombol, pembaruan driver input, dan pemasangan ulang konektor fleksibel ke motherboard.",
        eta: "1 – 2 Jam • Est. Rp 50.000 – Rp 75.000"
      },
      {
        severity: "sedang",
        label: "Kerusakan Sedang",
        cause:
          "Jalur membran keyboard internal konslet (mengetik sendiri/sebagian mati) atau mouse/keyboard lama sudah rusak.",
        handling:
          "Penggantian keyboard internal baru, ATAU solusi praktis bebas kabel dengan Logitech Wireless Keyboard & Mouse Original (ready stock).",
        eta: "Langsung Siap / 1 Hari • Logitech mulai Rp 135.000"
      },
      {
        severity: "berat",
        label: "Kerusakan Berat",
        cause:
          "Tumpahan cairan merembes melewati keyboard hingga mengenai IC KBC (Keyboard Controller) atau port USB pada motherboard.",
        handling:
          "Pembersihan motherboard, perbaikan/penggantian IC KBC, serta penggantian unit keyboard internal baru.",
        eta: "2 – 4 Hari Kerja • Cek Fisik Gratis"
      }
    ],
    bookingNote: "Keluhan: Keyboard/touchpad bermasalah atau ingin konsultasi penggantian/aksesoris Logitech Wireless.",
    recommendedBundleId: "bnd-workstation",
    recommendedFilter: "sparepart"
  },

  cetak_studio: {
    tag: "LAYANAN PERCETAKAN & STUDIO FOTO",
    title: "Solusi Cepat Percetakan & Studio Foto WAWANCELLCOMP",
    summary:
      "Selain reparasi & sparepart, kami menangani seluruh kebutuhan cetak harian, acara, hingga dokumentasi studio foto:",
    levels: [
      {
        severity: "ringan",
        label: "Cetak Harian & Cepat",
        cause: "Dokumen kantor, tugas, skripsi, jilid rapi, serta cetak pas foto / foto keluarga (2R–10R).",
        handling:
          "Kirim file PDF/JPG langsung via Form Order Percetakan di website ini — tanpa antre panjang, tinggal ambil saat selesai.",
        eta: "Bisa Ditunggu / Hari Sama • Mulai Rp 20.000"
      },
      {
        severity: "sedang",
        label: "Cetak Event & Promosi",
        cause: "Spanduk Flexi outdoor, X-Banner 60×160cm, hingga Sertifikat & Piagam kertas tebal (Art Carton/Linen).",
        handling:
          "Tersedia cetak satuan maupun Paket Cetak Event Lengkap (Spanduk + Banner + Sertifikat) dengan warna tajam resolusi tinggi.",
        eta: "1 Hari Kerja • Paket Hemat Rp 235.000"
      },
      {
        severity: "berat",
        label: "Studio Foto & Photobooth",
        cause: "Sesi foto studio personal, keluarga, wisuda, grup, atau sewa/booking Photobooth cetak instan.",
        handling:
          "Akses portal khusus Studio Foto kami di photobooth.wawancellcomp.my.id untuk melihat paket, jadwal, dan galeri.",
        eta: "Booking Online 24/7 • Portal Resmi"
      }
    ],
    isNonService: true,
    bookingNote: "Kebutuhan Percetakan: Mohon informasi estimasi cetak dokumen/spanduk/banner/foto/sertifikat.",
    recommendedBundleId: "bnd-event",
    recommendedFilter: "percetakan"
  }
};

// ==========================================================================
// 4. STATE APLIKASI & UTILITAS
// ==========================================================================
let cart = JSON.parse(localStorage.getItem("wwn_cart_v1") || "[]");
let activeCatalogFilter = "all";
let uploadedAttachment = null;
let activeFocusTrap = null;

const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function escapeHTML(str = "") {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function haversineDistanceKm(origin, destination) {
  const toRadians = (degrees) => degrees * Math.PI / 180;
  const earthRadiusKm = 6371;
  const latDifference = toRadians(destination.lat - origin.lat);
  const lngDifference = toRadians(destination.lng - origin.lng);
  const lat1 = toRadians(origin.lat);
  const lat2 = toRadians(destination.lat);
  const a =
    Math.sin(latDifference / 2) * Math.sin(latDifference / 2) +
    Math.cos(lat1) * Math.cos(lat2) *
    Math.sin(lngDifference / 2) * Math.sin(lngDifference / 2);
  return earthRadiusKm * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

function generateTicketCode() {
  const letter = String.fromCharCode(65 + Math.floor(Math.random() * 26));
  const digits = String(Math.floor(Math.random() * 10000)).padStart(4, "0");
  return `${letter}${digits}`;
}

async function saveTicket(payload) {
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const ticketCode = generateTicketCode();
    const result = await runTransaction(
      ref(db, `${RTDB_TICKETS}/${ticketCode}`),
      (existingTicket) => existingTicket === null
        ? { ...payload, ticketCode }
        : undefined,
      { applyLocally: false }
    );
    if (result.committed) return result.snapshot.val();
  }
  throw new Error("Unable to reserve a unique ticket code after 5 attempts.");
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
}

function isValidIndonesianPhone(phone) {
  const input = String(phone || "").trim();
  if (!/^[+0-9\s()-]+$/.test(input)) return false;
  let digits = normalizePhone(phone);
  if (digits.startsWith("62")) digits = digits.slice(2);
  else if (digits.startsWith("0")) digits = digits.slice(1);
  return /^8[1-9]\d{7,10}$/.test(digits);
}

function isValidCustomerName(name) {
  const value = String(name || "").trim();
  return value.length >= 2 && value.length <= 100 && !/[^\p{L}\p{M}\s.'’\-]/u.test(value);
}

function getIndonesianToday() {
  const now = new Date();
  const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

function isAllowedAttachment(file) {
  if (!file) return true;
  const extension = file.name.split(".").pop()?.toLowerCase();
  return (
    (file.type === "image/jpeg" && ["jpg", "jpeg"].includes(extension)) ||
    (file.type === "image/png" && extension === "png") ||
    (file.type === "application/pdf" && extension === "pdf")
  );
}

function isValidAttachment(file) {
  return isAllowedAttachment(file) && file.size > 0 && file.size <= 10 * 1024 * 1024;
}

function activateFocusTrap(container, returnFocus, focusSelector, close) {
  container.inert = false;
  container.setAttribute("aria-hidden", "false");
  activeFocusTrap = { container, returnFocus, close };
  (container.querySelector(focusSelector) || container).focus();
}

function releaseFocusTrap(container, restoreFocus = true) {
  if (activeFocusTrap?.container !== container) return;
  const { returnFocus } = activeFocusTrap;
  activeFocusTrap = null;
  container.setAttribute("aria-hidden", "true");
  container.inert = true;
  if (restoreFocus && returnFocus?.isConnected && !returnFocus.closest("[inert], .hidden")) {
    returnFocus.focus();
  }
}

function getFocusableElements(container) {
  return [...container.querySelectorAll(
    'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
  )].filter((element) => element.getClientRects().length > 0);
}

function openAccessibleModal(id, trigger, focusSelector) {
  const modal = $(`#${id}`);
  const focusScope = modal?.querySelector(".modal-box");
  if (!modal || !focusScope) return;
  modal.classList.remove("hidden");
  modal.setAttribute("aria-hidden", "false");
  activateFocusTrap(focusScope, trigger, focusSelector, () => closeAccessibleModal(id));
}

function closeAccessibleModal(id, restoreFocus = true) {
  const modal = $(`#${id}`);
  const focusScope = modal?.querySelector(".modal-box");
  if (!modal || !focusScope) return;
  const shouldShowBundleReminder = id === "bundleDiscountModal" && activeDiscountBundle;
  if (id === "bundleDiscountModal") {
    if (shouldShowBundleReminder) {
      pendingBundleDiscountReminder = {
        bundle: activeDiscountBundle,
        trigger: activeDiscountTrigger
      };
    }
    activeDiscountBundle = null;
    activeDiscountTrigger = null;
    bundleDiscountRequestId += 1;
  } else if (id === "bundleDiscountReminderModal") {
    pendingBundleDiscountReminder = null;
  }
  modal.classList.add("hidden");
  modal.setAttribute("aria-hidden", "true");
  releaseFocusTrap(focusScope, restoreFocus);
  if (shouldShowBundleReminder) showBundleDiscountReminder();
}

function initKeyboardAccessibility() {
  document.addEventListener("keydown", (event) => {
    if (activeFocusTrap && event.key === "Escape") {
      event.preventDefault();
      activeFocusTrap.close();
      return;
    }

    if (event.key === "Escape" && $("#mobileMenu")?.classList.contains("open")) {
      const menuButton = $("#mobileMenuBtn");
      $("#mobileMenu").classList.remove("open");
      $("#mobileMenu").setAttribute("aria-hidden", "true");
      menuButton.setAttribute("aria-expanded", "false");
      menuButton.setAttribute("aria-label", "Buka menu navigasi");
      menuButton.focus();
      return;
    }

    if (!activeFocusTrap || event.key !== "Tab") return;
    const focusable = getFocusableElements(activeFocusTrap.container);
    if (!focusable.length) {
      event.preventDefault();
      activeFocusTrap.container.focus();
      return;
    }
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && (document.activeElement === first || document.activeElement === activeFocusTrap.container)) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  });

  document.addEventListener("focusin", (event) => {
    if (!activeFocusTrap || activeFocusTrap.container.contains(event.target)) return;
    const firstFocusable = getFocusableElements(activeFocusTrap.container)[0];
    (firstFocusable || activeFocusTrap.container).focus();
  });
}

function refreshIcons() {
  if (window.lucide) {
    window.lucide.createIcons();
  }
}

function showToast(message, type = "info") {
  const container = $("#toastContainer");
  if (!container) return;
  const el = document.createElement("div");
  el.className = `toast ${type === "success" ? "toast-success" : type === "error" ? "toast-error" : ""}`;
  el.textContent = message;
  container.appendChild(el);
  setTimeout(() => {
    el.style.opacity = "0";
    el.style.transform = "translateY(10px)";
    el.style.transition = "all 0.25s ease";
    setTimeout(() => el.remove(), 260);
  }, 3400);
}

function formatDateID(isoString) {
  if (!isoString) return "-";
  try {
    const locale = document.documentElement.lang === "en" ? "en-US" : "id-ID";
    return new Date(isoString).toLocaleString(locale, {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit"
    });
  } catch {
    return isoString;
  }
}

// Inject gaya tambahan untuk kartu diagnosa Ringan / Sedang / Berat di Panduan Cepat
function injectDiagnosticStyles() {
  if (document.getElementById("wwn-diag-styles")) return;
  const style = document.createElement("style");
  style.id = "wwn-diag-styles";
  style.textContent = `
    .diag-topic-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 14px;
    }
    .diag-topic-btn {
      text-align: left;
      padding: 18px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.04);
      border: 1px solid rgba(255, 255, 255, 0.1);
      color: #f3f4f6;
      display: flex;
      align-items: flex-start;
      gap: 14px;
      transition: all 0.25s ease;
    }
    .diag-topic-btn:hover {
      border-color: #c9a45c;
      background: rgba(201, 164, 92, 0.1);
      transform: translateY(-2px);
    }
    .diag-topic-icon {
      width: 42px;
      height: 42px;
      border-radius: 12px;
      background: rgba(201, 164, 92, 0.15);
      border: 1px solid rgba(201, 164, 92, 0.35);
      color: #e2c588;
      display: grid;
      place-items: center;
      flex-shrink: 0;
    }
    .diag-topic-icon svg { width: 20px; height: 20px; }
    .diag-topic-text strong { display: block; font-size: 0.94rem; color: #fff; margin-bottom: 4px; line-height: 1.35; }
    .diag-topic-text span { display: block; font-size: 0.8rem; color: #a2adbd; line-height: 1.45; }

    .diag-result-head { text-align: left; margin-bottom: 22px; }
    .diag-result-head h3 { font-family: 'Cormorant Garamond', Georgia, serif; font-size: 1.95rem; color: #fff; line-height: 1.15; margin-bottom: 8px; }
    .diag-result-head p { font-size: 0.9rem; color: #a2adbd; }

    .diag-levels-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 14px;
      margin-bottom: 22px;
      text-align: left;
    }
    .diag-level-card {
      padding: 18px;
      border-radius: 16px;
      background: rgba(255, 255, 255, 0.035);
      border: 1px solid rgba(255, 255, 255, 0.1);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
      gap: 12px;
    }
    .diag-level-card.lvl-ringan { border-top: 3px solid #22c55e; }
    .diag-level-card.lvl-sedang { border-top: 3px solid #f59e0b; }
    .diag-level-card.lvl-berat { border-top: 3px solid #ef4444; }

    .diag-lvl-pill {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.72rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      padding: 4px 10px;
      border-radius: 999px;
      width: fit-content;
    }
    .lvl-ringan .diag-lvl-pill { background: rgba(34, 197, 94, 0.16); color: #4ade80; }
    .lvl-sedang .diag-lvl-pill { background: rgba(245, 158, 11, 0.16); color: #fbbf24; }
    .lvl-berat .diag-lvl-pill { background: rgba(239, 68, 68, 0.16); color: #f87171; }

    .diag-block-label {
      display: block;
      font-size: 0.7rem;
      text-transform: uppercase;
      letter-spacing: 0.12em;
      color: #e2c588;
      margin-bottom: 4px;
      font-weight: 700;
    }
    .diag-block-text {
      font-size: 0.83rem;
      color: rgba(243, 244, 246, 0.88);
      line-height: 1.5;
    }
    .diag-eta-bar {
      padding-top: 10px;
      border-top: 1px solid rgba(255, 255, 255, 0.09);
      font-size: 0.78rem;
      font-weight: 600;
      color: #e2c588;
    }
    .diag-disclaimer {
      font-size: 0.78rem;
      color: #a2adbd;
      background: rgba(201, 164, 92, 0.08);
      border: 1px solid rgba(201, 164, 92, 0.25);
      padding: 10px 14px;
      border-radius: 10px;
      margin-bottom: 20px;
      text-align: left;
    }
    .diag-actions-row {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      justify-content: flex-start;
    }
    @media (max-width: 860px) {
      .diag-levels-grid { grid-template-columns: 1fr; }
    }
    @media (max-width: 640px) {
      .diag-topic-grid { grid-template-columns: 1fr; }
    }
  `;
  document.head.appendChild(style);
}

// ==========================================================================
// 5. SINKRONISASI DATA LIVE DARI FIREBASE (SETTING.HTML)
// ==========================================================================
function applySiteConfigToDOM() {
  // Brand & Logo
  $$(".brand-img").forEach((img) => {
    if (SITE_CONFIG.logoUrl) img.src = SITE_CONFIG.logoUrl;
  });
  $$(".visual-emblem").forEach((img) => {
    if (SITE_CONFIG.logoUrl) img.src = SITE_CONFIG.logoUrl;
  });
  $$(".brand-name").forEach((el) => (el.textContent = SITE_CONFIG.brandName));
  const navSub = document.querySelector(".navbar .brand-sub");
  if (navSub) navSub.textContent = SITE_CONFIG.brandSub;

  // Studio Foto URL di semua tautan
  $$('a[href*="photobooth.wawancellcomp.my.id"]').forEach((a) => {
    a.href = SITE_CONFIG.studioUrl;
  });
  const studioCtaSpan = document.querySelector("#layanan-studio .btn-gold span");
  if (studioCtaSpan) {
    studioCtaSpan.textContent = `Buka ${SITE_CONFIG.studioUrl.replace(/^https?:\/\//, "")}`;
  }

  // Status Booking di Panel Service
  const statusPill = document.querySelector("#layanan-service .status-pill");
  if (statusPill) {
    statusPill.innerHTML = `<span class="pulse-dot"></span> ${escapeHTML(SITE_CONFIG.bookingStatusText || "Menerima Booking")}`;
  }

  // Kontak & WhatsApp
  const waBtn = document.querySelector(".wa-capsule-btn");
  if (waBtn) {
    waBtn.href = `https://wa.me/${SITE_CONFIG.waNumber}?text=${encodeURIComponent(
      `Halo ${SITE_CONFIG.brandName}, saya ingin konsultasi layanan.`
    )}`;
    const waStrong = waBtn.querySelector(".wa-text strong");
    if (waStrong) waStrong.textContent = SITE_CONFIG.waDisplay;
  }

  const contactDesc = document.querySelector("#kontak .contact-left .editorial-desc");
  if (contactDesc) {
    contactDesc.innerHTML = `Kunjungi toko kami di <strong>${escapeHTML(SITE_CONFIG.address)}</strong> atau hubungi tim kami langsung via WhatsApp.`;
  }

  const mailLink = document.querySelector('#kontak a[href^="mailto:"]');
  if (mailLink) {
    mailLink.href = `mailto:${SITE_CONFIG.email}`;
    mailLink.innerHTML = `<i data-lucide="mail"></i> ${escapeHTML(SITE_CONFIG.email)}`;
  }

  // Footer Lokasi & Jam Buka
  const footerHours = document.querySelector(".footer-hours");
  if (footerHours) {
    footerHours.textContent = SITE_CONFIG.hours;
    const addrEl = footerHours.previousElementSibling;
    if (addrEl && addrEl.tagName === "P") {
      addrEl.textContent = SITE_CONFIG.address;
    }
  }

  // Refresh tampilan hero mode aktif
  const activeModeBtn = document.querySelector(".hero-mode-btn.active");
  setHeroMode(activeModeBtn?.dataset.mode || "service");
  refreshIcons();
}

async function syncLiveDataFromFirebase() {
  try {
    const dbRef = ref(db);
    const [cfgSnap, catSnap, bndSnap, testiSnap, faqSnap] = await Promise.all([
      get(child(dbRef, `${DB_ROOT}/config`)).catch(() => null),
      get(child(dbRef, `${DB_ROOT}/catalog`)).catch(() => null),
      get(child(dbRef, `${DB_ROOT}/bundles`)).catch(() => null),
      get(child(dbRef, `${DB_ROOT}/testimonials`)).catch(() => null),
      get(child(dbRef, `${DB_ROOT}/faq`)).catch(() => null)
    ]);

    if (cfgSnap && cfgSnap.exists()) {
      SITE_CONFIG = { ...SITE_CONFIG, ...cfgSnap.val() };
      if (SITE_CONFIG.email?.toLowerCase() === "wawancellcomp@gmail.com") {
        SITE_CONFIG.email = DEFAULT_CONTACT_EMAIL;
      }
      applySiteConfigToDOM();
    }

    if (catSnap && catSnap.exists()) {
      const rawCat = catSnap.val();
      const arr = Array.isArray(rawCat) ? rawCat : Object.values(rawCat);
      if (arr.length > 0) {
        CATALOG_ITEMS = migrateLegacyCatalog(arr).filter((item) => item && item.active !== false);
        renderCatalog(activeCatalogFilter);
      }
    }

    if (bndSnap && bndSnap.exists()) {
      const rawBnd = bndSnap.val();
      const arr = Array.isArray(rawBnd) ? rawBnd : Object.values(rawBnd);
      if (arr.length > 0) {
        BUNDLES = migrateLegacyBundles(arr);
        renderBundles();
      }
    }

    if (testiSnap && testiSnap.exists()) {
      const rawTesti = testiSnap.val();
      const arr = Array.isArray(rawTesti) ? rawTesti : Object.values(rawTesti);
      if (arr.length > 0) {
        TESTIMONIALS = arr;
        renderTestimonials();
      }
    }

    if (faqSnap && faqSnap.exists()) {
      const rawFaq = faqSnap.val();
      const arr = Array.isArray(rawFaq) ? rawFaq : Object.values(rawFaq);
      if (arr.length > 0) {
        FAQ_DATA = arr;
        renderFAQ();
      }
    }
  } catch (err) {
    console.warn("Menggunakan data bawaan lokal (Firebase config belum diinisialisasi):", err);
  }
}

// ==========================================================================
// 6. NAVBAR, SCROLL REVEAL & HERO 3D / MODE SWITCHER
// ==========================================================================
function initNavbar() {
  const navbar = $("#navbar");
  const mobileBtn = $("#mobileMenuBtn");
  const mobileMenu = $("#mobileMenu");

  window.addEventListener("scroll", () => {
    if (window.scrollY > 30) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  });

  mobileBtn?.addEventListener("click", () => {
    const isOpen = mobileMenu.classList.toggle("open");
    mobileBtn.setAttribute("aria-expanded", String(isOpen));
    mobileBtn.setAttribute("aria-label", isOpen ? "Tutup menu navigasi" : "Buka menu navigasi");
    mobileMenu.setAttribute("aria-hidden", String(!isOpen));
  });

  $$(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => {
      mobileMenu.classList.remove("open");
      mobileBtn.setAttribute("aria-expanded", "false");
      mobileBtn.setAttribute("aria-label", "Buka menu navigasi");
      mobileMenu.setAttribute("aria-hidden", "true");
    });
  });
}

function initScrollReveal() {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  $$(".reveal").forEach((el) => observer.observe(el));
}

function setHeroMode(modeKey) {
  const data = HERO_MODES[modeKey];
  if (!data) return;

  const heroSection = $("#heroSection");
  heroSection.classList.remove("theme-service", "theme-sparepart", "theme-percetakan", "theme-studio");
  heroSection.classList.add(data.themeClass);

  const badgeVal = typeof data.badge === "function" ? data.badge() : data.badge;
  const titleVal = typeof data.title === "function" ? data.title() : data.title;
  const subVal = typeof data.subtitle === "function" ? data.subtitle() : data.subtitle;
  const primaryHref =
    typeof data.ctaPrimaryHref === "function" ? data.ctaPrimaryHref() : data.ctaPrimaryHref;

  $("#heroBadge").innerHTML = `<span class="pulse-dot"></span><span>${escapeHTML(badgeVal)}</span>`;
  $("#heroTitle").innerHTML = titleVal;
  $("#heroSubtitle").textContent = subVal;

  const ctaPrimary = $("#heroCtaPrimary");
  ctaPrimary.href = primaryHref;
  if (data.ctaPrimaryExternal) {
    ctaPrimary.target = "_blank";
    ctaPrimary.rel = "noopener";
  } else {
    ctaPrimary.removeAttribute("target");
    ctaPrimary.removeAttribute("rel");
  }
  ctaPrimary.innerHTML = `<span>${data.ctaPrimaryText}</span><i data-lucide="${data.ctaPrimaryExternal ? "external-link" : "arrow-right"}"></i>`;

  const ctaSecondary = $("#heroCtaSecondary");
  ctaSecondary.href = data.ctaSecondaryHref;
  ctaSecondary.innerHTML = `<span>${data.ctaSecondaryText}</span>`;

  $("#heroVisualTag").textContent = data.visualTag;
  $("#heroVisualIcon").innerHTML = `<i data-lucide="${data.visualIcon}"></i>`;
  $("#heroVisualTitle").textContent = data.visualTitle;
  $("#heroVisualDesc").textContent = data.visualDesc;
  $("#heroVisualSpecs").innerHTML = data.specs
    .map((s) => `<div class="v-spec"><span>${s.label}</span><strong>${s.value}</strong></div>`)
    .join("");

  $$(".hero-mode-btn").forEach((btn) => {
    const active = btn.dataset.mode === modeKey;
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  refreshIcons();
}

function initHeroInteractive() {
  $$(".hero-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => setHeroMode(btn.dataset.mode));
  });

  const card = $("#heroVisualCard");
  if (!card) return;

  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = (x / rect.width - 0.5) * 14;
    const rotateX = (y / rect.height - 0.5) * -14;
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
}

// ==========================================================================
// 7. KATALOG, BUNDLING & TESTIMONI
// ==========================================================================
const CATALOG_IMAGE_BY_ID = {
  "srv-install": "assets/images/catalog-install.jpeg",
  "srv-cleaning": "assets/images/catalog-cleaning.jpeg",
  "srv-diagnosa": "assets/images/catalog-lcd-keyboard.jpeg",
  "srv-recovery": "assets/images/catalog-recovery.jpeg",
  "sp-ssd-256": "assets/images/catalog-ssd.jpeg",
  "sp-hdd-1tb": "assets/images/catalog-hdd.jpeg",
  "sp-ram-8gb": "assets/images/catalog-ram.jpeg",
  "sp-logitech-combo": "assets/images/catalog-keyboard-mouse.jpeg",
  "sp-logitech-mouse": "assets/images/catalog-pc-build.jpeg",
  "prt-dokumen": "assets/images/catalog-print-documents.jpeg",
  "prt-spanduk": "assets/images/catalog-print-banner.jpeg",
  "prt-foto": "assets/images/catalog-print-photo.jpeg",
  "prt-sertifikat": "assets/images/catalog-print-certificates.jpeg"
};

function renderCatalog(filter = "all") {
  activeCatalogFilter = filter;
  const grid = $("#catalogGrid");
  if (!grid) return;

  const filtered =
    filter === "all"
      ? CATALOG_ITEMS
      : CATALOG_ITEMS.filter((item) => item.category === filter);

  grid.innerHTML = filtered
    .map(
      (item) => `
      <article class="catalog-card">
        <div>
          <div class="catalog-card-top">
            <span class="catalog-cat-tag">${escapeHTML(item.categoryLabel)}</span>
            <span class="catalog-brand-badge">${escapeHTML(item.brand)}</span>
          </div>
          ${
            CATALOG_IMAGE_BY_ID[item.id]
              ? `<img class="catalog-product-image" src="${CATALOG_IMAGE_BY_ID[item.id]}" alt="${escapeHTML(item.name)}" width="640" height="427" loading="lazy" decoding="async" />`
              : `<div class="catalog-icon-box"><i data-lucide="${escapeHTML(item.icon || "box")}"></i></div>`
          }
          <h3 class="catalog-title">${escapeHTML(item.name)}</h3>
          <p class="catalog-desc">${escapeHTML(item.desc)}</p>
        </div>

        <div>
          <div class="catalog-price-row">
            <span class="catalog-price">${formatRupiah(item.price)}</span>
            <span class="catalog-unit">${escapeHTML(item.unit)}</span>
          </div>
          <div class="catalog-card-actions">
            <button type="button" class="btn btn-dark btn-sm" data-add-cart="${escapeHTML(item.id)}">
              <i data-lucide="plus"></i> Keranjang
            </button>
          </div>
        </div>
      </article>
    `
    )
    .join("");

  $$(".catalog-filter-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.filter === filter);
  });

  grid.querySelectorAll("[data-add-cart]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const item = CATALOG_ITEMS.find((i) => i.id === btn.dataset.addCart);
      if (item) addToCart({ id: item.id, name: item.name, price: Number(item.price) });
    });
  });

  refreshIcons();
}

function renderBundles() {
  const container = $("#bundleList");
  if (!container) return;

  container.innerHTML = BUNDLES.map((b) => {
    const basePrice = Number(b.oldPrice || b.price);
    const itemsArr = Array.isArray(b.items) ? b.items : [];
    return `
      <article class="bundle-card ${b.featured ? "featured" : ""}">
        <div>
          <span class="bundle-badge">${escapeHTML(b.badge)}</span>
          <h3 class="bundle-title">${escapeHTML(b.title)}</h3>
          <p class="bundle-desc">${escapeHTML(b.desc)}</p>
          <ul class="bundle-items-list">
            ${itemsArr.map((it) => `<li><i data-lucide="check-circle-2"></i><span>${escapeHTML(it)}</span></li>`).join("")}
          </ul>
        </div>
        <div>
          <div class="bundle-price-block">
            <span class="bundle-base-label">Harga Awal</span>
            <span class="bundle-base-price">${formatRupiah(basePrice)}</span>
          </div>
          <button type="button" class="btn btn-gold btn-block" data-request-bundle-discount="${escapeHTML(b.id)}">
            Minta Diskon
          </button>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-request-bundle-discount]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bundle = BUNDLES.find((b) => b.id === btn.dataset.requestBundleDiscount);
      if (bundle) requestBundleDiscount(bundle, btn);
    });
  });

  refreshIcons();
}

function requestBundleDiscount(bundle, trigger) {
  const requestId = ++bundleDiscountRequestId;
  activeDiscountBundle = bundle;
  activeDiscountTrigger = trigger;
  pendingBundleDiscountReminder = null;
  const status = $("#bundleDiscountStatus");
  const offer = $("#bundleDiscountOffer");
  const acceptButton = $("#acceptBundleDiscountBtn");
  if (!status || !offer || !acceptButton) return;

  status.textContent = "Sedang meminta diskon...";
  status.classList.remove("hidden");
  offer.classList.add("hidden");
  acceptButton.classList.add("hidden");
  openAccessibleModal("bundleDiscountModal", trigger, "#bundleDiscountCloseBtn");

  window.setTimeout(() => {
    if (
      requestId !== bundleDiscountRequestId ||
      activeDiscountBundle !== bundle ||
      $("#bundleDiscountModal")?.classList.contains("hidden")
    ) return;
    const locale = document.documentElement.lang === "en" ? "en-US" : "id-ID";
    const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date());
    const basePrice = Number(bundle.oldPrice || bundle.price);
    const discountedPrice = Math.round(basePrice * 0.8);

    status.classList.add("hidden");
    offer.innerHTML = `
      <h4>${escapeHTML(bundle.title)}</h4>
      <div class="discount-voucher">
        <span class="discount-voucher-spark" aria-hidden="true">✦</span>
        <strong>${escapeHTML(month)} 20%</strong>
        <span class="discount-voucher-spark" aria-hidden="true">✦</span>
      </div>
      <dl class="discount-price-list">
        <div><dt>Harga awal</dt><dd><s>${formatRupiah(basePrice)}</s></dd></div>
        <div class="discount-price-current"><dt>Harga diskon</dt><dd><strong>${formatRupiah(discountedPrice)}</strong></dd></div>
      </dl>
      <p class="discount-terms">Diskon berlaku dengan pembayaran DP minimal 50% dari harga setelah diskon.</p>
    `;
    offer.classList.remove("hidden");
    acceptButton.textContent = "Pilih Paket Ini";
    acceptButton.classList.remove("hidden");
    acceptButton.dataset.bundleId = bundle.id;
    acceptButton.dataset.discountedPrice = String(discountedPrice);
    acceptButton.focus();
    refreshIcons();
  }, 650);
}

function showBundleDiscountReminder() {
  const message = $("#bundleDiscountReminderMessage");
  if (!message || !pendingBundleDiscountReminder) return;

  const locale = document.documentElement.lang === "en" ? "en-US" : "id-ID";
  const month = new Intl.DateTimeFormat(locale, { month: "long" }).format(new Date());
  message.textContent = locale === "en-US"
    ? `Your ${month} 20% voucher is available only through the end of this month. Choose your bundle now before the offer changes!`
    : `Voucher diskon 20% ${month} ini hanya berlaku sampai akhir bulan. Ambil paket sekarang sebelum promonya berganti!`;
  openAccessibleModal("bundleDiscountReminderModal", null, "#reclaimBundleDiscountBtn");
}

function initBundleDiscountModal() {
  $("#acceptBundleDiscountBtn")?.addEventListener("click", (event) => {
    const button = event.currentTarget;
    const bundle = BUNDLES.find((item) => item.id === button.dataset.bundleId);
    const price = Number(button.dataset.discountedPrice);
    if (!bundle || !Number.isFinite(price)) return;

    activeDiscountBundle = null;
    activeDiscountTrigger = null;
    bundleDiscountRequestId += 1;
    closeAccessibleModal("bundleDiscountModal");
    addToCart({ id: bundle.id, name: bundle.title, price });
    openCartDrawer();
  });

  $("#reclaimBundleDiscountBtn")?.addEventListener("click", () => {
    const pending = pendingBundleDiscountReminder;
    pendingBundleDiscountReminder = null;
    closeAccessibleModal("bundleDiscountReminderModal");
    if (pending) requestBundleDiscount(pending.bundle, pending.trigger);
  });
}

function renderTestimonials() {
  const grid = document.querySelector("#testimoni .testimonial-grid");
  if (!grid || !TESTIMONIALS.length) return;

  grid.innerHTML = TESTIMONIALS.map((t) => {
    const starsCount = Math.min(5, Math.max(1, Number(t.rating || 5)));
    const stars = "★".repeat(starsCount) + "☆".repeat(5 - starsCount);
    return `
      <article class="testi-card">
        <div class="stars">${stars}</div>
        <p>"${escapeHTML(t.text)}"</p>
        <div class="testi-author">
          <strong>${escapeHTML(t.name)}</strong>
          <span>${escapeHTML(t.service)}</span>
        </div>
      </article>
    `;
  }).join("");
}

function initQuickJumpLinks() {
  $$(".catalog-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => renderCatalog(btn.dataset.filter));
  });

  $$("[data-jump-filter]").forEach((el) => {
    el.addEventListener("click", () => renderCatalog(el.dataset.jumpFilter));
  });

  $$("[data-preselect-booking]").forEach((el) => {
    el.addEventListener("click", () => setBookingTab(el.dataset.preselectBooking));
  });
}

// ==========================================================================
// 8. PANDUAN CEPAT: DIAGNOSA KERUSAKAN RINGAN -> SEDANG -> BERAT
// ==========================================================================
function renderDiagnosticMenu() {
  const stepsEl = $("#quizStepsContainer");
  const resultEl = $("#quizResultContainer");
  if (!stepsEl || !resultEl) return;

  stepsEl.classList.remove("hidden");
  resultEl.classList.add("hidden");

  stepsEl.innerHTML = `
    <span class="quiz-step-label">PANDUAN CEPAT &amp; PERKIRAAN DIAGNOSA</span>
    <h3 class="quiz-question">Pilih masalah umum yang sedang Anda alami:</h3>
    <div class="diag-topic-grid">
      ${DIAGNOSTIC_TOPICS.map(
        (t) => `
        <button type="button" class="diag-topic-btn" data-diag-id="${t.id}">
          <div class="diag-topic-icon"><i data-lucide="${t.icon}"></i></div>
          <div class="diag-topic-text">
            <strong>${t.title}</strong>
            <span>${t.shortDesc}</span>
          </div>
        </button>
      `
      ).join("")}
    </div>
  `;

  stepsEl.querySelectorAll("[data-diag-id]").forEach((btn) => {
    btn.addEventListener("click", () => renderDiagnosticResult(btn.dataset.diagId));
  });

  refreshIcons();
}

function renderDiagnosticResult(topicId) {
  const detail = DIAGNOSTIC_DETAILS[topicId];
  if (!detail) return;

  $("#quizStepsContainer").classList.add("hidden");
  const resultEl = $("#quizResultContainer");
  resultEl.classList.remove("hidden");

  const bundleObj = detail.recommendedBundleId
    ? BUNDLES.find((b) => b.id === detail.recommendedBundleId)
    : null;

  resultEl.innerHTML = `
    <div class="diag-result-head">
      <span class="quiz-result-tag">${detail.tag}</span>
      <h3>${detail.title}</h3>
      <p>${detail.summary}</p>
    </div>

    <div class="diag-levels-grid">
      ${detail.levels
        .map(
          (lvl) => `
        <div class="diag-level-card lvl-${lvl.severity}">
          <div>
            <span class="diag-lvl-pill">${lvl.label}</span>
            <div style="margin-top:12px;">
              <span class="diag-block-label">${detail.isNonService ? "Cakupan Layanan" : "Perkiraan Kerusakan"}</span>
              <p class="diag-block-text">${lvl.cause}</p>
            </div>
            <div style="margin-top:12px;">
              <span class="diag-block-label">Penanganan di ${escapeHTML(SITE_CONFIG.brandName)}</span>
              <p class="diag-block-text">${lvl.handling}</p>
            </div>
          </div>
          <div class="diag-eta-bar">${lvl.eta}</div>
        </div>
      `
        )
        .join("")}
    </div>

    <div class="diag-disclaimer">
      <strong>Catatan:</strong> Perkiraan di atas bersifat panduan awal. Kepastian kerusakan &amp; rincian biaya akan dikonfirmasikan terlebih dahulu setelah pengecekan fisik oleh teknisi ${escapeHTML(SITE_CONFIG.brandName)}.
    </div>

    <div class="diag-actions-row">
      <button type="button" class="btn btn-gold" id="diagBookBtn">
        <i data-lucide="calendar-check"></i>
        <span>${detail.isNonService ? "Order Percetakan Sekarang" : "Booking Servis & Cek Fisik"}</span>
      </button>

      ${
        bundleObj
          ? `<button type="button" class="btn btn-outline-light" id="diagBundleBtn">
               <i data-lucide="package"></i>
               <span>Pilih ${escapeHTML(bundleObj.title)}</span>
             </button>`
          : ""
      }

      ${
        detail.isNonService
          ? `<a href="${escapeHTML(SITE_CONFIG.studioUrl)}" target="_blank" rel="noopener" class="btn btn-outline-light">
               <i data-lucide="camera"></i>
               <span>Buka Studio Foto</span>
             </a>`
          : `<a href="https://wa.me/${SITE_CONFIG.waNumber}?text=${encodeURIComponent(
              `Halo ${SITE_CONFIG.brandName}, saya baru cek Panduan Cepat untuk masalah: ${detail.title}. Ingin konsultasi lebih lanjut.`
            )}" target="_blank" rel="noopener" class="btn btn-outline-light">
               <i data-lucide="message-circle"></i>
               <span>Konsultasi WA</span>
             </a>`
      }

      <button type="button" class="btn btn-outline-light" id="diagBackBtn">
        ← Pilih Masalah Lain
      </button>
    </div>
  `;

  $("#diagBackBtn")?.addEventListener("click", renderDiagnosticMenu);

  $("#diagBookBtn")?.addEventListener("click", () => {
    setBookingTab(detail.isNonService ? "percetakan" : "service");
    const notesEl = $("#bkNotes");
    if (notesEl) notesEl.value = detail.bookingNote;
    $("#booking-form-section")?.scrollIntoView({ behavior: "smooth" });
    showToast("Keluhan sudah diisi otomatis ke form booking.", "info");
  });

  $("#diagBundleBtn")?.addEventListener("click", () => {
    if (bundleObj) {
      addToCart({ id: bundleObj.id, name: bundleObj.title, price: Number(bundleObj.price) });
      openCartDrawer();
    }
  });

  refreshIcons();
}

// ==========================================================================
// 9. CLOUDINARY UPLOAD & BOOKING FORM -> FIREBASE REALTIME DATABASE
// ==========================================================================
function setBookingTab(type) {
  const isPrint = type === "percetakan";
  $("#bkType").value = isPrint ? "percetakan" : "service";

  $$(".booking-tab-btn").forEach((btn) => {
    const active = btn.dataset.type === (isPrint ? "percetakan" : "service");
    btn.classList.toggle("active", active);
    btn.setAttribute("aria-pressed", String(active));
  });

  $("#bkDeviceLabel").textContent = isPrint ? "Judul / Ukuran Cetakan *" : "Tipe Perangkat / Merek *";
  $("#bkDeviceOrPrint").placeholder = isPrint
    ? "Contoh: Spanduk 3x1m / Sertifikat 25 lbr"
    : "Contoh: Asus Vivobook / PC Rakitan";

  $("#bkCategoryLabel").textContent = isPrint ? "Jenis Percetakan *" : "Kategori Service *";
  $("#bkNotesLabel").textContent = isPrint ? "Detail Spesifikasi Cetak *" : "Detail Keluhan Perangkat *";
  $("#bkNotes").placeholder = isPrint
    ? "Tuliskan jumlah cetak, bahan kertas/flexi, atau link Google Drive jika file besar..."
    : "Jelaskan kendala laptop/PC Anda (mis. lemot, layar bergaris, minta pasang SSD)...";

  $("#bkFileLabel").textContent = isPrint
    ? "Upload File Siap Cetak / Contoh Desain (JPG, PNG, PDF)"
    : "Upload Foto Kondisi / Kerusakan Perangkat (Opsional)";

  const selectEl = $("#bkServiceDetail");
  const options = BOOKING_CATEGORY_OPTIONS[isPrint ? "percetakan" : "service"];
  selectEl.innerHTML = options.map((opt) => `<option value="${opt}">${opt}</option>`).join("");
}

async function uploadToCloudinary(file) {
  const endpoint = `https://api.cloudinary.com/v1_1/${CLOUDINARY_CONFIG.cloudName}/auto/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("upload_preset", CLOUDINARY_CONFIG.uploadPreset);
  formData.append("folder", "wawancellcomp");

  const response = await fetch(endpoint, { method: "POST", body: formData });
  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Upload Cloudinary gagal (${response.status}): ${errText}`);
  }
  return await response.json();
}

function initBookingForm() {
  setBookingTab("service");
  const scheduleInput = $("#bkSchedule");
  scheduleInput.min = getIndonesianToday();

  $$(".booking-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => setBookingTab(btn.dataset.type));
  });

  const fileInput = $("#bkFileInput");
  const statusEl = $("#bkUploadStatus");
  const previewEl = $("#bkFilePreview");

  fileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    uploadedAttachment = null;
    previewEl.classList.add("hidden");
    if (!isAllowedAttachment(file)) {
      statusEl.className = "upload-status error";
      statusEl.textContent = "Format lampiran harus JPG, PNG, atau PDF dengan ekstensi yang sesuai.";
      fileInput.value = "";
      return;
    }

    if (file.size === 0 || file.size > 10 * 1024 * 1024) {
      statusEl.className = "upload-status error";
      statusEl.textContent = "Ukuran file harus lebih dari 0 dan maksimal 10MB. Untuk file lebih besar, cantumkan link Google Drive di catatan.";
      fileInput.value = "";
      return;
    }

    statusEl.className = "upload-status uploading";
    statusEl.textContent = `Mengunggah "${file.name}" ke Cloudinary...`;
    fileInput.disabled = true;

    try {
      const res = await uploadToCloudinary(file);
      uploadedAttachment = {
        url: res.secure_url,
        name: file.name,
        size: file.size,
        type: file.type,
        resourceType: res.resource_type
      };

      statusEl.className = "upload-status success";
      statusEl.textContent = "File berhasil diunggah dan siap dilampirkan.";

      const isImage = file.type.startsWith("image/");
      previewEl.innerHTML = `
        <div class="upload-preview-chip">
          ${isImage ? `<img src="${res.secure_url}" alt="Preview" class="upload-preview-thumb" />` : `<i data-lucide="file-check"></i>`}
          <div style="flex:1;overflow:hidden;">
            <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHTML(file.name)}</strong>
            <a href="${res.secure_url}" target="_blank" rel="noopener" style="text-decoration:underline;font-size:0.78rem;">Lihat file terunggah</a>
          </div>
        </div>
      `;
      previewEl.classList.remove("hidden");
      refreshIcons();
      showToast("Lampiran berhasil diunggah ke Cloudinary.", "success");
    } catch (err) {
      console.error(err);
      uploadedAttachment = null;
      statusEl.className = "upload-status error";
      statusEl.textContent = "Gagal mengunggah file. Pastikan koneksi stabil atau coba lagi.";
      showToast("Upload Cloudinary gagal.", "error");
    } finally {
      fileInput.disabled = false;
    }
  });

  const form = $("#bookingForm");
  form?.addEventListener("submit", async (e) => {
    e.preventDefault();

    const type = $("#bkType").value;
    const name = $("#bkName").value.trim();
    const phone = $("#bkPhone").value.trim();
    const deviceOrPrint = $("#bkDeviceOrPrint").value.trim();
    const category = $("#bkServiceDetail").value;
    const scheduleValue = $("#bkSchedule").value;
    const schedule = scheduleValue || "-";
    const notes = $("#bkNotes").value.trim();

    if (!isValidCustomerName(name)) {
      showToast("Nama harus berisi 2-100 karakter yang valid.", "error");
      $("#bkName").focus();
      return;
    }

    if (!isValidIndonesianPhone(phone)) {
      showToast("Masukkan nomor WhatsApp Indonesia yang valid, misalnya 0812xxxx atau +62812xxxx.", "error");
      $("#bkPhone").focus();
      return;
    }

    if (scheduleValue && scheduleValue < getIndonesianToday()) {
      showToast("Tanggal booking tidak boleh sebelum hari ini.", "error");
      scheduleInput.focus();
      return;
    }

    if (!deviceOrPrint || !notes) {
      showToast("Mohon lengkapi seluruh kolom bertanda bintang (*).", "error");
      return;
    }

    const selectedFile = fileInput.files?.[0];
    if (selectedFile && (
      !isValidAttachment(selectedFile) ||
      uploadedAttachment?.name !== selectedFile.name ||
      uploadedAttachment?.size !== selectedFile.size
    )) {
      showToast("Periksa format, ukuran, dan status unggah lampiran (maksimal 10MB).", "error");
      fileInput.focus();
      return;
    }

    const submitBtn = $("#bkSubmitBtn");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Menyimpan ke sistem...</span>`;

    const payload = {
      orderKind: type === "percetakan" ? "Percetakan" : "Service PC/Laptop",
      name,
      phone,
      phoneNormalized: normalizePhone(phone),
      subject: deviceOrPrint,
      category,
      schedule,
      notes,
      attachmentUrl: uploadedAttachment?.url || "",
      attachmentName: uploadedAttachment?.name || "",
      status: "Diterima",
      adminNote: "",
      estimatedCost: "",
      createdAt: new Date().toISOString()
    };

    try {
      const savedPayload = await saveTicket(payload);
      const ticketCode = savedPayload.ticketCode;
      saveLocalTicketBackup(savedPayload);

      $("#bkGeneratedCode").textContent = ticketCode;
      const waMsg = [
        `Halo ${SITE_CONFIG.brandName}, saya telah mengirim *${payload.orderKind}* melalui wawancellcomp.my.id.`,
        ``,
        `Kode Tiket: *${ticketCode}*`,
        `Nama: ${name}`,
        `Layanan: ${category}`,
        `Detail: ${deviceOrPrint}`,
        `Jadwal: ${schedule}`,
        `Catatan: ${notes}`,
        payload.attachmentUrl ? `Lampiran: ${payload.attachmentUrl}` : ""
      ]
        .filter(Boolean)
        .join("\n");

      $("#bkWaConfirmBtn").href = `https://wa.me/${SITE_CONFIG.waNumber}?text=${encodeURIComponent(waMsg)}`;
      form.classList.add("hidden");
      $("#bkSuccessBox").classList.remove("hidden");
      showToast(`Tiket ${ticketCode} berhasil terdaftar!`, "success");
    } catch (err) {
      console.error("Firebase save error:", err);
      showToast("Gagal menyimpan ke Firebase. Periksa Rules Realtime Database Anda.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.innerHTML = `<i data-lucide="send"></i><span>Kirim &amp; Dapatkan Kode Tiket</span>`;
      refreshIcons();
    }
  });

  $("#bkResetBtn")?.addEventListener("click", () => {
    form.reset();
    uploadedAttachment = null;
    statusEl.textContent = "";
    previewEl.classList.add("hidden");
    $("#bkSuccessBox").classList.add("hidden");
    form.classList.remove("hidden");
    setBookingTab($("#bkType").value || "service");
  });
}

function saveLocalTicketBackup(ticketObj) {
  const existing = JSON.parse(localStorage.getItem("wwn_tickets_cache") || "[]");
  existing.unshift(ticketObj);
  localStorage.setItem("wwn_tickets_cache", JSON.stringify(existing.slice(0, 20)));
}

// ==========================================================================
// 10. KERANJANG BELANJA & QUICK CHECKOUT -> FIREBASE REALTIME DATABASE
// ==========================================================================
function persistCart() {
  localStorage.setItem("wwn_cart_v1", JSON.stringify(cart));
  renderCart();
}

function addToCart(product) {
  const existing = cart.find((c) => c.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ ...product, qty: 1 });
  }
  persistCart();
  showToast(`"${product.name}" ditambahkan ke keranjang.`, "success");
}

function updateCartQty(id, delta) {
  const item = cart.find((c) => c.id === id);
  if (!item) return;
  item.qty += delta;
  if (item.qty <= 0) {
    cart = cart.filter((c) => c.id !== id);
  }
  persistCart();
}

function removeFromCart(id) {
  cart = cart.filter((c) => c.id !== id);
  persistCart();
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + Number(item.price) * item.qty, 0);
}

function renderCart() {
  const badge = $("#cartCountBadge");
  const container = $("#cartItemsContainer");
  const subtotalEl = $("#cartSubtotal");
  const checkoutBtn = $("#openCheckoutBtn");

  const totalQty = cart.reduce((sum, i) => sum + i.qty, 0);
  badge.textContent = totalQty;
  subtotalEl.textContent = formatRupiah(getCartTotal());
  checkoutBtn.disabled = cart.length === 0;

  if (cart.length === 0) {
    container.innerHTML = `<p class="cart-empty">Keranjang Anda masih kosong.<br />Pilih layanan, sparepart, atau produk Logitech dari katalog.</p>`;
    return;
  }

  container.innerHTML = cart
    .map(
      (item) => `
      <div class="cart-item">
        <div class="cart-item-info">
          <strong>${escapeHTML(item.name)}</strong>
          <span>${formatRupiah(item.price)}</span>
        </div>
        <div class="cart-item-controls">
          <button type="button" class="qty-btn" data-qty-minus="${escapeHTML(item.id)}" aria-label="Kurangi jumlah ${escapeHTML(item.name)}">−</button>
          <span class="qty-val">${item.qty}</span>
          <button type="button" class="qty-btn" data-qty-plus="${escapeHTML(item.id)}" aria-label="Tambah jumlah ${escapeHTML(item.name)}">+</button>
          <button type="button" class="remove-item-btn" data-remove-id="${escapeHTML(item.id)}" aria-label="Hapus ${escapeHTML(item.name)} dari keranjang">
            <i data-lucide="trash-2" class="icon-xs"></i>
          </button>
        </div>
      </div>
    `
    )
    .join("");

  container.querySelectorAll("[data-qty-minus]").forEach((b) =>
    b.addEventListener("click", () => updateCartQty(b.dataset.qtyMinus, -1))
  );
  container.querySelectorAll("[data-qty-plus]").forEach((b) =>
    b.addEventListener("click", () => updateCartQty(b.dataset.qtyPlus, 1))
  );
  container.querySelectorAll("[data-remove-id]").forEach((b) =>
    b.addEventListener("click", () => removeFromCart(b.dataset.removeId))
  );

  refreshIcons();
}

function openCartDrawer() {
  const overlay = $("#cartOverlay");
  const drawer = $("#cartDrawer");
  overlay.classList.remove("hidden");
  overlay.setAttribute("aria-hidden", "false");
  drawer.classList.add("open");
  activateFocusTrap(drawer, $("#openCartBtn"), "#closeCartBtn", () => closeCartDrawer(false));
}

function closeCartDrawer(restoreFocus = true) {
  const overlay = $("#cartOverlay");
  const drawer = $("#cartDrawer");
  overlay.classList.add("hidden");
  overlay.setAttribute("aria-hidden", "true");
  drawer.classList.remove("open");
  releaseFocusTrap(drawer, restoreFocus);
}

function openCheckoutModal() {
  closeCartDrawer(false);
  const storeRadio = $('input[name="coDeliveryMethod"][value="store"]');
  if (storeRadio) {
    storeRadio.checked = true;
    storeRadio.dispatchEvent(new Event("change"));
  }
  $("#coPickupLocation")?.classList.add("hidden");
  $("#coPickupCost")?.classList.add("hidden");
  $("#coPickupAddress").value = "";
  $("#coPickupDistance")?.classList.add("hidden");
  $("#coPickupMap")?.classList.add("hidden");
  $("#coPickupMap").innerHTML = "";
  const summaryEl = $("#coOrderSummary");
  summaryEl.innerHTML = `
    ${cart
      .map(
        (i) => `
      <div class="co-summary-row">
        <span>${escapeHTML(i.name)} × ${i.qty}</span>
        <strong>${formatRupiah(i.price * i.qty)}</strong>
      </div>
    `
      )
      .join("")}
    <div class="co-summary-total">
      <span>Estimasi Total</span>
      <span>${formatRupiah(getCartTotal())}</span>
    </div>
  `;

  $("#checkoutForm").classList.remove("hidden");
  $("#coSuccessView").classList.add("hidden");
  openAccessibleModal("checkoutModal", $("#openCartBtn"), "#coName");
}

function initCartAndCheckout() {
  renderCart();
  let customerPickupLocation = null;
  const deliveryRadios = $$('input[name="coDeliveryMethod"]');
  const pickupLocationEl = $("#coPickupLocation");
  const pickupAddressEl = $("#coPickupAddress");
  const pickupDistanceEl = $("#coPickupDistance");
  const pickupCostEl = $("#coPickupCost");
  const pickupCostValueEl = $("#coPickupCostValue");
  const pickupMapEl = $("#coPickupMap");
  const updateCheckoutSummaryTotal = (shippingCost = 0) => {
    const totalEl = $("#coOrderSummary .co-summary-total span:last-child");
    if (totalEl) totalEl.textContent = formatRupiah(getCartTotal() + shippingCost);
  };

  const updatePickupDisplay = () => {
    const method = $('input[name="coDeliveryMethod"]:checked')?.value || "store";
    const isPickup = method === "pickup";
    if (!isPickup) {
      customerPickupLocation = null;
      updateCheckoutSummaryTotal();
      pickupDistanceEl?.classList.add("hidden");
      pickupMapEl?.classList.add("hidden");
      pickupMapEl.innerHTML = "";
      const locationButton = $("#coUseLocationBtn");
      if (locationButton) {
        locationButton.disabled = false;
        locationButton.innerHTML = '<i data-lucide="map-pin"></i> Gunakan Lokasi Saya';
        refreshIcons();
      }
    }
    pickupLocationEl?.classList.toggle("hidden", !isPickup);
    pickupCostEl?.classList.toggle("hidden", !isPickup || !customerPickupLocation);
  };

  const updateCustomerPickupLocation = (latitude, longitude) => {
    customerPickupLocation = { lat: Number(latitude), lng: Number(longitude) };
    const distance = haversineDistanceKm(STORE_LOCATION, customerPickupLocation);
    const roundedDistance = Math.max(1, Math.ceil(distance));
    const shippingCost = roundedDistance * 2000;
    pickupDistanceEl.textContent = `Perkiraan jarak: ${roundedDistance} km (jarak garis lurus)`;
    pickupDistanceEl.classList.remove("hidden");
    pickupCostValueEl.textContent = formatRupiah(shippingCost);
    pickupCostEl.classList.remove("hidden");
    updateCheckoutSummaryTotal(shippingCost);
    pickupMapEl.classList.remove("hidden");
    pickupMapEl.innerHTML = `<iframe title="Lokasi jemput pesanan" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=${latitude},${longitude}&z=15&output=embed"></iframe>`;
  };

  deliveryRadios.forEach((radio) => radio.addEventListener("change", updatePickupDisplay));

  $("#coUseLocationBtn")?.addEventListener("click", () => {
    if (!navigator.geolocation) {
      showToast("Browser tidak mendukung lokasi. Isi alamat jemput secara manual.", "error");
      return;
    }
    const button = $("#coUseLocationBtn");
    button.disabled = true;
    button.textContent = "Mengambil lokasi...";
    navigator.geolocation.getCurrentPosition(
      (position) => {
        updateCustomerPickupLocation(position.coords.latitude, position.coords.longitude);
        button.disabled = false;
        button.innerHTML = '<i data-lucide="map-pin"></i> Lokasi Tersimpan';
        refreshIcons();
      },
      () => {
        button.disabled = false;
        button.innerHTML = '<i data-lucide="map-pin"></i> Gunakan Lokasi Saya';
        refreshIcons();
        showToast("Lokasi tidak dapat diambil. Aktifkan izin lokasi atau isi alamat jemput.", "error");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 300000 }
    );
  });

  $("#openCartBtn")?.addEventListener("click", openCartDrawer);
  $("#closeCartBtn")?.addEventListener("click", closeCartDrawer);
  $("#cartOverlay")?.addEventListener("click", closeCartDrawer);
  $("#openCheckoutBtn")?.addEventListener("click", openCheckoutModal);

  $("#checkoutForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const name = $("#coName").value.trim();
    const phone = $("#coPhone").value.trim();
    const deliveryMethod = $('input[name="coDeliveryMethod"]:checked')?.value || "store";
    const pickupAddress = $("#coPickupAddress")?.value.trim() || "";
    const notes = $("#coNotes").value.trim() || "-";

    if (!isValidCustomerName(name)) {
      showToast("Nama harus berisi 2-100 karakter yang valid.", "error");
      $("#coName").focus();
      return;
    }

    if (!isValidIndonesianPhone(phone)) {
      showToast("Masukkan nomor WhatsApp Indonesia yang valid, misalnya 0812xxxx atau +62812xxxx.", "error");
      $("#coPhone").focus();
      return;
    }

    let delivery = "Diantar ke toko";
    let shippingCost = 0;
    let distanceKm = 0;
    let pickupCoordinates = null;

    if (deliveryMethod === "pickup") {
      if (!pickupAddress) {
        showToast("Mohon isi alamat lokasi jemput.", "error");
        $("#coPickupAddress")?.focus();
        return;
      }
      if (!customerPickupLocation) {
        showToast("Gunakan lokasi saya untuk menentukan titik jemput dan ongkir.", "error");
        $("#coUseLocationBtn")?.focus();
        return;
      }
      distanceKm = Math.max(1, Math.ceil(haversineDistanceKm(STORE_LOCATION, customerPickupLocation)));
      shippingCost = distanceKm * 2000;
      pickupCoordinates = customerPickupLocation;
      delivery = `Jemput di lokasi saya - ${pickupAddress}`;
    }

    const submitBtn = $("#coSubmitBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Memproses Pesanan...";

    const total = getCartTotal();
    const itemsCopy = cart.map((i) => ({
      name: i.name,
      qty: i.qty,
      price: Number(i.price)
    }));

    const payload = {
      orderKind: "Order Katalog / Sparepart",
      name,
      phone,
      phoneNormalized: normalizePhone(phone),
      subject: itemsCopy.map((i) => `${i.name} (${i.qty}x)`).join(", "),
      category: "Checkout Katalog",
      delivery,
      deliveryMethod,
      pickupAddress: deliveryMethod === "pickup" ? pickupAddress : "",
      pickupLatitude: pickupCoordinates?.lat || null,
      pickupLongitude: pickupCoordinates?.lng || null,
      pickupDistanceKm: distanceKm,
      shippingCost,
      notes,
      items: itemsCopy,
      total: total + shippingCost,
      subtotal: total,
      status: "Diterima",
      adminNote: "",
      estimatedCost: formatRupiah(total + shippingCost),
      createdAt: new Date().toISOString()
    };

    try {
      const savedPayload = await saveTicket(payload);
      const ticketCode = savedPayload.ticketCode;
      saveLocalTicketBackup(savedPayload);

      const waLines = [
        `Halo ${SITE_CONFIG.brandName}, saya telah melakukan *Checkout Pesanan* di wawancellcomp.my.id.`,
        ``,
        `Kode Pesanan: *${ticketCode}*`,
        `Nama: ${name}`,
        `Pengambilan/Alamat: ${delivery}`,
        shippingCost ? `Ongkir perkiraan: *${formatRupiah(shippingCost)}* (${distanceKm} km)` : "",
        `Catatan: ${notes}`,
        ``,
        `*Daftar Pesanan:*`,
        ...itemsCopy.map((i) => `- ${i.name} (${i.qty}×) = ${formatRupiah(i.price * i.qty)}`),
        ``,
        `*Estimasi Total: ${formatRupiah(total + shippingCost)}*`
      ];

      $("#coOrderCode").textContent = ticketCode;
      $("#coWaLink").href = `https://wa.me/${SITE_CONFIG.waNumber}?text=${encodeURIComponent(waLines.join("\n"))}`;

      cart = [];
      persistCart();
      $("#checkoutForm").reset();
      $("#checkoutForm").classList.add("hidden");
      $("#coSuccessView").classList.remove("hidden");
      showToast(`Pesanan ${ticketCode} tersimpan!`, "success");
    } catch (err) {
      console.error("Checkout Firebase error:", err);
      showToast("Gagal menyimpan pesanan ke Firebase. Periksa Rules database.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Konfirmasi Pesanan";
    }
  });
}

// ==========================================================================
// 11. LACAK ORDER REAL-TIME (AMAN DENGAN PRODUCTION RULES)
// ==========================================================================
function getStatusBadgeClass(status = "") {
  const s = status.toLowerCase();
  if (s.includes("selesai") || s.includes("siap")) return "status-selesai";
  if (s.includes("proses") || s.includes("kerjakan") || s.includes("cek")) return "status-proses";
  return "status-baru";
}

function renderTrackCards(records) {
  const resultEl = $("#trackResult");
  if (!records || records.length === 0) {
    resultEl.innerHTML = `<p class="track-placeholder">Data tidak ditemukan. Masukkan <strong>Kode Tiket</strong> Anda secara lengkap (contoh: <strong>A1234</strong>).</p>`;
    return;
  }

  resultEl.innerHTML = records
    .map(
      (r) => `
      <div class="track-card">
        <div class="track-card-head">
          <div>
            <strong>${escapeHTML(r.ticketCode)}</strong>
            <div style="font-size:0.78rem;color:#545d6c;">${escapeHTML(r.orderKind || "Order")}</div>
          </div>
          <span class="track-status-badge ${getStatusBadgeClass(r.status)}">${escapeHTML(r.status || "Diterima")}</span>
        </div>

        <div class="track-meta-grid">
          <div><span>Pelanggan</span><strong>${escapeHTML(r.name || "-")}</strong></div>
          <div><span>Waktu Masuk</span><strong>${formatDateID(r.createdAt)}</strong></div>
          <div><span>Layanan / Item</span><strong>${escapeHTML(r.subject || r.category || "-")}</strong></div>
          <div><span>${r.estimatedCost || r.total ? "Estimasi Biaya" : "Jadwal"}</span><strong>${escapeHTML(r.estimatedCost || (r.total ? formatRupiah(r.total) : (r.schedule || "-")))}</strong></div>
        </div>

        ${r.notes ? `<p style="font-size:0.82rem;color:#545d6c;margin-bottom:8px;"><strong>Keluhan / Catatan:</strong> ${escapeHTML(r.notes)}</p>` : ""}

        ${
          r.adminNote
            ? `<p style="font-size:0.82rem;color:#141820;background:#fef3c7;padding:9px 12px;border-radius:8px;margin-bottom:10px;"><strong>Update Teknisi / Admin:</strong> ${escapeHTML(r.adminNote)}</p>`
            : ""
        }

        ${
          r.attachmentUrl
            ? `<a href="${escapeHTML(r.attachmentUrl)}" target="_blank" rel="noopener" class="track-attachment-link">
                 <i data-lucide="paperclip" class="icon-xs"></i> Lihat Lampiran (${escapeHTML(r.attachmentName || "File")})
               </a>`
            : ""
        }
      </div>
    `
    )
    .join("");

  refreshIcons();
}

function initTrackModal() {
  const openTrack = () => {
    $("#trackInput").placeholder = "Masukkan Kode Tiket (contoh: A1234)";
    openAccessibleModal("trackModal", document.activeElement, "#trackInput");
  };

  $("#openTrackBtn")?.addEventListener("click", openTrack);
  $("#footerTrackBtn")?.addEventListener("click", openTrack);

  $$("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      closeAccessibleModal(btn.dataset.closeModal);
    });
  });

  $$(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) closeAccessibleModal(backdrop.id);
    });
  });

  $("#trackForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawQuery = $("#trackInput").value.trim();
    if (!rawQuery) return;

    const resultEl = $("#trackResult");
    resultEl.innerHTML = `<p class="track-placeholder">Mencari tiket di server ${escapeHTML(SITE_CONFIG.brandName)}...</p>`;

    // Keep legacy ticket codes trackable while accepting compact letter-and-digit codes.
    let normalizedCode = rawQuery.toUpperCase();
    if (/^[0-9]{6}$/.test(normalizedCode)) {
      normalizedCode = `WWN-${normalizedCode}`;
    }
    normalizedCode = normalizedCode.replace(/^([A-Z])[- ]?([0-9]{4})$/, "$1$2");

    const phoneQuery = normalizePhone(rawQuery);

    try {
      const dbRef = ref(db);

      // Lookup langsung per-tiket (bekerja 100% aman dengan Production Rules tanpa expose list pelanggan)
      if (/^(?:[A-Z][0-9]{4}|WWN-[0-9]{6})$/.test(normalizedCode)) {
        const snap = await get(child(dbRef, `${RTDB_TICKETS}/${normalizedCode}`));
        if (snap.exists()) {
          renderTrackCards([snap.val()]);
          return;
        } else {
          renderTrackCards([]);
          return;
        }
      }

      // Jika pengguna memasukkan nomor WA, cek cache lokal perangkat terlebih dahulu
      const localMatches = JSON.parse(localStorage.getItem("wwn_tickets_cache") || "[]").filter(
        (item) =>
          String(item.ticketCode || "").toUpperCase() === normalizedCode ||
          (phoneQuery.length >= 6 && String(item.phoneNormalized || "").includes(phoneQuery))
      );

      if (localMatches.length > 0) {
        // Segarkan status terbaru tiap tiket lokal langsung dari Firebase
        const refreshed = await Promise.all(
          localMatches.map(async (m) => {
            try {
              const s = await get(child(dbRef, `${RTDB_TICKETS}/${m.ticketCode}`));
              return s.exists() ? s.val() : m;
            } catch {
              return m;
            }
          })
        );
        renderTrackCards(refreshed);
        return;
      }

      resultEl.innerHTML = `<p class="track-placeholder">Demi privasi data pelanggan, silakan masukkan <strong>Kode Tiket</strong> lengkap (contoh: <strong>A1234</strong>) untuk melacak status secara real-time.</p>`;
    } catch (err) {
      console.error("Track Firebase error:", err);
      resultEl.innerHTML = `<p class="track-placeholder">Gagal mengakses database. Pastikan koneksi internet aktif dan Kode Tiket sudah benar.</p>`;
    }
  });
}

// ==========================================================================
// 12. FAQ ACCORDION & BOOTSTRAP
// ==========================================================================
function renderFAQ() {
  const list = $("#faqList");
  if (!list) return;

  list.innerHTML = FAQ_DATA.map(
    (item, idx) => `
    <div class="faq-item ${idx === 0 ? "open" : ""}">
      <button type="button" class="faq-question" aria-expanded="${idx === 0}" aria-controls="faq-answer-${idx}">
        <span>${escapeHTML(item.q)}</span>
        <i data-lucide="plus" class="faq-icon"></i>
      </button>
      <div class="faq-answer" id="faq-answer-${idx}" aria-hidden="${idx !== 0}">
        <div class="faq-answer-inner">${escapeHTML(item.a)}</div>
      </div>
    </div>
  `
  ).join("");

  list.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const parent = btn.closest(".faq-item");
      const isOpen = parent.classList.contains("open");
      list.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
      list.querySelectorAll(".faq-question").forEach((question) => question.setAttribute("aria-expanded", "false"));
      list.querySelectorAll(".faq-answer").forEach((answer) => answer.setAttribute("aria-hidden", "true"));
      if (!isOpen) {
        parent.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        parent.querySelector(".faq-answer").setAttribute("aria-hidden", "false");
      }
    });
  });

  refreshIcons();
}

document.addEventListener("DOMContentLoaded", () => {
  initKeyboardAccessibility();
  const yearEl = $("#currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  injectDiagnosticStyles();
  initNavbar();
  initScrollReveal();
  initHeroInteractive();
  renderCatalog("all");
  renderBundles();
  renderTestimonials();
  initQuickJumpLinks();
  renderDiagnosticMenu();
  initBookingForm();
  initCartAndCheckout();
  initTrackModal();
  initBundleDiscountModal();
  renderFAQ();
  refreshIcons();

  // Sinkronkan pengaturan, harga, katalog, bundling, testimoni & FAQ dari Firebase
  syncLiveDataFromFirebase();
});
