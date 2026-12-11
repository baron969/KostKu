# KostKU — Development Checklist

> **Project:** KostKU  
> **Description:** Platform pencarian dan pengelolaan kost berbasis web.  
> **Architecture:** Next.js Fullstack (App Router)  
> **Database:** MySQL  
> **ORM:** Prisma  
> **Styling:** Tailwind CSS  
> **Status:** In Development  
> **Target:** MVP (Minimum Viable Product)

---

# 1. PROJECT FOUNDATION

## 1.1 Project Setup
- [x] Inisialisasi project Next.js
- [x] Konfigurasi TypeScript
- [x] Konfigurasi Tailwind CSS
- [x] Setup Prisma ORM
- [x] Konfigurasi koneksi MySQL
- [x] Rapikan struktur folder project
- [x] Buat standar penamaan file dan komponen
- [x] Buat standar penulisan kode
- [x] Buat konfigurasi environment variables
- [x] Buat konfigurasi global error handling
- [ ] Buat konfigurasi logging
- [x] Pastikan seluruh dependency yang digunakan terdokumentasi

## 1.2 Database
- [x] Setup database MySQL
- [x] Setup Prisma Client
- [x] Audit seluruh database schema
- [x] Pastikan seluruh relasi antar-model benar
- [x] Pastikan seluruh field memiliki tipe data yang sesuai
- [x] Tambahkan index pada kolom yang sering digunakan untuk pencarian
- [x] Tambahkan unique constraint yang diperlukan
- [x] Buat database seed
- [x] Buat data dummy untuk development
- [x] Dokumentasikan struktur database
- [x] Uji migration dari database kosong

---

# 2. AUTHENTICATION & AUTHORIZATION

## 2.1 Authentication
- [x] Registrasi akun
- [x] Login menggunakan email dan password
- [x] Logout
- [x] Session management
- [x] Password hashing
- [x] Validasi password dan konfirmasi password
- [x] Redirect berdasarkan role
- [x] Fitur lupa password
- [x] Fitur reset password
- [x] Verifikasi email
- [x] Validasi session expiration
- [~] Proteksi terhadap session hijacking
- [x] Batasi percobaan login
- [~] Validasi seluruh endpoint autentikasi

> **Catatan 2.1**
>
> - Verifikasi email dikirim saat registrasi dan tautannya berfungsi, tetapi login belum diwajibkan (`requireEmailVerification: false`) agar gangguan layanan email tidak mengunci pengguna MVP.
> - Reset password memakai token sekali pakai yang berlaku 1 jam dan mencabut seluruh sesi lama setelah berhasil.
> - Rate limit login berlaku pada endpoint HTTP Better Auth dan Server Action. Penyimpanannya masih in-memory per proses; deployment multi-instance perlu Redis/DB bersama.
> - Proteksi session hijacking baru sebagian: cookie HttpOnly, SameSite=Lax, Secure di HTTPS, cookie cache dimatikan untuk pemeriksaan otoritatif, dan sesi dicabut saat reset password. Deteksi pencurian token atau device binding belum ada.
> - Endpoint autentikasi kustom divalidasi dengan Zod; endpoint Better Auth memakai validasi bawaannya. Belum semua endpoint (mis. change-password, update-user) diuji eksplisit.

## 2.2 Authorization
- [x] Role Pencari Kost
- [x] Role Pemilik Kost
- [x] Role Admin
- [~] Middleware proteksi halaman berdasarkan role
- [x] Server-side authorization
- [ ] Proteksi API berdasarkan role
- [~] Proteksi akses data antar pengguna
- [x] Pastikan pencari kost tidak dapat mengakses dashboard pemilik
- [x] Pastikan pemilik kost tidak dapat mengakses dashboard admin
- [ ] Pastikan admin tidak dapat melakukan tindakan yang mengubah data pemilik secara langsung
- [x] Uji akses halaman melalui URL secara langsung
- [x] Uji manipulasi request dari browser

> **Catatan 2.2**
>
> - `src/proxy.ts` hanya memeriksa keberadaan cookie (optimistic). Pembatasan role yang otoritatif dilakukan di layout/page lewat `requireRole`; karena itu item middleware ditandai sebagian.
> - Belum ada route API kustom. Helper `requireApiRole` tersedia tetapi belum dipakai, sehingga proteksi API berdasarkan role belum dapat diverifikasi.
> - Helper kepemilikan (`assertPropertyOwnership`, `assertBookingAccess`, `assertPaymentVerifier`) tersedia, tetapi belum dipakai karena fitur mutasi properti/booking belum dibangun.
> - Tindakan admin yang mengubah data pemilik belum ada (halaman admin masih placeholder), sehingga item terkait belum bisa diuji.
> - Manipulasi request yang diuji: registrasi dengan role `ADMIN` ditolak, cookie sesi yang diubah/dicabut ditolak, dan akses lintas dashboard antar-role dialihkan.

---

# 3. PUBLIC WEBSITE

## 3.1 Landing Page
- [x] Buat Navbar
- [x] Buat Hero Section
- [x] Buat Search Kost Section
- [x] Buat Featured Kost Section
- [x] Buat Keunggulan KostKU Section
- [x] Buat Cara Kerja Section
- [x] Buat CTA Section
- [x] Buat Footer
- [x] Responsive untuk mobile, tablet, dan desktop
- [x] Optimasi SEO landing page

## 3.2 Halaman Informasi
- [x] Halaman Tentang Kami
- [x] Halaman Cara Kerja
- [x] Halaman FAQ
- [x] Halaman Kontak
- [x] Halaman Kebijakan Privasi
- [x] Halaman Syarat dan Ketentuan

---

# 4. KOST DISCOVERY (PENCARIAN KOST)

## 4.1 Halaman Daftar Kost
- [~] Tampilkan seluruh kost yang aktif dan dipublikasikan
- [x] Buat komponen Kost Card
- [x] Tampilkan foto utama kost
- [x] Tampilkan nama kost
- [x] Tampilkan lokasi
- [x] Tampilkan harga
- [x] Tampilkan tipe kost
- [x] Tampilkan fasilitas utama
- [ ] Tampilkan status ketersediaan
- [ ] Pagination atau infinite scroll
- [x] Loading state
- [x] Empty state
- [~] Error state

