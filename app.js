/* ==========================================================================
   WAWANCELLCOMP — MAIN APPLICATION SCRIPT
   Domain : wawancellcomp.my.id
   Backend: Firebase Realtime Database + Cloudinary Upload
   ========================================================================== */

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getDatabase,
  ref,
  set,
  get,
  child
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-database.js";

// ==========================================================================
// 1. KONFIGURASI FIREBASE, CLOUDINARY & KONTAK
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

const STORE_WA = "6282211882667";
const STUDIO_URL = "https://photobooth.wawancellcomp.my.id";
const RTDB_NODE = "wawancellcomp/tickets";

// Inisialisasi Firebase
const firebaseApp = initializeApp(firebaseConfig);
const db = getDatabase(firebaseApp);

// ==========================================================================
// 2. DATA KONTEN (HERO, KATALOG, BUNDLING, KUIS, FAQ)
// ==========================================================================
const HERO_MODES = {
  service: {
    themeClass: "theme-service",
    badge: "WAWANCELLCOMP • SEI KAMAH II",
    title: "Presisi dalam perbaikan.<br /><em>Sempurna</em> dalam setiap cetak.",
    subtitle:
      "Pusat solusi teknologi dan kreativitas terpadu: Service PC & Laptop bergaransi, Sparepart Original & Logitech Wireless, Percetakan resolusi tinggi, hingga Studio Foto modern.",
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
    badge: "SPAREPART & LOGITECH WIRELESS",
    title: "Upgrade kecepatan.<br />Kerja <em>tanpa batas kabel.</em>",
    subtitle:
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
    badge: "PERCETAKAN RESOLUSI TINGGI",
    title: "Warna tajam.<br />Detail <em>rapi & berkelas.</em>",
    subtitle:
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
    badge: "STUDIO FOTO & PHOTOBOOTH",
    title: "Abadikan momen.<br /><em>Ekspresikan gaya Anda.</em>",
    subtitle:
      "Pesan sesi Studio Foto & Photobooth secara praktis melalui portal khusus kami di photobooth.wawancellcomp.my.id.",
    ctaPrimaryText: "Buka Studio Photobooth",
    ctaPrimaryHref: STUDIO_URL,
    ctaPrimaryExternal: true,
    ctaSecondaryText: "Info Lokasi Toko",
    ctaSecondaryHref: "#kontak",
    visualTag: "LAYANAN UNGGULAN 03",
    visualIcon: "aperture",
    visualTitle: "Studio Foto",
    visualDesc:
      "Portal resmi reservasi sesi foto, pilihan frame kreatif, dan akses galeri digital langsung di photobooth.wawancellcomp.my.id.",
    specs: [
      { label: "Portal", value: "Photobooth" },
      { label: "Cetak", value: "Instan" },
      { label: "Akses", value: "Online 24/7" }
    ]
  }
};

// Katalog Produk & Jasa (Menonjolkan Service, Sparepart SSD/HDD/RAM + 1 merek Wireless 'Logitech', dan Percetakan)
const CATALOG_ITEMS = [
  // SERVICE PC / LAPTOP
  {
    id: "srv-install",
    category: "service",
    categoryLabel: "Service PC/Laptop",
    brand: "Bergaransi",
    icon: "laptop",
    name: "Instal Ulang OS & Aplikasi Kerja",
    desc: "Windows bersih, driver lengkap, Office, antivirus & optimasi performa.",
    price: 75000,
    unit: "/ unit"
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
    unit: "/ unit"
  },
  {
    id: "srv-diagnosa",
    category: "service",
    categoryLabel: "Service PC/Laptop",
    brand: "Hardware",
    icon: "wrench",
    name: "Perbaikan Hardware / Ganti LCD & Keyboard",
    desc: "Pengecekan kerusakan menyeluruh dengan estimasi biaya transparan.",
    price: 100000,
    unit: "mulai dari"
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
    unit: "mulai dari"
  },

  // SPAREPART PC / LAPTOP (SSD, HDD, RAM, + 1 Merek Wireless: Logitech)
  {
    id: "sp-ssd-256",
    category: "sparepart",
    categoryLabel: "Sparepart",
    brand: "Upgrade Cepat",
    icon: "hard-drive",
    name: "SSD 256GB (SATA / NVMe)",
    desc: "Booting laptop hingga 5x lebih cepat. Gratis jasa pasang + cloning/instal.",
    price: 365000,
    unit: "/ pcs"
  },
  {
    id: "sp-hdd-1tb",
    category: "sparepart",
    categoryLabel: "Sparepart",
    brand: "Storage Besar",
    icon: "database",
    name: "HDD 1TB Internal / Eksternal",
    desc: "Kapasitas lega untuk arsip foto, video, dan file kerja jangka panjang.",
    price: 720000,
    unit: "/ pcs"
  },
  {
    id: "sp-ram-8gb",
    category: "sparepart",
    categoryLabel: "Sparepart",
    brand: "Multitasking",
    icon: "memory-stick",
    name: "RAM 8GB DDR4 Laptop / PC",
    desc: "Lancar membuka banyak tab browser, desain, dan aplikasi kantor sekaligus.",
    price: 340000,
    unit: "/ keping"
  },
  {
    id: "sp-logitech-combo",
    category: "sparepart",
    categoryLabel: "Sparepart Wireless",
    brand: "Logitech",
    icon: "keyboard",
    name: "Logitech Wireless Keyboard & Mouse Combo",
    desc: "Paket Keyboard + Mouse nirkabel 2.4GHz original Logitech, plug & play.",
    price: 265000,
    unit: "/ set"
  },
  {
    id: "sp-logitech-mouse",
    category: "sparepart",
    categoryLabel: "Sparepart Wireless",
    brand: "Logitech",
    icon: "mouse",
    name: "Logitech Wireless Mouse M170 / M185",
    desc: "Desain ergonomis, respons presisi, daya tahan baterai hingga 12 bulan.",
    price: 135000,
    unit: "/ pcs"
  },

  // PERCETAKAN (Dokumen, Spanduk, Banner, Foto, Sertifikat)
  {
    id: "prt-dokumen",
    category: "percetakan",
    categoryLabel: "Percetakan",
    brand: "Cepat & Rapi",
    icon: "file-text",
    name: "Cetak Dokumen & Skripsi (Paket 50 Lbr)",
    desc: "Print HVS A4/F4 hitam-putih atau warna, hasil tajam + opsi jilid rapi.",
    price: 25000,
    unit: "/ paket"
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
    unit: "/ meter"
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
    unit: "/ set"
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
    unit: "/ paket"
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
    unit: "/ 10 lbr"
  }
];

