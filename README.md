# KINETIX TRANS

Company profile interaktif untuk operator **travel dan bus antarkota fiktif** dengan pool di Jakarta dan Bandung. Sebuah bus 3D yang dibuat sepenuhnya dari kode berjalan di belakang halaman dan berganti sudut kamera di setiap section. Saat masuk ke bagian "Cara pesan", bus menyusut menjadi token yang melaju di atas peta rute yang tergambar mengikuti scroll.

Dibangun dengan **Laravel 12**, **Three.js**, **GSAP ScrollTrigger**, dan **Lenis**. Tampilannya memakai bento grid, kartu kaca (glassmorphism) terang, dan latar aurora pastel. Form pemesanan tersimpan ke SQLite.

> Semua nama perusahaan, rute, jadwal, dan harga di proyek ini fiktif dan dibuat hanya sebagai showcase.

![Hero KINETIX TRANS: kartu kaca dengan headline dan bus 3D di atas jalan](docs/screenshots/hero.png)

## Screenshot

| Layanan | Rute populer |
| --- | --- |
| ![Bento grid layanan dengan bus melintas di kanan judul](docs/screenshots/capabilities.png) | ![Kartu rute bergaya papan keberangkatan](docs/screenshots/routes.png) |
| **Cara pesan** | **Tentang kami** |
| ![Langkah pemesanan dengan peta rute 3D dan token bus](docs/screenshots/process.png) | ![Kartu statistik armada dan lokasi pool](docs/screenshots/studio.png) |
| **Pesan atau tanya** | **Mobile** |
| ![Form pemesanan dengan input bergaya filled](docs/screenshots/contact.png) | <img src="docs/screenshots/mobile.png" alt="Tampilan hero di layar mobile" width="260"> |

---

## Fitur

- **Scene 3D procedural.** Bus, jalan, marka, tiang, dan peta rute dibuat dari geometry Three.js tanpa file model eksternal. Bus dirender dengan bayangan dan roda yang berputar sesuai kecepatan.
- **Koreografi scroll.** Setiap section punya pose sendiri (posisi bus, arah, kecepatan, dan kamera). Perpindahan antar pose di-scrub oleh ScrollTrigger, dan pose tetap benar saat halaman dibuka langsung di tengah atau di-reload.
- **Peta rute.** Di section "Cara pesan", rute Jakarta–Bandung–Tasikmalaya–Yogyakarta tergambar mengikuti scroll, dan token bus berjalan di sepanjang garisnya.
- **UI bento dan glassmorphism.** Kartu semi-transparan dengan blur di atas latar aurora pastel yang bergerak pelan.
- **Form pemesanan.** Validasi di klien dan di server dengan pesan Bahasa Indonesia, dilengkapi honeypot anti-bot dan rate limit 5 request per menit. Form tetap bisa dikirim tanpa JavaScript.
- **Aksesibilitas.** Mengikuti `prefers-reduced-motion` (hanya merender satu frame diam), punya skip link, fokus keyboard yang terlihat, dan `aria-live` untuk status form.
- **Hemat resource.** Render loop berhenti saat tab tidak aktif, dan HUD di pojok kanan bawah menampilkan FPS nyata.

## Tech stack

| Lapisan | Teknologi |
| --- | --- |
| Backend | Laravel 12, PHP 8.2+, Eloquent, Form Request |
| Database | SQLite |
| Frontend | Blade, Tailwind CSS v4, Vite 7 |
| 3D & motion | Three.js, GSAP + ScrollTrigger, Lenis |
| Ikon | Lucide (hanya ikon yang dipakai yang masuk bundle) |
| Test | PHPUnit (feature test) |

## Struktur proyek