## 4.2 Search & Filter
- [x] Pencarian berdasarkan nama kost
- [x] Pencarian berdasarkan lokasi
- [ ] Filter berdasarkan harga minimum
- [ ] Filter berdasarkan harga maksimum
- [ ] Filter berdasarkan tipe kost
- [ ] Filter berdasarkan fasilitas
- [ ] Filter berdasarkan ketersediaan kamar
- [ ] Sorting berdasarkan harga termurah
- [ ] Sorting berdasarkan harga termahal
- [~] Sorting berdasarkan terbaru
- [x] Reset seluruh filter
- [x] Sinkronisasi filter dengan URL query parameters

## 4.3 Detail Kost
- [x] Halaman detail kost
- [x] Galeri foto kost
- [~] Informasi lengkap kost
- [~] Informasi pemilik
- [x] Alamat kost
- [x] Deskripsi kost
- [x] Daftar fasilitas
- [x] Informasi harga
- [x] Informasi tipe kamar
- [ ] Informasi ketersediaan
- [x] Peraturan kost
- [ ] Informasi kontak pemilik
- [ ] Tombol menghubungi pemilik
- [ ] Kost serupa atau rekomendasi
- [x] Metadata SEO untuk detail kost

---

# 5. OWNER DASHBOARD (PEMILIK KOST)

## 5.1 Dashboard Overview
- [x] Halaman dashboard pemilik
- [x] Statistik total properti
- [x] Statistik total kamar
- [x] Statistik kamar tersedia
- [x] Statistik kamar terisi
- [x] Statistik jumlah pengunjung kost
- [x] Aktivitas terbaru
- [x] Ringkasan data properti

## 5.2 Manajemen Profil Pemilik
- [x] Halaman profil pemilik
- [x] Edit nama
- [x] Edit nomor telepon
- [x] Edit foto profil
- [x] Edit informasi lainnya
- [x] Validasi perubahan profil

## 5.3 Manajemen Properti Kost
- [x] Tambah properti kost
- [x] Edit informasi properti
- [x] Hapus properti milik sendiri
- [x] Simpan sebagai draft
- [x] Publikasikan properti
- [x] Nonaktifkan properti
- [x] Kelola status publikasi
- [x] Validasi kepemilikan properti
- [x] Validasi data sebelum publikasi

## 5.4 Manajemen Informasi Kost
- [ ] Input nama kost
- [ ] Input deskripsi
- [ ] Input alamat
- [ ] Input lokasi
- [ ] Input harga
- [ ] Pilih tipe kost
- [ ] Pilih fasilitas
- [ ] Input peraturan kost
- [ ] Input informasi tambahan
- [ ] Validasi seluruh field

## 5.5 Manajemen Foto
- [ ] Upload foto kost
- [ ] Preview foto sebelum upload
- [ ] Hapus foto
- [ ] Ganti foto
- [ ] Pilih foto utama
- [ ] Batasi ukuran file
- [ ] Validasi format file
- [ ] Optimasi ukuran gambar
- [ ] Atur urutan foto
- [ ] Proteksi file upload

## 5.6 Manajemen Kamar
- [ ] Tambah tipe kamar
- [ ] Edit tipe kamar
- [ ] Hapus tipe kamar
- [ ] Input harga kamar
- [ ] Input jumlah kamar
- [ ] Input fasilitas kamar
- [ ] Kelola status ketersediaan
- [ ] Kelola jumlah kamar tersedia
- [ ] Kelola jumlah kamar terisi

## 5.7 Manajemen Penghuni
- [ ] Daftar penghuni
- [ ] Detail penghuni
- [ ] Tambah data penghuni
- [ ] Edit data penghuni
- [ ] Hapus data penghuni
- [ ] Hubungkan penghuni dengan kamar
- [ ] Catat tanggal mulai sewa
- [ ] Catat tanggal akhir sewa
- [ ] Kelola status penghuni

## 5.8 Manajemen Pengaturan
- [ ] Pengaturan akun
- [ ] Pengaturan keamanan
- [ ] Ganti password
- [ ] Pengaturan notifikasi
- [ ] Pengaturan privasi

---

# 6. TENANT DASHBOARD (PENCARI KOST)

## 6.1 Dashboard Overview
- [x] Halaman dashboard pencari kost
- [~] Ringkasan aktivitas
- [ ] Kost yang terakhir dilihat
- [ ] Rekomendasi kost
- [ ] Aktivitas terbaru

## 6.2 Profil Pengguna
- [ ] Halaman profil
- [ ] Edit nama
- [ ] Edit nomor telepon
- [ ] Edit foto profil
- [ ] Edit informasi akun

## 6.3 Favorit Kost
- [ ] Tambahkan kost ke favorit
- [ ] Hapus kost dari favorit
- [ ] Halaman daftar favorit
- [ ] Sinkronisasi favorit dengan database
- [ ] Validasi agar tidak ada favorit duplikat

## 6.4 Riwayat Pencarian
- [ ] Simpan riwayat pencarian
- [ ] Tampilkan riwayat pencarian
- [ ] Hapus riwayat pencarian
- [ ] Buka kembali pencarian sebelumnya

## 6.5 Riwayat Aktivitas
- [ ] Riwayat kost yang dilihat
- [ ] Riwayat kontak pemilik
- [ ] Riwayat interaksi dengan kost

---

# 7. CONTACT & COMMUNICATION

## 7.1 Menghubungi Pemilik
- [ ] Tombol WhatsApp pemilik
- [ ] Format pesan WhatsApp otomatis
- [ ] Validasi nomor telepon
- [ ] Catat aktivitas kontak
- [ ] Pastikan nomor kontak hanya ditampilkan sesuai pengaturan pemilik

## 7.2 Notifikasi
- [ ] Sistem notifikasi pengguna
- [ ] Notifikasi perubahan status kost
- [ ] Notifikasi informasi akun
- [ ] Notifikasi aktivitas penting
- [ ] Tandai notifikasi sebagai dibaca
- [ ] Hapus notifikasi
- [ ] Badge jumlah notifikasi belum dibaca