// Paket Bundling Hemat
const BUNDLES = [
  {
    id: "bnd-ngebut",
    featured: true,
    badge: "PALING POPULER",
    title: "Paket Laptop Ngebut",
    desc: "Solusi tuntas untuk laptop lemot agar kembali responsif seperti baru.",
    items: [
      "SSD 256GB Original + Pemasangan",
      "Instal Ulang OS & Aplikasi Kerja",
      "Cleaning Kipas & Ganti Thermal Paste"
    ],
    oldPrice: 525000,
    price: 465000
  },
  {
    id: "bnd-workstation",
    featured: false,
    badge: "PRODUKTIVITAS",
    title: "Paket Kerja Logitech",
    desc: "Upgrade kenyamanan meja kerja Anda tanpa kabel kusut dan bebas lag.",
    items: [
      "Logitech Wireless Keyboard & Mouse Combo",
      "RAM 8GB DDR4 + Jasa Pasang",
      "Cek Kesehatan Sistem Gratis"
    ],
    oldPrice: 605000,
    price: 555000
  },
  {
    id: "bnd-event",
    featured: false,
    badge: "ACARA & LEMBAGA",
    title: "Paket Cetak Event Lengkap",
    desc: "Sekali pesan untuk kebutuhan spanduk, banner, dan sertifikat kegiatan.",
    items: [
      "1 Spanduk Acara (3×1 meter)",
      "1 Set X-Banner 60×160 cm",
      "20 Lembar Sertifikat Kertas Premium"
    ],
    oldPrice: 275000,
    price: 235000
  }
];

// Opsi Dropdown Form Booking sesuai Tab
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

// Kuis Rekomendasi 2 Langkah
const QUIZ_STEP_1 = {
  stepLabel: "LANGKAH 1 DARI 2",
  question: "Apa kebutuhan utama Anda saat ini?",
  options: [
    { id: "service", title: "Perbaiki / Upgrade PC & Laptop", desc: "Lemot, rusak, instal ulang, atau butuh SSD/RAM/Logitech." },
    { id: "percetakan", title: "Kebutuhan Percetakan", desc: "Dokumen, spanduk, banner, cetak foto, atau sertifikat." },
    { id: "studio", title: "Studio Foto & Photobooth", desc: "Sesi foto studio, foto grup, atau cetak photobooth." },
    { id: "konsul", title: "Ingin Konsultasi Dulu", desc: "Belum yakin kerusakannya atau ingin tanya estimasi biaya." }
  ]
};