```text
app/
├── Http/Controllers/CompanyProfileController.php   # index() halaman, store() inquiry
├── Http/Requests/StoreInquiryRequest.php           # validasi + pesan Bahasa Indonesia
└── Models/Inquiry.php
config/kinetix.php                                  # semua konten: layanan, rute, metrik, opsi form
database/migrations/xxxx_create_inquiries_table.php
resources/
├── css/app.css                                     # design token, aurora, glass, komponen
├── js/
│   ├── app.js                                      # boot: Lenis, scene, animasi, form, ikon
│   ├── three/
│   │   ├── SceneManager.js                         # renderer, kamera, cahaya, render loop, FPS
│   │   ├── HeroSculpture.js                        # bus, jalan, dan peta rute procedural
│   │   └── ScrollChoreography.js                   # keyframe pose per section
│   └── dom/
│       ├── animations.js                           # intro hero, reveal, counter, HUD, jam
│       └── contactForm.js                          # submit via fetch + error inline
└── views/
    ├── layouts/app.blade.php                       # layer aurora, canvas, dan DOM
    ├── partials/navbar.blade.php
    └── home.blade.php
routes/web.php
tests/Feature/InquiryTest.php
```

Canvas WebGL berada di layer `fixed` yang terpisah dari DOM yang di-scroll. Modul 3D tidak pernah membaca posisi scroll secara langsung. Ia hanya membaca angka di objek `state`, dan `ScrollChoreography` yang men-tween angka tersebut.

## Kebutuhan

- PHP 8.2+ dengan ekstensi `pdo_sqlite`, `mbstring`, `openssl`, `fileinfo`
- Composer 2
- Node.js 20.19+ dan npm

## Instalasi

```bash
git clone https://github.com/<username>/kinetix-labs.git
cd kinetix-labs

composer install
npm install

cp .env.example .env            # Windows PowerShell: Copy-Item .env.example .env
php artisan key:generate

# Buat file database SQLite kosong
touch database/database.sqlite  # Windows PowerShell: New-Item database/database.sqlite
php artisan migrate

npm run build
```

## Menjalankan

**Dengan `artisan serve`**

```bash
php artisan serve
```

Buka `http://localhost:8000`.

**Dengan XAMPP (Apache)**

Letakkan proyek di `htdocs`, jalankan `npm run build`, lalu buka `http://localhost/kinetix-labs/public`. Asset hasil build memakai base path relatif, jadi tetap jalan dari sub-folder.

**Mode development (hot reload)**

```bash
php artisan serve
npm run dev
```

## Test

```bash
php artisan test
```

Test mencakup render halaman, penyimpanan inquiry via JSON dan form biasa, field opsional, validasi dan pesan Bahasa Indonesia, honeypot, serta rate limit.

## Mengubah konten

Semua teks dan data (layanan, rute, langkah pemesanan, metrik, lokasi pool, dan opsi form) ada di [`config/kinetix.php`](config/kinetix.php). Key di `inquiry.services` dan `inquiry.passengers` sekaligus menjadi whitelist validasi, jadi menambah opsi di sana otomatis diterima oleh server.

Pose 3D per section diatur di objek `KEYFRAMES` di [`resources/js/three/ScrollChoreography.js`](resources/js/three/ScrollChoreography.js). Setiap pose adalah sekumpulan angka, misalnya `offsetX`, `yaw`, `speed`, `route`, dan posisi kamera.

## API

| Method | Path | Keterangan |
| --- | --- | --- |
| `GET` | `/` | Halaman company profile |
| `POST` | `/inquiries` | Simpan permintaan pemesanan. Membalas `201` + JSON `{ message, reference }` untuk request JSON, atau redirect ke `/#contact` untuk form biasa. Dibatasi 5 request per menit. |

Field yang diterima: `name`, `email`, `phone` (opsional), `service`, `passengers` (opsional), `travel_date` (opsional, `Y-m-d`, tidak boleh sebelum hari ini), dan `message`. IP pengirim tidak disimpan mentah, hanya sebagai hash HMAC.

## Catatan

- **Reduced motion.** Jika sistem operasi mengaktifkan "kurangi animasi", halaman hanya merender satu frame 3D diam tanpa smooth scroll. Untuk melihat animasi penuh saat QA, tambahkan `?motion=full` di URL.
- **Performa.** Efek `backdrop-filter` di atas canvas yang dirender setiap frame cukup berat untuk GPU. Di perangkat lemah, FPS bisa turun di bawah 60.
- **Fallback.** Jika WebGL tidak tersedia, latar aurora tetap tampil dan seluruh konten tetap bisa dipakai.