---

# 8. ADMIN DASHBOARD

## 8.1 Admin Overview
- [x] Halaman dashboard admin
- [~] Statistik jumlah pengguna
- [x] Statistik jumlah pemilik
- [x] Statistik jumlah pencari kost
- [x] Statistik jumlah properti
- [ ] Statistik properti aktif
- [ ] Statistik properti nonaktif

## 8.2 Manajemen Pengguna
- [ ] Daftar seluruh pengguna
- [ ] Detail pengguna
- [ ] Filter berdasarkan role
- [ ] Pencarian pengguna
- [ ] Lihat status akun
- [ ] Lihat tanggal registrasi
- [ ] Lihat aktivitas pengguna

## 8.3 Moderasi Properti
- [ ] Daftar seluruh properti
- [ ] Detail properti
- [ ] Lihat foto properti
- [ ] Lihat informasi properti
- [ ] Sistem laporan properti
- [ ] Daftar properti yang dilaporkan
- [ ] Review laporan
- [ ] Catat keputusan moderasi
- [ ] Sistem penanganan pelanggaran

## 8.4 Keamanan dan Batasan Admin
- [ ] Admin tidak dapat mengubah informasi properti pemilik secara langsung
- [ ] Admin tidak dapat mengubah harga kost
- [ ] Admin tidak dapat mengubah foto kost
- [ ] Admin tidak dapat mengubah data penghuni
- [ ] Admin tidak dapat mengakses atau mengubah password pengguna
- [ ] Semua tindakan admin tercatat dalam audit log
- [ ] Setiap tindakan moderasi memiliki alasan
- [ ] Pemilik mendapatkan informasi jika propertinya dikenai tindakan moderasi
- [ ] Sediakan mekanisme keberatan atau banding bagi pemilik
- [ ] Terapkan pembatasan akses berdasarkan prinsip least privilege

---

# 9. REPORT & MODERATION SYSTEM

## 9.1 Sistem Pelaporan
- [ ] Tombol laporkan kost
- [ ] Pilihan kategori laporan
- [ ] Input deskripsi laporan
- [ ] Upload bukti laporan jika diperlukan
- [ ] Simpan laporan ke database
- [ ] Cegah laporan duplikat yang tidak wajar
- [ ] Status laporan

## 9.2 Penanganan Laporan
- [ ] Daftar laporan untuk admin
- [ ] Detail laporan
- [ ] Proses review laporan
- [ ] Status laporan: Pending
- [ ] Status laporan: In Review
- [ ] Status laporan: Resolved
- [ ] Status laporan: Rejected
- [ ] Catatan keputusan admin
- [ ] Notifikasi hasil laporan

---

# 10. BACKEND & API

## 10.1 API Development
- [ ] Audit seluruh API route
- [~] Validasi request menggunakan schema validation
- [ ] Validasi response
- [~] Standarisasi format response
- [~] Standarisasi error response
- [~] Implementasi pagination
- [~] Implementasi filtering
- [~] Implementasi sorting
- [~] Implementasi search
- [x] Implementasi authorization
- [~] Implementasi rate limiting
- [x] Hindari query database yang tidak diperlukan

## 10.2 Business Logic
- [x] Pisahkan business logic dari UI
- [x] Buat service layer jika diperlukan
- [x] Hindari duplikasi kode
- [ ] Implementasi transaction untuk operasi terkait
- [~] Validasi kepemilikan data di server
- [~] Pastikan operasi database konsisten
- [x] Tangani kondisi data kosong
- [~] Tangani kegagalan database

---

# 11. UI/UX & COMPONENT SYSTEM

## 11.1 Design System
- [x] Standarisasi warna
- [x] Standarisasi typography
- [x] Standarisasi spacing
- [x] Standarisasi border radius
- [x] Standarisasi shadow
- [x] Standarisasi ukuran komponen
- [x] Standarisasi icon
- [x] Standarisasi button
- [x] Standarisasi input
- [x] Standarisasi modal
- [x] Standarisasi dropdown
- [x] Standarisasi card
- [x] Standarisasi badge

## 11.2 Shared Components
- [x] PageHeader
- [x] Sidebar
- [x] Navbar
- [x] Button
- [x] Input
- [x] Select
- [x] Textarea
- [x] Modal
- [ ] Confirmation Dialog
- [x] Data Table
- [ ] Pagination
- [ ] Search Input
- [ ] Filter Panel
- [x] Empty State
- [x] Loading State
- [x] Error State
- [ ] Toast Notification
- [x] Skeleton Loader
- [x] Form Field

## 11.3 Dashboard Pages
- [x] Audit seluruh halaman dashboard
- [x] Identifikasi halaman placeholder
- [x] Konsolidasikan komponen halaman yang berulang
- [~] Implementasikan halaman sesuai fungsinya
- [ ] Pastikan setiap halaman memiliki loading state
- [ ] Pastikan setiap halaman memiliki empty state
- [ ] Pastikan setiap halaman memiliki error state
- [x] Pastikan navigasi sidebar berfungsi
- [~] Pastikan responsive
- [x] Pastikan tidak ada tombol yang hanya menjadi dekorasi

---

# 12. SECURITY

- [x] Audit autentikasi
- [x] Audit authorization
- [x] Audit middleware
- [~] Validasi seluruh input dari pengguna
- [x] Proteksi SQL Injection
- [x] Proteksi XSS
- [x] Proteksi CSRF sesuai mekanisme autentikasi
- [~] Proteksi IDOR
- [~] Rate limiting pada endpoint sensitif
- [x] Secure session cookie
- [x] Password tidak pernah disimpan dalam plaintext
- [x] Secret tidak dimasukkan ke source code
- [ ] Proteksi upload file
- [ ] Validasi MIME type dan ukuran file
- [~] Pembatasan akses data berdasarkan kepemilikan
- [x] Audit dependency vulnerability
- [~] Audit permission setiap role
- [x] Pastikan error production tidak membocorkan informasi sensitif