const QUIZ_STEP_2 = {
  service: {
    stepLabel: "LANGKAH 2 DARI 2",
    question: "Kendala apa yang paling terasa pada perangkat Anda?",
    options: [
      { id: "srv_lemot", title: "Booting & Buka Aplikasi Sangat Lambat", desc: "Ingin laptop kembali cepat tanpa beli baru." },
      { id: "srv_rusak", title: "Kerusakan Fisik / Mati / Error OS", desc: "LCD, keyboard, baterai, atau gagal masuk Windows." },
      { id: "srv_logitech", title: "Butuh Keyboard / Mouse Wireless Baru", desc: "Cari aksesoris nirkabel awet untuk kerja harian." }
    ]
  },
  percetakan: {
    stepLabel: "LANGKAH 2 DARI 2",
    question: "Media cetak mana yang sedang Anda perlukan?",
    options: [
      { id: "prt_besar", title: "Spanduk & Banner Promosi / Acara", desc: "Untuk toko, kegiatan yayasan, atau event." },
      { id: "prt_dok", title: "Dokumen, Sertifikat, atau Cetak Foto", desc: "File siap cetak untuk kantor, sekolah, atau pribadi." }
    ]
  },
  studio: {
    stepLabel: "LANGKAH 2 DARI 2",
    question: "Siap melihat paket Studio Foto & Photobooth kami?",
    options: [
      { id: "std_go", title: "Ya, Arahkan ke Portal Photobooth", desc: "Langsung buka photobooth.wawancellcomp.my.id." }
    ]
  },
  konsul: {
    stepLabel: "LANGKAH 2 DARI 2",
    question: "Bagaimana cara konsultasi yang paling nyaman bagi Anda?",
    options: [
      { id: "ksl_form", title: "Kirim Form + Upload Foto di Web", desc: "Otomatis dapat kode tiket lacak status." },
      { id: "ksl_wa", title: "Chat Langsung via WhatsApp", desc: "Respon cepat langsung dengan admin WAWANCELLCOMP." }
    ]
  }
};

const QUIZ_RESULTS = {
  srv_lemot: {
    tag: "REKOMENDASI TERBAIK",
    title: "Paket Laptop Ngebut (SSD + Instal Ulang)",
    desc: "Mengganti HDD lama ke SSD 256GB ditambah instalasi bersih dapat mempercepat kinerja laptop hingga 5× lipat dengan biaya jauh lebih hemat daripada membeli perangkat baru.",
    primaryText: "Tambah Paket ke Keranjang",
    actionType: "add_bundle",
    actionPayload: "bnd-ngebut"
  },
  srv_rusak: {
    tag: "REKOMENDASI SERVIS",
    title: "Booking Diagnosa & Reparasi PC/Laptop",
    desc: "Kirimkan detail gejala beserta foto kondisi perangkat melalui form booking kami agar teknisi segera menyiapkan estimasi waktu dan biaya terbaik.",
    primaryText: "Isi Form Booking Servis",
    actionType: "booking",
    actionPayload: "service"
  },
  srv_logitech: {
    tag: "AKSESORIS REKOMENDASI",
    title: "Logitech Wireless Keyboard & Mouse",
    desc: "Kami menghadirkan satu merek unggulan terpercaya untuk perangkat nirkabel: Logitech. Stabil, hemat baterai, dan nyaman digunakan seharian.",
    primaryText: "Lihat Produk Logitech",
    actionType: "filter",
    actionPayload: "sparepart"
  },
  prt_besar: {
    tag: "REKOMENDASI CETAK",
    title: "Order Spanduk & X-Banner High-Res",
    desc: "Unggah file desain Anda langsung di form Order Percetakan—proses cepat, warna tajam, dan tahan cuaca untuk kebutuhan acara maupun promosi.",
    primaryText: "Upload File & Order Cetak",
    actionType: "booking",
    actionPayload: "percetakan"
  },
  prt_dok: {
    tag: "REKOMENDASI CETAK",
    title: "Layanan Cetak Dokumen, Foto & Sertifikat",
    desc: "Kirim file PDF atau gambar Anda secara online tanpa antre. Anda bisa memantau status cetak lewat kode tiket dan ambil saat sudah selesai.",
    primaryText: "Order Percetakan Sekarang",
    actionType: "booking",
    actionPayload: "percetakan"
  },
  std_go: {
    tag: "STUDIO FOTO & PHOTOBOOTH",
    title: "Portal Resmi photobooth.wawancellcomp.my.id",
    desc: "Seluruh pemesanan jadwal sesi foto, paket photobooth, dan galeri digital tersedia langsung di subdomain Studio Foto kami.",
    primaryText: "Buka photobooth.wawancellcomp.my.id",
    actionType: "external",
    actionPayload: STUDIO_URL
  },
  ksl_form: {
    tag: "KONSULTASI TERDATA",
    title: "Form Konsultasi Online + Upload Foto",
    desc: "Lampirkan foto kendala perangkat atau contoh cetakan Anda. Sistem akan memberi kode tiket unik untuk pelacakan status.",
    primaryText: "Buka Form Konsultasi",
    actionType: "booking",
    actionPayload: "service"
  },
  ksl_wa: {
    tag: "RESPON CEPAT",
    title: "Hubungi Admin via WhatsApp",
    desc: "Diskusikan kebutuhan servis, ketersediaan sparepart Logitech, atau ukuran cetak langsung dengan tim WAWANCELLCOMP.",
    primaryText: "Chat WhatsApp 0822-1188-2667",
    actionType: "external",
    actionPayload: `https://wa.me/${STORE_WA}?text=${encodeURIComponent("Halo WAWANCELLCOMP, saya ingin konsultasi layanan.")}`
  }
};

