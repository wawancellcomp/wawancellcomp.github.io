# WAWANCELLCOMP — Official Landing Page & Admin Setting

Website resmi **WAWANCELLCOMP** (`https://wawancellcomp.my.id`) yang dibangun dengan desain editorial modern bernuansa Hitam Obsidian, Biru Navy Baja, dan Emas Metalik selaras dengan logo usaha.

---

## 1. Tiga Layanan Utama yang Ditonjolkan

1. **Service PC/Laptop & Sparepart**
   - Area konsultasi, booking servis online, dan unggah foto kerusakan perangkat.
   - **Panduan Cepat Diagnosa Bertingkat**: menampilkan perkiraan kerusakan mulai dari **Ringan**, **Sedang**, hingga **Berat**, lengkap dengan perkiraan penanganan serta estimasi waktu/biaya di WAWANCELLCOMP.
   - Katalog Sparepart: **SSD (SATA/NVMe)**, **HDD**, **RAM**, serta aksesoris nirkabel **Keyboard & Mouse Wireless** dengan 1 merek unggulan terpercaya (**Logitech**).
2. **Percetakan Lengkap**
   - Melayani cetak **Dokumen/Skripsi**, **Spanduk**, **Banner / X-Banner**, **Cetak Foto**, serta **Sertifikat / Piagam**.
   - Dilengkapi fitur unggah file desain/dokumen (JPG, PNG, PDF) langsung melalui Cloudinary.
3. **Studio Foto & Photobooth**
   - Tombol dan tautan khusus yang mengarahkan pengunjung langsung ke portal resmi Studio Foto: **`https://photobooth.wawancellcomp.my.id`**.

---

## 2. Struktur File Proyek

```text
wawancellcomp/
├── index.html            # Halaman utama landing page (wawancellcomp.my.id)
├── style.css             # Desain visual, animasi scroll, efek 3D & responsif
├── app.js                # Logika utama, Panduan Diagnosa, Firebase Sync, Cloudinary, Keranjang & Lacak Order
├── i18n.js               # Terjemahan antarmuka Indonesia/Inggris dan sakelar bahasa
├── setting.html          # Panel Admin & Pengaturan Website (dilindungi login Firebase Auth)
├── database.rules.json   # Aturan keamanan produksi Firebase Realtime Database (bukan mode test)
├── robots.txt            # Aturan perayapan dan referensi sitemap
├── sitemap.xml           # URL publik kanonis untuk mesin pencari
├── logo.jpg              # File logo usaha (rename dari "logo wawancell baru.jpg")
└── README.md             # Dokumentasi panduan instalasi & penggunaan
```

---

## 3. Fitur Utama Website

### A. Halaman Pengunjung (`index.html`)
- **Interactive Hero Switcher**: Pengunjung dapat beralih sorotan antara *Service*, *Sparepart*, *Percetakan*, dan *Studio Foto* dengan perubahan tema warna dan kartu 3D interaktif.
- **Panduan Cepat (Diagnosa Kerusakan Ringan → Sedang → Berat)**: Membantu pelanggan memahami kemungkinan penyebab kerusakan PC/Laptop (lemot/hang, overheat, layar bergaris/gelap, mati total, keyboard error) serta perkiraan penanganannya di WAWANCELLCOMP sebelum melakukan booking.
- **Form Booking & Upload File Cloudinary**: Memvalidasi nama dan nomor WhatsApp Indonesia, menolak tanggal booking yang sudah lewat, serta menerima lampiran JPG/PNG/PDF berukuran 1 byte–10MB. Tiket `WWN-XXXXXX` otomatis tersimpan di Firebase Realtime Database.
- **Keranjang Belanja & Quick Checkout**: Memudahkan pemesanan sparepart, produk Logitech, layanan cetak, dan paket bundling hemat dengan validasi nama dan nomor WhatsApp Indonesia.
- **Lacak Order Real-Time**: Pelanggan dapat memantau status servis/cetak beserta catatan terbaru teknisi menggunakan kode tiket `WWN-XXXXXX`.
- **Sinkronisasi Live**: Semua harga, katalog, logo, teks hero, kontak, testimoni, dan FAQ otomatis mengikuti pengaturan dari `setting.html`.
- **Bahasa Indonesia / English**: Gunakan tombol EN / ID di navigasi atas. Pilihan bahasa disimpan pada browser dan mencakup konten halaman serta komponen dinamis bawaan.