> **Catatan Section 12**
>
> - **Audit autentikasi (selesai):** seluruh alur registrasi, login, logout, lupa/reset password, verifikasi email, dan manajemen sesi ditinjau. Password di-hash dengan scrypt (`node:crypto`) bawaan Better Auth; reset memakai token sekali pakai 1 jam dan mencabut semua sesi; cookie `HttpOnly`/`SameSite=Lax`/`Secure` di HTTPS; `getSession()` membaca database (cookie cache dimatikan) sehingga sesi yang dicabut atau akun non-`ACTIVE` langsung ditolak. Rate limit berlapis: endpoint HTTP Better Auth dan Server Action. Sisa risiko yang tercatat: penyimpanan rate limit masih in-memory per proses, verifikasi email belum diwajibkan, dan belum ada deteksi pencurian token/device binding.
> - **Audit authorization (selesai):** setiap area dashboard dilindungi `requireRole` di layout (owner/tenant/admin) dan diperiksa ulang di halaman dashboard; `proxy.ts` hanya cek optimistik keberadaan cookie. Belum ada route API kustom, sehingga `requireApiRole` belum punya pemakai. Helper kepemilikan (`assertPropertyOwnership`, `assertBookingAccess`, `assertPaymentVerifier`) kini diuji di `tests/unit/ownership.test.ts`.
> - **Audit middleware (selesai):** `src/proxy.ts` tidak menjadi security boundary. Matcher mengecualikan `/api/auth` dan aset statis; pengguna tanpa cookie di area terproteksi diarahkan ke `/login?redirectTo=...`. Pencocokan prefix dipindah ke `matchProtectedRoute` dan diuji agar `/ownerish` tidak dianggap area owner.
> - **Validasi input (sebagian):** input autentikasi divalidasi Zod di server. Parameter pencarian publik kini dinormalisasi lewat `src/lib/search-params.ts` (trim, kata kunci maksimal 100 karakter, district wajib slug) sebelum menyentuh Prisma; nilai tidak valid menghapus filter, bukan membuat query mahal. Form properti, kamar, booking, dan pembayaran belum ada sehingga validasinya belum dapat dinilai.
> - **SQL Injection:** seluruh akses data memakai Prisma Client; tidak ada `$queryRaw`, `$executeRaw`, atau string SQL yang dirakit manual.
> - **XSS:** React meng-escape seluruh output. Satu-satunya `dangerouslySetInnerHTML` adalah JSON-LD: halaman detail meng-escape `<` menjadi `\u003c`, JSON-LD landing hanya memakai konstanta. Tidak ada HTML dari pengguna yang dirender mentah.
> - **CSRF:** Server Actions Next.js memeriksa origin, dan Better Auth memvalidasi origin untuk endpoint `/api/auth/*`. Tidak ada endpoint mutasi kustom berbasis cookie di luar mekanisme tersebut.
> - **IDOR dan kepemilikan data (sebagian):** helper kepemilikan tersedia dan lulus unit test (tenant/owner/penyedia pembayaran, termasuk penolakan pihak ketiga). Penerapan menyeluruh menunggu route properti, booking, dan pembayaran dibuat; TDD §14.2 tetap mensyaratkan integration test saat route tersebut ada.
> - **Rate limiting (sebagian):** login, registrasi, reset password, lupa password, dan kirim ulang verifikasi dibatasi pada endpoint HTTP maupun Server Action. Endpoint sensitif lain belum ada. Penyimpanan in-memory; deployment multi-instance perlu Redis/DB bersama dan reverse proxy harus menimpa `X-Forwarded-For`.
> - **Cookie sesi:** `HttpOnly`, `SameSite=Lax`, `Secure` saat base URL HTTPS, masa berlaku 7 hari, refresh harian, dan cookie cache tidak dipakai untuk keputusan otorisasi.
> - **Password:** tidak pernah disimpan plaintext; hash scrypt (bukan Argon2id) sesuai default Better Auth.
> - **Secret:** `.env` di-gitignore dan tidak ter-track; `.env.example` hanya berisi placeholder; seluruh variabel server divalidasi Zod di `src/lib/env.ts`.
> - **Upload file (belum):** fitur unggah foto kost, bukti transfer, dan lampiran laporan belum dibangun. Persyaratan yang harus dipenuhi saat fitur dibuat: allowlist MIME + verifikasi signature file, batas ukuran dari konfigurasi, object key acak, penyimpanan privat (bukan `public/`), dan URL bertanda tangan.
> - **Audit dependency (selesai):** `cross-spawn` dipaksa ke 7.1.2 dan `effect` ke 3.22.6 melalui `overrides` di `package.json`; `npm audit --omit=dev` kini 0 vulnerability (sebelumnya 1 critical + 3 high). `npm audit` penuh menyisakan 7 moderate di tooling lint (`@typescript-eslint` → `minimatch`) yang tidak masuk runtime produksi.
> - **Audit permission role (sebagian):** matriks route-ke-role diuji di `tests/unit/permissions.test.ts` dan setiap layout dashboard memakai `requireRole`. Permission untuk mutasi (properti, kamar, booking, pembayaran) belum dapat diuji karena fitur belum ada.
> - **Error produksi:** `error.tsx`/`global-error.tsx` hanya menampilkan pesan umum dan `digest`; error database mentah tidak pernah dikirim ke browser.
> - **Security headers:** ditambahkan lewat `next.config.ts` + `src/lib/security-headers.ts` — CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, dan HSTS pada build production. CSP dikirim statis (tanpa nonce) karena aplikasi memakai Cache Components/PPR; `'unsafe-inline'` hanya untuk script bootstrap Next.js, sedangkan `object-src`, `base-uri`, `form-action`, dan `frame-ancestors` dikunci.

---

# 13. TESTING & QUALITY ASSURANCE

## 13.1 Unit Testing
- [~] Test fungsi validasi
- [~] Test business logic
- [x] Test helper functions
- [ ] Test authorization logic

## 13.2 Integration Testing
- [ ] Test registrasi
- [ ] Test login
- [ ] Test logout
- [ ] Test CRUD properti
- [ ] Test CRUD kamar
- [ ] Test favorit
- [ ] Test pencarian kost
- [ ] Test pelaporan
- [ ] Test akses berdasarkan role