// FAQ
const FAQ_DATA = [
  {
    q: "Apakah bisa konsultasi kerusakan laptop sebelum dibawa ke toko?",
    a: "Bisa. Gunakan form Booking & Konsultasi di website ini, tuliskan keluhan dan unggah foto kerusakan (opsional), atau hubungi langsung WhatsApp kami di 0822-1188-2667."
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
    a: "Setelah mengirim form atau checkout, Anda akan menerima kode tiket (contoh: WWN-482910). Klik tombol 'Lacak Order' di bagian atas website dan masukkan kode tiket atau nomor WhatsApp Anda."
  }
];

// ==========================================================================
// 3. STATE APLIKASI
// ==========================================================================
let cart = JSON.parse(localStorage.getItem("wwn_cart_v1") || "[]");
let activeCatalogFilter = "all";
let uploadedAttachment = null; // { url, name, resourceType }

// ==========================================================================
// 4. UTILITAS
// ==========================================================================
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

function formatRupiah(num) {
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

function generateTicketCode() {
  const randomDigits = Math.floor(100000 + Math.random() * 900000);
  return `WWN-${randomDigits}`;
}

function normalizePhone(phone) {
  return String(phone || "").replace(/\D/g, "");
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
    return new Date(isoString).toLocaleString("id-ID", {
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

// ==========================================================================
// 5. NAVBAR, SCROLL REVEAL & HERO 3D / MODE SWITCHER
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
    mobileMenu.classList.toggle("open");
  });

  $$(".mobile-link").forEach((link) => {
    link.addEventListener("click", () => mobileMenu.classList.remove("open"));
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

  $("#heroBadge").innerHTML = `<span class="pulse-dot"></span><span>${data.badge}</span>`;
  $("#heroTitle").innerHTML = data.title;
  $("#heroSubtitle").textContent = data.subtitle;

  const ctaPrimary = $("#heroCtaPrimary");
  ctaPrimary.href = data.ctaPrimaryHref;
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
    btn.classList.toggle("active", btn.dataset.mode === modeKey);
  });

  refreshIcons();
}

function initHeroInteractive() {
  $$(".hero-mode-btn").forEach((btn) => {
    btn.addEventListener("click", () => setHeroMode(btn.dataset.mode));
  });

  // Efek 3D Tilt ringan pada kartu showcase Hero
  const card = $("#heroVisualCard");
  if (!card) return;

  card.addEventListener("mousemove", (e) => {
    const rect = card.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const rotateY = ((x / rect.width) - 0.5) * 14;
    const rotateX = ((y / rect.height) - 0.5) * -14;
    card.style.transform = `rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
  });

  card.addEventListener("mouseleave", () => {
    card.style.transform = "rotateX(0deg) rotateY(0deg)";
  });
}

// ==========================================================================
// 6. KATALOG & PAKET BUNDLING
// ==========================================================================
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
            <span class="catalog-cat-tag">${item.categoryLabel}</span>
            <span class="catalog-brand-badge">${item.brand}</span>
          </div>
          <div class="catalog-icon-box">
            <i data-lucide="${item.icon}"></i>
          </div>
          <h3 class="catalog-title">${item.name}</h3>
          <p class="catalog-desc">${item.desc}</p>
        </div>

        <div>
          <div class="catalog-price-row">
            <span class="catalog-price">${formatRupiah(item.price)}</span>
            <span class="catalog-unit">${item.unit}</span>
          </div>
          <div class="catalog-card-actions">
            <button type="button" class="btn btn-dark btn-sm" data-add-cart="${item.id}">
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
      if (item) addToCart({ id: item.id, name: item.name, price: item.price });
    });
  });

  refreshIcons();
}

function renderBundles() {
  const container = $("#bundleList");
  if (!container) return;

  container.innerHTML = BUNDLES.map((b) => {
    const saveAmount = b.oldPrice - b.price;
    return `
      <article class="bundle-card ${b.featured ? "featured" : ""}">
        <div>
          <span class="bundle-badge">${b.badge}</span>
          <h3 class="bundle-title">${b.title}</h3>
          <p class="bundle-desc">${b.desc}</p>
          <ul class="bundle-items-list">
            ${b.items.map((it) => `<li><i data-lucide="check-circle-2"></i><span>${it}</span></li>`).join("")}
          </ul>
        </div>
        <div>
          <div class="bundle-price-block">
            <span class="bundle-old-price">${formatRupiah(b.oldPrice)}</span>
            <span class="bundle-save-tag">Hemat ${formatRupiah(saveAmount)}</span>
            <span class="bundle-new-price">${formatRupiah(b.price)}</span>
          </div>
          <button type="button" class="btn btn-gold btn-block" data-add-bundle="${b.id}">
            Pilih Paket Ini
          </button>
        </div>
      </article>
    `;
  }).join("");

  container.querySelectorAll("[data-add-bundle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bundle = BUNDLES.find((b) => b.id === btn.dataset.addBundle);
      if (bundle) {
        addToCart({ id: bundle.id, name: bundle.title, price: bundle.price });
        openCartDrawer();
      }
    });
  });

  refreshIcons();
}

function initQuickJumpLinks() {
  $$(".catalog-filter-btn").forEach((btn) => {
    btn.addEventListener("click", () => renderCatalog(btn.dataset.filter));
  });

  $$("[data-jump-filter]").forEach((el) => {
    el.addEventListener("click", () => {
      renderCatalog(el.dataset.jumpFilter);
    });
  });

  $$("[data-preselect-booking]").forEach((el) => {
    el.addEventListener("click", () => {
      setBookingTab(el.dataset.preselectBooking);
    });
  });
}

// ==========================================================================
// 7. KUIS REKOMENDASI INTERAKTIF
// ==========================================================================
function renderQuizStep1() {
  const stepsEl = $("#quizStepsContainer");
  const resultEl = $("#quizResultContainer");
  stepsEl.classList.remove("hidden");
  resultEl.classList.add("hidden");

  stepsEl.innerHTML = `
    <span class="quiz-step-label">${QUIZ_STEP_1.stepLabel}</span>
    <h3 class="quiz-question">${QUIZ_STEP_1.question}</h3>
    <div class="quiz-options-grid">
      ${QUIZ_STEP_1.options
        .map(
          (opt) => `
        <button type="button" class="quiz-option-btn" data-q1="${opt.id}">
          <strong>${opt.title}</strong>
          <span>${opt.desc}</span>
        </button>
      `
        )
        .join("")}
    </div>
  `;

  stepsEl.querySelectorAll("[data-q1]").forEach((btn) => {
    btn.addEventListener("click", () => renderQuizStep2(btn.dataset.q1));
  });
}

function renderQuizStep2(step1Key) {
  const stepData = QUIZ_STEP_2[step1Key];
  if (!stepData) return;
  const stepsEl = $("#quizStepsContainer");

  stepsEl.innerHTML = `
    <span class="quiz-step-label">${stepData.stepLabel}</span>
    <h3 class="quiz-question">${stepData.question}</h3>
    <div class="quiz-options-grid">
      ${stepData.options
        .map(
          (opt) => `
        <button type="button" class="quiz-option-btn" data-q2="${opt.id}">
          <strong>${opt.title}</strong>
          <span>${opt.desc}</span>
        </button>
      `
        )
        .join("")}
    </div>
    <div style="margin-top:18px;">
      <button type="button" class="btn btn-outline-light btn-sm" id="quizBackBtn">← Kembali</button>
    </div>
  `;

  $("#quizBackBtn")?.addEventListener("click", renderQuizStep1);
  stepsEl.querySelectorAll("[data-q2]").forEach((btn) => {
    btn.addEventListener("click", () => renderQuizResult(btn.dataset.q2));
  });
}

function renderQuizResult(resultKey) {
  const res = QUIZ_RESULTS[resultKey];
  if (!res) return;

  $("#quizStepsContainer").classList.add("hidden");
  const resultEl = $("#quizResultContainer");
  resultEl.classList.remove("hidden");

  resultEl.innerHTML = `
    <div class="quiz-result-box">
      <span class="quiz-result-tag">${res.tag}</span>
      <h3 class="quiz-result-title">${res.title}</h3>
      <p class="quiz-result-desc">${res.desc}</p>
      <div class="quiz-result-actions">
        <button type="button" class="btn btn-gold" id="quizActionBtn">${res.primaryText}</button>
        <button type="button" class="btn btn-outline-light" id="quizRestartBtn">Ulangi Panduan</button>
      </div>
    </div>
  `;

  $("#quizRestartBtn")?.addEventListener("click", renderQuizStep1);
  $("#quizActionBtn")?.addEventListener("click", () => {
    if (res.actionType === "add_bundle") {
      const b = BUNDLES.find((x) => x.id === res.actionPayload);
      if (b) {
        addToCart({ id: b.id, name: b.title, price: b.price });
        openCartDrawer();
      }
    } else if (res.actionType === "booking") {
      setBookingTab(res.actionPayload);
      $("#booking-form-section")?.scrollIntoView({ behavior: "smooth" });
    } else if (res.actionType === "filter") {
      renderCatalog(res.actionPayload);
      $("#katalog")?.scrollIntoView({ behavior: "smooth" });
    } else if (res.actionType === "external") {
      window.open(res.actionPayload, "_blank", "noopener");
    }
  });
}

// ==========================================================================
// 8. CLOUDINARY UPLOAD & BOOKING FORM -> FIREBASE REALTIME DATABASE
// ==========================================================================
function setBookingTab(type) {
  const isPrint = type === "percetakan";
  $("#bkType").value = isPrint ? "percetakan" : "service";

  $$(".booking-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.type === (isPrint ? "percetakan" : "service"));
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

  const response = await fetch(endpoint, {
    method: "POST",
    body: formData
  });

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Upload Cloudinary gagal (${response.status}): ${errText}`);
  }

  return await response.json();
}

function initBookingForm() {
  setBookingTab("service");

  $$(".booking-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => setBookingTab(btn.dataset.type));
  });

  const fileInput = $("#bkFileInput");
  const statusEl = $("#bkUploadStatus");
  const previewEl = $("#bkFilePreview");

  fileInput?.addEventListener("change", async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Batas aman 10MB
    if (file.size > 10 * 1024 * 1024) {
      statusEl.className = "upload-status error";
      statusEl.textContent = "Ukuran file maksimal 10MB. Untuk file lebih besar, cantumkan link Google Drive di catatan.";
      fileInput.value = "";
      return;
    }

    statusEl.className = "upload-status uploading";
    statusEl.textContent = `Mengunggah "${file.name}" ke Cloudinary...`;
    previewEl.classList.add("hidden");

    try {
      const res = await uploadToCloudinary(file);
      uploadedAttachment = {
        url: res.secure_url,
        name: file.name,
        resourceType: res.resource_type
      };

      statusEl.className = "upload-status success";
      statusEl.textContent = "File berhasil diunggah dan siap dilampirkan.";

      const isImage = file.type.startsWith("image/");
      previewEl.innerHTML = `
        <div class="upload-preview-chip">
          ${isImage ? `<img src="${res.secure_url}" alt="Preview" class="upload-preview-thumb" />` : `<i data-lucide="file-check"></i>`}
          <div style="flex:1;overflow:hidden;">
            <strong style="display:block;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${file.name}</strong>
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
    const schedule = $("#bkSchedule").value || "-";
    const notes = $("#bkNotes").value.trim();

    if (!name || !phone || !deviceOrPrint || !notes) {
      showToast("Mohon lengkapi seluruh kolom bertanda bintang (*).", "error");
      return;
    }

    const submitBtn = $("#bkSubmitBtn");
    submitBtn.disabled = true;
    submitBtn.innerHTML = `<span>Menyimpan ke sistem...</span>`;

    const ticketCode = generateTicketCode();
    const payload = {
      ticketCode,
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
      createdAt: new Date().toISOString()
    };

    try {
      await set(ref(db, `${RTDB_NODE}/${ticketCode}`), payload);
      saveLocalTicketBackup(payload);

      // Tampilkan kotak sukses + link WhatsApp otomatis
      $("#bkGeneratedCode").textContent = ticketCode;
      const waMsg = [
        `Halo WAWANCELLCOMP, saya telah mengirim *${payload.orderKind}* melalui wawancellcomp.my.id.`,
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

      $("#bkWaConfirmBtn").href = `https://wa.me/${STORE_WA}?text=${encodeURIComponent(waMsg)}`;
      form.classList.add("hidden");
      $("#bkSuccessBox").classList.remove("hidden");
      showToast(`Tiket ${ticketCode} berhasil terdaftar!`, "success");
    } catch (err) {
      console.error("Firebase save error:", err);
      showToast("Gagal menyimpan ke Firebase. Periksa aturan Realtime Database Anda.", "error");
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

// Backup lokal agar pengguna tetap cepat mengecek tiket barunya
function saveLocalTicketBackup(ticketObj) {
  const existing = JSON.parse(localStorage.getItem("wwn_tickets_cache") || "[]");
  existing.unshift(ticketObj);
  localStorage.setItem("wwn_tickets_cache", JSON.stringify(existing.slice(0, 20)));
}

// ==========================================================================
// 9. KERANJANG BELANJA & QUICK CHECKOUT -> FIREBASE REALTIME DATABASE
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
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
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
          <strong>${item.name}</strong>
          <span>${formatRupiah(item.price)}</span>
        </div>
        <div class="cart-item-controls">
          <button type="button" class="qty-btn" data-qty-minus="${item.id}" aria-label="Kurangi">−</button>
          <span class="qty-val">${item.qty}</span>
          <button type="button" class="qty-btn" data-qty-plus="${item.id}" aria-label="Tambah">+</button>
          <button type="button" class="remove-item-btn" data-remove-id="${item.id}" aria-label="Hapus">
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
  $("#cartOverlay").classList.remove("hidden");
  $("#cartDrawer").classList.add("open");
}

function closeCartDrawer() {
  $("#cartOverlay").classList.add("hidden");
  $("#cartDrawer").classList.remove("open");
}

function openCheckoutModal() {
  closeCartDrawer();
  const summaryEl = $("#coOrderSummary");
  summaryEl.innerHTML = `
    ${cart
      .map(
        (i) => `
      <div class="co-summary-row">
        <span>${i.name} × ${i.qty}</span>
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
  $("#checkoutModal").classList.remove("hidden");
}

function initCartAndCheckout() {
  renderCart();

  $("#openCartBtn")?.addEventListener("click", openCartDrawer);
  $("#closeCartBtn")?.addEventListener("click", closeCartDrawer);
  $("#cartOverlay")?.addEventListener("click", closeCartDrawer);
  $("#openCheckoutBtn")?.addEventListener("click", openCheckoutModal);

  $("#checkoutForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    if (cart.length === 0) return;

    const name = $("#coName").value.trim();
    const phone = $("#coPhone").value.trim();
    const delivery = $("#coDelivery").value.trim();
    const notes = $("#coNotes").value.trim() || "-";

    if (!name || !phone || !delivery) {
      showToast("Mohon lengkapi nama, nomor WhatsApp, dan metode pengambilan.", "error");
      return;
    }

    const submitBtn = $("#coSubmitBtn");
    submitBtn.disabled = true;
    submitBtn.textContent = "Memproses Pesanan...";

    const ticketCode = generateTicketCode();
    const total = getCartTotal();
    const itemsCopy = cart.map((i) => ({
      name: i.name,
      qty: i.qty,
      price: i.price
    }));

    const payload = {
      ticketCode,
      orderKind: "Order Katalog / Sparepart",
      name,
      phone,
      phoneNormalized: normalizePhone(phone),
      subject: itemsCopy.map((i) => `${i.name} (${i.qty}x)`).join(", "),
      category: "Checkout Katalog",
      delivery,
      notes,
      items: itemsCopy,
      total,
      status: "Diterima",
      createdAt: new Date().toISOString()
    };

    try {
      await set(ref(db, `${RTDB_NODE}/${ticketCode}`), payload);
      saveLocalTicketBackup(payload);

      const waLines = [
        `Halo WAWANCELLCOMP, saya telah melakukan *Checkout Pesanan* di wawancellcomp.my.id.`,
        ``,
        `Kode Pesanan: *${ticketCode}*`,
        `Nama: ${name}`,
        `Pengambilan/Alamat: ${delivery}`,
        `Catatan: ${notes}`,
        ``,
        `*Daftar Pesanan:*`,
        ...itemsCopy.map((i) => `- ${i.name} (${i.qty}×) = ${formatRupiah(i.price * i.qty)}`),
        ``,
        `*Estimasi Total: ${formatRupiah(total)}*`
      ];

      $("#coOrderCode").textContent = ticketCode;
      $("#coWaLink").href = `https://wa.me/${STORE_WA}?text=${encodeURIComponent(waLines.join("\n"))}`;

      cart = [];
      persistCart();
      $("#checkoutForm").reset();
      $("#checkoutForm").classList.add("hidden");
      $("#coSuccessView").classList.remove("hidden");
      showToast(`Pesanan ${ticketCode} tersimpan!`, "success");
    } catch (err) {
      console.error("Checkout Firebase error:", err);
      showToast("Gagal menyimpan pesanan ke Firebase. Coba lagi.", "error");
    } finally {
      submitBtn.disabled = false;
      submitBtn.textContent = "Konfirmasi Pesanan";
    }
  });
}

// ==========================================================================
// 10. LACAK ORDER REAL-TIME (FIREBASE REALTIME DATABASE)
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
    resultEl.innerHTML = `<p class="track-placeholder">Data tidak ditemukan. Pastikan kode tiket (mis. <strong>WWN-123456</strong>) atau nomor WhatsApp sudah sesuai.</p>`;
    return;
  }

  resultEl.innerHTML = records
    .map(
      (r) => `
      <div class="track-card">
        <div class="track-card-head">
          <div>
            <strong>${r.ticketCode}</strong>
            <div style="font-size:0.78rem;color:#545d6c;">${r.orderKind || "Order"}</div>
          </div>
          <span class="track-status-badge ${getStatusBadgeClass(r.status)}">${r.status || "Diterima"}</span>
        </div>

        <div class="track-meta-grid">
          <div><span>Pelanggan</span><strong>${r.name || "-"}</strong></div>
          <div><span>Waktu Masuk</span><strong>${formatDateID(r.createdAt)}</strong></div>
          <div><span>Layanan / Item</span><strong>${r.subject || r.category || "-"}</strong></div>
          <div><span>${r.total ? "Estimasi Total" : "Jadwal"}</span><strong>${r.total ? formatRupiah(r.total) : (r.schedule || "-")}</strong></div>
        </div>

        ${r.notes ? `<p style="font-size:0.82rem;color:#545d6c;margin-bottom:10px;"><strong>Catatan:</strong> ${r.notes}</p>` : ""}

        ${
          r.attachmentUrl
            ? `<a href="${r.attachmentUrl}" target="_blank" rel="noopener" class="track-attachment-link">
                 <i data-lucide="paperclip" class="icon-xs"></i> Lihat Lampiran (${r.attachmentName || "File"})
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
    $("#trackModal").classList.remove("hidden");
    setTimeout(() => $("#trackInput")?.focus(), 80);
  };

  $("#openTrackBtn")?.addEventListener("click", openTrack);
  $("#footerTrackBtn")?.addEventListener("click", openTrack);

  // Tutup semua modal dengan tombol X atau klik backdrop
  $$("[data-close-modal]").forEach((btn) => {
    btn.addEventListener("click", () => {
      $(`#${btn.dataset.closeModal}`)?.classList.add("hidden");
    });
  });

  $$(".modal-backdrop").forEach((backdrop) => {
    backdrop.addEventListener("click", (e) => {
      if (e.target === backdrop) backdrop.classList.add("hidden");
    });
  });

  $("#trackForm")?.addEventListener("submit", async (e) => {
    e.preventDefault();
    const rawQuery = $("#trackInput").value.trim();
    if (!rawQuery) return;

    const resultEl = $("#trackResult");
    resultEl.innerHTML = `<p class="track-placeholder">Mencari data di server WAWANCELLCOMP...</p>`;

    const upperCode = rawQuery.toUpperCase();
    const phoneQuery = normalizePhone(rawQuery);

    try {
      const dbRef = ref(db);

      // 1. Cek langsung berdasarkan Kode Tiket (paling cepat)
      if (upperCode.startsWith("WWN-")) {
        const snap = await get(child(dbRef, `${RTDB_NODE}/${upperCode}`));
        if (snap.exists()) {
          renderTrackCards([snap.val()]);
          return;
        }
      }

      // 2. Pencarian berdasarkan Nomor WA atau potongan kode di node tickets
      const allSnap = await get(child(dbRef, RTDB_NODE));
      const matches = [];
      if (allSnap.exists()) {
        const allData = allSnap.val();
        Object.values(allData).forEach((item) => {
          const matchCode = String(item.ticketCode || "").toUpperCase() === upperCode;
          const matchPhone =
            phoneQuery.length >= 6 &&
            String(item.phoneNormalized || normalizePhone(item.phone)).includes(phoneQuery);
          if (matchCode || matchPhone) {
            matches.push(item);
          }
        });
      }

      matches.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
      renderTrackCards(matches);
    } catch (err) {
      console.error("Track Firebase error:", err);
      // Fallback ke cache lokal perangkat pengguna bila offline
      const cached = JSON.parse(localStorage.getItem("wwn_tickets_cache") || "[]").filter(
        (item) =>
          String(item.ticketCode || "").toUpperCase() === upperCode ||
          (phoneQuery.length >= 6 && String(item.phoneNormalized || "").includes(phoneQuery))
      );
      if (cached.length > 0) {
        renderTrackCards(cached);
        showToast("Menampilkan data tersimpan lokal.", "info");
      } else {
        resultEl.innerHTML = `<p class="track-placeholder">Gagal mengakses database. Pastikan koneksi internet aktif dan Rules Firebase sudah mengizinkan baca/tulis.</p>`;
      }
    }
  });
}