### B. Panel Admin & Pengaturan (`setting.html`)
- Dilindungi login **Firebase Authentication (Email & Password)**.
- **Umum & Hero**: Ubah nama brand, upload logo baru via Cloudinary, nomor WhatsApp, alamat, jam buka, link Studio Foto, status antrean, dan teks Hero.
- **Katalog & Harga**: Tambah produk/jasa baru, edit detail, hapus item, serta fitur **Edit Harga Cepat** dalam satu klik simpan.
- **Paket Bundling**: Tambah, ubah, dan atur paket promo hemat.
- **Testimoni & FAQ**: Kelola ulasan pelanggan dan daftar pertanyaan umum.
- **Manajemen Order & Servis Masuk**: Lihat semua booking & file lampiran Cloudinary, ubah status (`Diterima`, `Dicek Teknisi`, `Dalam Proses`, `Selesai / Siap Diambil`, `Dibatalkan`), tulis estimasi biaya & catatan teknisi, serta balas cepat ke WhatsApp pelanggan.

---

## 4. Konfigurasi Backend (Wajib Dilakukan Sekali)

### Langkah 1 — Aktifkan Firebase Authentication (Untuk Login `setting.html`)
1. Buka **Firebase Console** pada proyek **`dasborusaha`**.
2. Masuk ke menu **Build → Authentication → Sign-in method**.
3. Aktifkan metode **Email/Password** lalu klik **Save**.
4. Buka tab **Users**, klik **Add user**, lalu buat akun admin Anda (misal: `wawancellcomp@gmail.com` beserta kata sandi yang kuat).

### Langkah 2 — Terapkan Rules Produksi Realtime Database (Bukan Mode Test)
1. Buka **Firebase Console → Realtime Database → Rules**.
2. Salin seluruh isi file **`database.rules.json`** ke editor Rules lalu klik **Publish**.
3. **Cakupan keamanan Rules:**
   - Root database terkunci (`.read: false`, `.write: false`).
   - Publik hanya dapat membaca `config`, `catalog`, `bundles`, `testimonials`, dan `faq`.
   - Hanya akun dengan email `wawancellcomp@gmail.com` yang dapat mengelola data konfigurasi/katalog/konten serta membaca, mengubah, dan menghapus seluruh tiket.
   - Publik hanya dapat membuat tiket baru berkunci `WWN-XXXXXX` dengan status awal `Diterima`. Tiket tidak dapat ditimpa atau dihapus oleh publik; pembacaan hanya tersedia langsung pada key tiket, bukan daftar tiket.
   - Panel `setting.html` juga membatasi akses antarmuka ke email admin tersebut. Rules tetap menjadi pengaman otoritatif di sisi database.

### Langkah 3 — Verifikasi Cloudinary
- Pastikan pada dashboard Cloudinary (`cloudName: y2k0oqrl`), upload preset bernama **`photobooth`** menggunakan mode **Unsigned** agar unggah file dari browser berjalan lancar.

### Langkah 4 — Inisialisasi Data Pertama Kali
1. Buka `https://wawancellcomp.my.id/setting.html` dan login dengan akun Admin Firebase.
2. Klik tombol **"Isi Data Awal ke Firebase"** di pojok kanan atas untuk mengisi data katalog, bundling, config, testimoni, dan FAQ awal ke Realtime Database.
3. Mulai sesuaikan harga, produk, atau konten website kapan saja dari HP maupun laptop.

---

## 5. Deploy ke Domain `wawancellcomp.my.id`

Upload seluruh file dan folder aset (`index.html`, `style.css`, `app.js`, `i18n.js`, `setting.html`, `logo.jpg`, `assets/`, `robots.txt`, dan `sitemap.xml`) ke layanan hosting pilihan Anda (**Firebase Hosting**, **Cloudflare Pages**, **Netlify**, atau **cPanel/Hosting konvensional**), lalu arahkan DNS domain `wawancellcomp.my.id` ke hosting tersebut. Halaman Admin sengaja dikecualikan dari sitemap dan diberi `noindex`.

**Kontak Resmi:**
- **Alamat:** Jln. Besar Sei Kamah II, Kec. Sei Dadap, Kab. Asahan, Sumatera Utara
- **WhatsApp:** `0822-1188-2667`
- **Email:** `cs@wawancellcomp.my.id`
- **Studio Foto:** `https://photobooth.wawancellcomp.my.id`