## 13.3 End-to-End Testing
- [ ] Test alur registrasi pencari kost
- [ ] Test alur registrasi pemilik kost
- [ ] Test alur login
- [ ] Test alur pencarian kost
- [ ] Test alur melihat detail kost
- [ ] Test alur favorit
- [ ] Test alur pemilik menambahkan kost
- [ ] Test alur pemilik mengelola kamar
- [ ] Test alur admin memproses laporan
- [ ] Test responsive pada perangkat mobile

## 13.4 Code Quality
- [x] Tidak ada TypeScript error
- [x] Tidak ada ESLint error
- [x] Tidak ada broken import
- [~] Tidak ada unused component
- [~] Tidak ada dead code
- [~] Tidak ada duplikasi logic yang tidak diperlukan
- [x] Build production berhasil
- [~] Tidak ada console error yang tidak ditangani

---

# 14. PERFORMANCE & SEO

## 14.1 Performance
- [~] Optimasi gambar
- [x] Gunakan Next.js Image
- [x] Optimasi database query
- [x] Tambahkan database index yang diperlukan
- [ ] Implementasi pagination
- [~] Hindari unnecessary re-render
- [x] Gunakan caching jika sesuai
- [x] Optimasi loading halaman
- [ ] Evaluasi Core Web Vitals

## 14.2 SEO
- [x] Metadata setiap halaman publik
- [x] Dynamic metadata detail kost
- [x] Sitemap.xml
- [x] Robots.txt
- [x] Open Graph metadata
- [x] Canonical URL
- [x] Struktur heading yang benar
- [x] Alt text gambar
- [x] URL yang SEO-friendly
- [x] Structured data jika relevan

---

# 15. DEPLOYMENT & PRODUCTION

## 15.1 Preparation
- [ ] Siapkan server production
- [ ] Siapkan database production
- [ ] Konfigurasi environment production
- [ ] Konfigurasi domain
- [ ] Konfigurasi HTTPS
- [ ] Konfigurasi database migration
- [ ] Konfigurasi penyimpanan gambar production
- [ ] Konfigurasi backup database
- [ ] Konfigurasi error monitoring
- [ ] Konfigurasi logging production

## 15.2 Deployment
- [x] Build production berhasil
- [ ] Jalankan database migration
- [ ] Deploy aplikasi
- [ ] Test registrasi production
- [ ] Test login production
- [ ] Test pencarian kost production
- [ ] Test upload gambar production
- [ ] Test seluruh role
- [ ] Test responsive production
- [ ] Test keamanan dasar
- [ ] Pastikan backup berjalan

## 15.3 Post Launch
- [ ] Monitor error
- [ ] Monitor performa
- [ ] Monitor database
- [ ] Perbaiki bug yang ditemukan
- [ ] Kumpulkan feedback pengguna
- [ ] Dokumentasikan perubahan
- [ ] Siapkan maintenance plan

---

# 16. FUTURE DEVELOPMENT (SETELAH MVP)

Fitur berikut tidak perlu dipaksakan masuk ke versi pertama.

## 16.1 Advanced Features
- [ ] Integrasi peta interaktif
- [ ] Pencarian berdasarkan jarak
- [ ] Rekomendasi kost berdasarkan preferensi
- [ ] Sistem review dan rating
- [ ] Sistem booking kost
- [ ] Sistem pembayaran online
- [ ] Sistem langganan premium
- [ ] Fitur promosi properti
- [ ] Analitik untuk pemilik
- [ ] Notifikasi WhatsApp otomatis
- [ ] Verifikasi identitas pemilik
- [ ] Verifikasi properti

## 16.2 Monetization
- [ ] Riset model bisnis premium
- [ ] Rancang fitur premium
- [ ] Rancang sistem subscription
- [ ] Integrasi payment gateway
- [ ] Sistem invoice
- [ ] Sistem transaksi
- [ ] Sistem pembatalan langganan

---

# 17. MVP RELEASE CHECKLIST

Checklist ini menjadi syarat sebelum KostKU dianggap siap diluncurkan.

## Functional Requirements
- [x] Pengguna dapat registrasi dan login
- [~] Pengguna dapat mencari kost
- [x] Pengguna dapat melihat detail kost
- [ ] Pemilik dapat membuat properti kost
- [ ] Pemilik dapat mengedit properti sendiri
- [ ] Pemilik dapat menghapus atau menonaktifkan properti sendiri
- [ ] Pemilik dapat mengelola foto kost
- [ ] Pemilik dapat mengelola informasi kamar
- [ ] Pencari kost dapat menyimpan kost favorit
- [ ] Pencari kost dapat menghubungi pemilik
- [ ] Pengguna dapat melaporkan properti
- [ ] Admin dapat memproses laporan tanpa mengubah data pemilik secara langsung

## Technical Requirements
- [x] Database stabil
- [x] Authorization berjalan dengan benar
- [~] Tidak ada akses data antar pengguna yang tidak sah
- [!] Tidak ada critical security vulnerability
- [x] Tidak ada TypeScript error
- [x] Production build berhasil
- [ ] Semua fitur utama sudah diuji
- [ ] Backup database tersedia

## UI/UX Requirements
- [ ] Semua halaman utama selesai
- [~] Semua tombol utama berfungsi
- [ ] Tidak ada halaman placeholder untuk fitur MVP
- [x] Loading state tersedia
- [x] Empty state tersedia
- [x] Error state tersedia
- [~] Responsive di mobile
- [~] Responsive di desktop

---

# DEVELOPMENT NOTES

## Aturan Pengerjaan

1. Selesaikan fondasi sebelum mengembangkan fitur kompleks.
2. Jangan mengerjakan seluruh halaman sekaligus.
3. Prioritaskan fitur yang dibutuhkan untuk MVP.
4. Setiap fitur harus memiliki frontend, backend, database, validasi, dan authorization jika diperlukan.
5. Jangan menganggap UI selesai hanya karena tampilannya sudah dibuat.
6. Jangan menganggap fitur selesai sebelum diuji.
7. Hindari membuat dummy functionality yang terlihat seperti fitur asli.
8. Jangan mengubah arsitektur utama tanpa alasan teknis yang jelas.
9. Gunakan reusable components untuk mengurangi duplikasi.
10. Setiap perubahan schema harus disertai migration yang benar.
11. Setiap fitur harus diuji dengan seluruh role yang relevan.
12. Catat setiap keputusan arsitektur dan perubahan penting.