// ==========================================================================
// 11. FAQ ACCORDION & BOOTSTRAP
// ==========================================================================
function renderFAQ() {
  const list = $("#faqList");
  if (!list) return;

  list.innerHTML = FAQ_DATA.map(
    (item, idx) => `
    <div class="faq-item ${idx === 0 ? "open" : ""}">
      <button type="button" class="faq-question" aria-expanded="${idx === 0}">
        <span>${item.q}</span>
        <i data-lucide="plus" class="faq-icon"></i>
      </button>
      <div class="faq-answer">
        <div class="faq-answer-inner">${item.a}</div>
      </div>
    </div>
  `
  ).join("");

  list.querySelectorAll(".faq-question").forEach((btn) => {
    btn.addEventListener("click", () => {
      const parent = btn.closest(".faq-item");
      const isOpen = parent.classList.contains("open");
      list.querySelectorAll(".faq-item").forEach((el) => el.classList.remove("open"));
      if (!isOpen) parent.classList.add("open");
    });
  });

  refreshIcons();
}

// ==========================================================================
// 12. INISIALISASI SAAT HALAMAN SIAP
// ==========================================================================
document.addEventListener("DOMContentLoaded", () => {
  const yearEl = $("#currentYear");
  if (yearEl) yearEl.textContent = new Date().getFullYear();

  initNavbar();
  initScrollReveal();
  initHeroInteractive();
  renderCatalog("all");
  renderBundles();
  initQuickJumpLinks();
  renderQuizStep1();
  initBookingForm();
  initCartAndCheckout();
  initTrackModal();
  renderFAQ();
  refreshIcons();
});