## Status Pengerjaan

Gunakan penanda berikut:

- `[ ]` Belum dikerjakan
- `[x]` Selesai dan sudah diuji
- `[~]` Sedang dikerjakan
- `[!]` Terhambat atau membutuhkan keputusan

**Penting:** Checklist hanya boleh ditandai selesai jika implementasi benar-benar berfungsi, bukan hanya UI atau mockup.

## Hasil Verifikasi Terakhir

**Tanggal:** 2 Desember 2026 (verifikasi fitur); 10 Desember 2026 (audit dan perbaikan Section 12).

**Lingkungan:** Windows, MySQL/MariaDB (XAMPP). Alur autentikasi diuji dengan `npm run dev`; build production diuji dengan `npm run build` lalu `npm run start` pada `http://localhost:3000`.

### Ringkasan status

| Status | Jumlah |
| --- | ---: |
| `[x]` Selesai dan diuji | 168 |
| `[~]` Sebagian | 43 |
| `[!]` Terhambat | 1 |
| `[ ]` Belum | 247 |
| **Total** | **459** |

### Perintah otomatis

| Perintah | Hasil |
| --- | --- |
| `npm run typecheck` | Lulus, 0 error |
| `npm run lint` | Lulus, 0 error (4 warning pada skrip tooling `.github`) |
| `npm test` | 9 file, 66 test lulus |
| `npm run build` | Berhasil, 42/42 halaman statis dihasilkan |
| `npm run start` (smoke test) | 17 rute publik 200; 3 dashboard terproteksi 307 ke `/login` |
| `npx prisma validate` | Schema valid |
| `npx prisma migrate status` | Database up to date |
| `npm run db:seed:demo` | Berhasil, 4 properti demo dipublikasikan |
| `npm audit --omit=dev` | 0 vulnerability (setelah override `cross-spawn` 7.1.2 dan `effect` 3.22.6) |
| `npm audit` (termasuk dev) | 7 moderate pada tooling lint (`@typescript-eslint`/`minimatch`); tanpa high/critical |

### Alur yang diuji manual

- Registrasi akun baru → 200, data user tersimpan.
- Login email + password → 200, cookie `kostku.session_token` dan `kostku.session_data` terpasang (HttpOnly, SameSite=Lax, Max-Age 7 hari).
- Logout → 200, akses dashboard kembali dialihkan ke login (307).
- `/dashboard` mengarahkan ke dashboard sesuai role (TENANT → `/tenant/dashboard`) saat memiliki sesi. Tanpa sesi, redirect ke `/login` dikirim melalui stream server (status shell tetap 200).
- Smoke test production (`npm run start`): `/`, `/search`, `/kost/kost-putri-cendana`, enam halaman informasi, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/robots.txt`, dan `/sitemap.xml` merespons 200.
- `/tenant/dashboard`, `/owner/dashboard`, dan `/admin/dashboard` tanpa sesi merespons 307 ke `/login?redirectTo=...`.
- Rate limit endpoint HTTP sign-in masih aktif di production build: lima percobaan gagal mengembalikan 401, percobaan keenam 429.
- TENANT tidak dapat membuka `/owner/dashboard` (307).
- OWNER tidak dapat membuka `/admin/dashboard` (307 → `/owner/dashboard`).
- Slug kost yang tidak dikenal (`/kost/example`) menampilkan UI not-found dan diberi `noindex` (soft 404; status HTTP 200 di bawah Cache Components).
- Migration diterapkan pada database kosong: 1 migration, 34 tabel, berhasil.
- Password tersimpan sebagai hash (161 karakter), bukan plaintext.
- Akun uji yang dibuat selama verifikasi sudah dihapus.

### Verifikasi Authentication (Section 2.1)

**Yang diuji:**

- Registrasi akun TENANT dan OWNER berhasil; role `ADMIN` dari input klien ditolak dan role akhir ditentukan di server.
- Email verifikasi terkirim saat registrasi (outbox development di `tmp/email-outbox`), tautan verifikasi membuka `/verify-email?verified=1`, dan pengiriman ulang berfungsi.
- Lupa password mengirim tautan reset; email yang tidak terdaftar mendapat respons yang sama (tidak bisa dipakai untuk enumerasi akun).
- Reset password dengan token valid berhasil, password lama ditolak, password baru diterima, dan token yang sama tidak dapat dipakai dua kali (`400 INVALID_TOKEN`).
- Setelah reset password, seluruh sesi lama dicabut dan tidak dapat lagi mengakses dashboard.
- Login dengan password salah berulang kali memicu pesan batas percobaan pada form; endpoint HTTP mengembalikan `429` pada percobaan ke-6 untuk sign-in, ke-4 untuk forgot-password, dan ke-4 untuk resend-verification.
- Cookie sesi memakai `HttpOnly`, `SameSite=Lax`, dan `Secure` saat base URL HTTPS; cookie yang dimodifikasi atau dicabut ditolak oleh `getSession()`.
- Pengguna dengan status non-`ACTIVE` langsung kehilangan akses meskipun masih memegang cookie.
- Akses lintas dashboard antar-role dialihkan ke dashboard sesuai role, bukan menampilkan data role lain.

**Catatan Section 2.1:**

- Verifikasi email belum diwajibkan untuk login (`requireEmailVerification: false`). Fitur tersedia dan diuji, tetapi penegakannya adalah keputusan produk MVP.
- Pengiriman email production memerlukan `EMAIL_API_KEY` dan `EMAIL_FROM`. Tanpa konfigurasi tersebut, development menulis ke outbox dan production akan mencatat kegagalan; dari sisi peminta, kegagalan pengiriman reset/verifikasi sengaja tidak dibedakan.
- Rate limit Server Action mencakup login, registrasi, reset password, dan permintaan email (lupa password/verifikasi). Better Auth juga membatasi endpoint HTTP terkait.
- Rate limit Server Action dan Better Auth memakai penyimpanan in-memory per proses. Deployment multi-instance memerlukan Redis/DB bersama, dan reverse proxy harus menimpa `X-Forwarded-For`.
- Proteksi session hijacking bersifat sebagian (cookie flags, pencabutan sesi, pemeriksaan otoritatif tanpa cookie cache). Deteksi pencurian token atau pengikatan perangkat belum ada.
- `src/proxy.ts` tidak lagi memantulkan `/login` hanya karena cookie ada; hal ini mencegah loop ketika cookie sudah tidak valid.

### Verifikasi Public Website (Section 3)

**Rute yang merespons 200:**

- `/`, `/search`, `/search?q=cendana`, `/search?district=padang-utara`
- `/kost/kost-putri-cendana`
- `/tentang`, `/cara-kerja`, `/faq`, `/kontak`, `/kebijakan-privasi`, `/syarat-ketentuan`
- `/sitemap.xml`, `/robots.txt`

**Yang diuji:**

- Form pencarian di landing page mengirim `q` dan `district` ke `/search`; hasil `rantau` di Kecamatan Padang Selatan ditemukan.
- Filter kecamatan mempertahankan kata kunci, chip aktif memakai `aria-current="page"`, dan tautan “Reset filter” menghapus `q` + `district`.
- Drawer navigasi mobile dapat dibuka, ditutup dengan Escape, dan mengembalikan fokus ke tombol pembuka. Fokus Tab dibatasi di dalam drawer.
- Screenshot 375 px, 768 px, dan 1440 px untuk landing, pencarian, detail, Tentang, FAQ, dan Kontak tidak menghasilkan horizontal overflow.
- Landing page dan detail kost memuat JSON-LD yang valid; detail memakai `LodgingBusiness`.
- Metadata canonical, Open Graph, Twitter card, dan gambar OG `/og/kostku-og.png` tersedia. Detail kost memakai metadata dinamis dan gambar OG properti jika bukan SVG.
- `sitemap.xml` memuat rute statis dan URL properti yang dipublikasikan; `robots.txt` memblokir area privat.
- Galeri detail menampilkan seluruh foto (2 foto pada data demo), fasilitas diurutkan, dan harga/DP tiap durasi tampil.
- Detail kost memeriksa slug sebelum merender shell. Slug tidak dikenal menampilkan UI not-found dengan `noindex`; karena Cache Components, status HTTP tetap 200 (soft 404). Hard 404 memerlukan pemeriksaan slug di Proxy.
- `npm run db:seed:demo` membuat 4 properti demo; data ini hanya untuk development dan tidak dijalankan oleh `prisma db seed` biasa.

**Catatan Section 3:**

- Email kontak `halo@kostku.id` pada `src/lib/site.ts` masih berupa placeholder dan harus diganti sebelum production.
- Featured Kost mengambil 3 properti terbaru; katalog kosong menampilkan empty state, bukan data palsu.
- Halaman informasi sengaja tidak mengklaim booking, pembayaran, chat langsung, atau pengelolaan properti yang belum tersedia.
- Data demo memakai ilustrasi SVG di `public/demo`; gambar SVG ditandai `unoptimized` pada `next/image`.

<<<<<<< HEAD
### Verifikasi Owner Dashboard (Section 5.1–5.3)

**Rute yang merespons 200 dengan sesi OWNER:**

- `/owner/dashboard`, `/owner/properties`, `/owner/properties/new`, `/owner/profile`
- `/owner/properties/[id]/edit` (hanya properti milik sendiri)
- `/uploads/avatars/[file]` (penyajian foto profil)

**Yang diuji (production build + Chromium E2E):**

- Login OWNER membuka `/owner/dashboard`; empat kartu statistik (total properti, total kamar, kamar terisi, kamar tersedia), grafik kunjungan 14 hari, aktivitas terbaru, dan ringkasan properti tampil.
- Kamar terisi dihitung dari lease `ACTIVE` dan booking yang memblokir tanggal hari ini; kamar tersedia hanya unit `ACTIVE` yang tidak terisi.
- Tambah properti menyimpan draft, mengarahkan ke halaman edit dengan `?created=1`, dan menampilkan status `Draft`.
- Edit nama/deskripsi/alamat/kecamatan/tipe kost tersimpan dan langsung tercermin di daftar serta dashboard.
- Publikasi lewat menu baris berhasil; properti muncul di dashboard dan halaman publik `/kost/[slug]`.
- Kunjungan pemilik sendiri tidak dihitung (`counted: false`); kunjungan anonim menambah counter (`counted: true`).
- Nonaktifkan properti mengubah status menjadi `ARCHIVED` dan menyembunyikannya dari katalog.
- Hapus properti membersihkan kamar, unit, opsi sewa, dan gambar terkait; properti hilang dari daftar dan halaman publiknya menampilkan UI not-found.
- Profil: nama, telepon, alamat, dan tanggal lahir tersimpan; unggah foto JPG/PNG/WEBP lolos validasi MIME + magic bytes + batas 2 MB dan foto tampil dari `/uploads/avatars/...`.
- Setiap aksi memakai `requireRole(OWNER)` dan `assertPropertyOwnership`; query halaman edit memakai `findFirst({ id, ownerId })`, sehingga ID properti milik pemilik lain tidak dapat dibuka atau diubah.
- Publikasi ditolak bila nama, deskripsi (min. 40 karakter), alamat (min. 10 karakter), kecamatan aktif, atau tipe kost belum lengkap.
- Endpoint kunjungan dibatasi 120 permintaan/menit per IP dan mengembalikan `429` + `Retry-After` saat terlampaui.

**Catatan Section 5.1–5.3:**

- Section 5.4–5.8 (informasi harga/fasilitas/peraturan, foto properti, kamar, penghuni, pengaturan akun) belum dikerjakan. Form properti saat ini hanya mengelola field inti yang dibutuhkan untuk publikasi.
- Draft memakai schema yang sama dengan publikasi, sehingga field inti tetap wajib diisi saat menyimpan draft. Autosave draft parsial belum tersedia.
- Penghapusan properti sengaja ditolak jika sudah ada booking, sewa, ulasan, atau laporan; gunakan Nonaktifkan agar riwayat tetap utuh.
- Foto profil disimpan di `storage/uploads/avatars` (di luar `public/`) dan disajikan oleh route handler. `next start` tidak menyajikan file yang baru dibuat di `public/` setelah build, sehingga penyimpanan di `public/` sempat menghasilkan 404. Untuk production, pindahkan ke object storage.
- `PropertyView` mencatat satu baris per kunjungan; deduplikasi per sesi browser dilakukan di client (`sessionStorage`), bukan di server.
- Halaman publik memakai Cache Components/PPR, sehingga slug yang dihapus atau tidak dikenal merespons HTTP 200 dengan UI not-found + `noindex` (soft 404).
=======
### Verifikasi Security (Section 12)

**Tanggal:** 10 Desember 2026

**File yang diubah/ditambahkan:**

- `package.json` — `overrides` untuk `cross-spawn` 7.1.2 dan `effect` 3.22.6.
- `next.config.ts` + `src/lib/security-headers.ts` — security headers dan CSP.
- `src/lib/search-params.ts` — normalisasi parameter pencarian; dipakai `src/app/(public)/search/page.tsx`.
- `src/lib/permissions.ts` — `matchProtectedRoute`/`isWithinPrefix`; dipakai `src/proxy.ts`.
- `tests/unit/{search-params,permissions,security-headers,ownership}.test.ts`.

**Yang diuji:**

- `npm audit --omit=dev` → 0 vulnerability. Sebelum override: 1 critical (`cross-spawn`) + 3 high (`prisma`/`@prisma/config`/`effect`).
- `npx prisma generate` dan `npm run build` tetap berhasil setelah override, sehingga `effect` 3.22.6 kompatibel dengan `@prisma/config` 7.10.1.
- Production build (`npm run start`) mengirim header: CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: strict-origin-when-cross-origin`, `Permissions-Policy`, `Cross-Origin-Opener-Policy: same-origin`, `X-Permitted-Cross-Domain-Policies: none`, dan `Strict-Transport-Security`.
- CSP production tidak memuat `'unsafe-eval'` maupun `ws:`; versi development memuat keduanya untuk React debug dan HMR.
- `/`, `/search`, `/kost/kost-putri-cendana`, dan `/login` merespons 200 dengan header baru; `/owner/dashboard` tanpa sesi tetap 307 ke `/login?redirectTo=%2Fowner%2Fdashboard`.
- Query pencarian `q` sepanjang 130 karakter tidak diteruskan ke filter (input menjadi kosong, hasil tetap dirender); `district` berisi `<script>` ditolak sebagai filter dan tidak dirender sebagai HTML.
- `npm test` → 9 file, 66 test lulus. Test baru mencakup normalisasi pencarian, matriks route-role, isi security header, serta otorisasi kepemilikan properti/booking/pembayaran (termasuk penolakan pihak ketiga dan pembayar yang mencoba memverifikasi pembayarannya sendiri).
- `npm run typecheck` lulus tanpa error; `npm run lint` lulus tanpa error (4 warning lama di skrip tooling `.github`).
- Uji browser Chromium (Playwright) pada `/`, `/search`, `/kost/kost-putri-cendana`, `/login`, dan `/faq`: tidak ada pelanggaran CSP, `pageerror`, atau request gagal; stylesheet tetap diterapkan (`body` = `rgb(243, 239, 231)`) dan form pencarian tetap mengirim `q=cendana` setelah hidrasi.

**Catatan Section 12:**

- Dua item upload tetap `[ ]`: belum ada fitur unggah file, sehingga proteksi upload dan validasi MIME/ukuran belum dapat diimplementasikan atau diuji. Persyaratannya dicatat pada Catatan Section 12.
- Rate limit masih in-memory per proses; deployment multi-instance memerlukan Redis/DB bersama.
- CSP memakai `'unsafe-inline'` untuk script karena Cache Components/PPR tidak kompatibel dengan CSP berbasis nonce. Perlindungan XSS utama tetap escaping React dan escape JSON-LD.
- `npm audit` penuh menyisakan 7 moderate di `@typescript-eslint`/`minimatch` (tooling lint, bukan runtime). Perbaikannya menunggu rilis `eslint-config-next`/`@typescript-eslint` yang lebih baru.
>>>>>>> update_ui

### Catatan dan temuan

- 19 halaman dashboard masih memakai `PlaceholderPage`.
- `tests/e2e` belum ada, sehingga `npm run test:e2e` belum memiliki test.
- Dev log menampilkan peringatan Next.js terkait `instant`/uncached data saat redirect role; build production tetap berhasil.
- Cache Components mengirim shell lebih dulu, sehingga `notFound()` pada detail kost menjadi soft 404 (200 + `noindex`). Hard 404 memerlukan pemeriksaan slug di Proxy.
- Vulnerability dependency sudah diperbaiki lewat `overrides`: `cross-spawn` 7.1.2 dan `effect` 3.22.6. `npm audit --omit=dev` kini 0; sisa 7 moderate hanya pada tooling lint.
- Rate limit baru mencakup endpoint autentikasi dan Server Action autentikasi (login, registrasi, reset password, permintaan email). Endpoint sensitif lain belum ada, sehingga item rate limiting pada Section 12 ditandai sebagian.
<<<<<<< HEAD
- Route API kustom yang ada saat ini bersifat publik: `POST /api/properties/[slug]/view` (rate limited) dan `GET /uploads/avatars/[file]`. `requireApiRole` dan helper kepemilikan sudah tersedia tetapi belum dipakai pada route API. Section 2.2 “Proteksi API berdasarkan role” sengaja tetap belum selesai.
=======
- Belum ada route API kustom; `requireApiRole` dan helper kepemilikan sudah tersedia tetapi belum dipakai. Section 2.2 “Proteksi API berdasarkan role” sengaja tetap belum selesai.
- Fitur upload belum ada, sehingga proteksi upload file dan validasi MIME/ukuran tetap belum dikerjakan (Section 12 dan Section 5.5).
>>>>>>> update_ui

---

**END OF DEVELOPMENT CHECKLIST**