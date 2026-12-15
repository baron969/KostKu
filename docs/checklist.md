# KostKU — Development Checklist

> **Project:** KostKU  
> **Description:** Platform pencarian dan pengelolaan kost berbasis web.  
> **Architecture:** Next.js Fullstack (App Router)  
> **Database:** MySQL  
> **ORM:** Prisma  
> **Styling:** Tailwind CSS  
> **Status:** In Development  
> **Target:** MVP (Minimum Viable Product)

## 13.4 Code Quality
- [x] Tidak ada TypeScript error
- [x] Tidak ada ESLint error
- [x] Tidak ada broken import
- [~] Tidak ada unused component
- [~] Tidak ada dead code
- [x] Tidak ada duplikasi logic yang tidak diperlukan
- [x] Build production berhasil
- [x] Tidak ada console error yang tidak ditangani

> **Catatan 13.4 (13 Desember 2026, selesai):** Seluruh error typecheck (15) dan kegagalan build diperbaiki pada 13 Desember 2026. Perbaikan `tenant/queries.ts`: pemanggilan `propertyCardSelect()` diubah ke konstanta objek `propertyCardSelect` (5 titik). Alur registrasi dua-langkah yang tidak pernah terhubung dan definisinya tidak ada di branch mana pun dihapus pada 13 Desember 2026 (`role-selection-form.tsx`, `role-options.ts`, halaman `register/data`); alur itu **dihidupkan kembali dan dihubungkan dengan benar pada 14 Desember 2026** atas permintaan pemilik (definisi `PublicRegisterRole`/`parsePublicRegisterRole` ditambahkan, `RegisterForm` menerima prop `role` terkunci, `/register` kini menjadi langkah 1) — lihat Catatan 2.1. Dedup aman: `BOARDING_LABEL` publik disatukan di `property-card.tsx` (halaman detail mengimpornya), `startOfUtcDay` disatukan di `src/lib/availability.ts` (dipakai owner + public queries), dan ekspor tak perlu `Wordmark`/`PublicHeader`/`PublicFooter` di `public-shell.tsx` dicabut (tetap dipakai internal). Pemanggilan format sebaris per konteks dibiarkan. Warning uncached-data pada `/tenant/search-history` dan `/tenant/activity` diatasi dengan `export const instant = false` mengikuti pola halaman notifikasi.
>
> **Verifikasi 13 Desember 2026:** `npm run typecheck` lulus 0 error; `npm run lint` lulus 0 error (4 warning lama di `.github`); `npm test` 14 file / 96 test lulus; `npm run build` berhasil; `npm run start` smoke test rute publik dan auth 200 dan konsol browser Chromium bersih (0 error) di `/search`, `/tenant/search-history`, `/tenant/activity`, `/tenant/dashboard`, `/tenant/notifications` dengan sesi tenant uji (akun uji dihapus setelahnya). Saat itu `/register/data` memang 404 karena alur dua-langkah dihapus; alur tersebut dihidupkan kembali pada 14 Desember 2026 (lihat Catatan 2.1).
>
> **Item yang tetap `[~]`:** "Tidak ada unused component" dan "Tidak ada dead code" tetap sebagian karena primitif `DropdownLabel`/`DropdownCheckboxItem` pada design-system UI sengaja dipertahankan sebagai API komponen meski belum ada pemakai. Komponen/query §6.1–6.3 yang dulu termasuk daftar ini (`FavoriteButton`, `getFavoriteProperties`, `getFavoritePropertyIds`, `getTenantProfile`, `getRecentlyViewedProperties`, `getRecommendedProperties`) kini semuanya sudah terhubung ke UI (14 Desember 2026).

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
> - Registrasi publik adalah dua langkah (14 Desember 2026): `/register` memilih jenis akun (Pencari Kost/Pemilik Kost), lalu `/register/data?role=...` mengisi data dengan role terkunci dari langkah pertama dan indikator langkah yang bisa diklik kembali. Role divalidasi server lewat `parsePublicRegisterRole` (`src/lib/permissions.ts`): nilai selain TENANT/OWNER (termasuk ADMIN) atau tanpa role mengalihkan kembali ke `/register`. Form langkah kedua (`RegisterForm` dengan prop `role`, beserta komponen `RegisterSteps`) tidak lagi memiliki pemilih role. Transisi langkah 1→2 memakai navigasi dokumen penuh (anchor biasa), bukan `router.push`, karena navigasi lunak sempat memantul kembali ke langkah 1 akibat cache redirect role tidak valid — teramati dan terverifikasi deterministik saat pengujian (lihat Verifikasi 13 Desember 2026, butir implementasi registrasi dua langkah).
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
- [~] Proteksi API berdasarkan role
- [~] Proteksi akses data antar pengguna
- [x] Pastikan pencari kost tidak dapat mengakses dashboard pemilik
- [x] Pastikan pemilik kost tidak dapat mengakses dashboard admin
- [x] Pastikan admin tidak dapat melakukan tindakan yang mengubah data pemilik secara langsung
- [x] Uji akses halaman melalui URL secara langsung
- [x] Uji manipulasi request dari browser

> **Catatan 2.2**
>
> - `src/proxy.ts` hanya memeriksa keberadaan cookie (optimistic). Pembatasan role yang otoritatif dilakukan di layout/page lewat `requireRole`; karena itu item middleware ditandai sebagian.
> - Route API kustom yang ada: `POST /api/tenant/contacts` dan `POST /api/tenant/search-history` (keduanya khusus TENANT lewat `requireApiRole`, rate-limited, dan divalidasi Zod), `POST /api/properties/[slug]/view` (publik by design, rate-limited), dan `GET /uploads/avatars/[file]` (penyajian avatar). Item ini tetap sebagian karena belum ada matriks proteksi role untuk seluruh API, dan helper `requireApiRole` baru dipakai di dua route tenant tersebut.
> - Helper kepemilikan (`assertPropertyOwnership`, `assertBookingAccess`, `assertPaymentVerifier`) tersedia dan lulus unit test. `assertPropertyOwnership` sudah dipakai Server Action properti owner; helper booking dan pembayaran belum punya pemakai karena modul booking/pembayaran belum dibangun.
> - Admin tidak memiliki formulir untuk mengubah konten milik pemilik (informasi, harga, foto, kamar, penghuni, password) — area admin hanya membaca dan, untuk moderasi, mengubah status tayang properti (arsipkan/kembalikan dengan alasan wajib + audit + notifikasi pemilik, §8.3–8.4 dikerjakan 14 Desember 2026). Dengan pembedaan konten-vs-status-tayang itu item ini ditandai selesai.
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
- [x] Tampilkan seluruh kost yang aktif dan dipublikasikan
- [x] Buat komponen Kost Card
- [x] Tampilkan foto utama kost
- [x] Tampilkan nama kost
- [x] Tampilkan lokasi
- [x] Tampilkan harga
- [x] Tampilkan tipe kost
- [x] Tampilkan fasilitas utama
- [x] Tampilkan status ketersediaan
- [x] Pagination atau infinite scroll
- [x] Loading state
- [x] Empty state
- [x] Error state

## 4.2 Search & Filter
- [x] Pencarian berdasarkan nama kost
- [x] Pencarian berdasarkan lokasi
- [x] Filter berdasarkan harga minimum
- [x] Filter berdasarkan harga maksimum
- [x] Filter berdasarkan tipe kost
- [x] Filter berdasarkan fasilitas
- [x] Filter berdasarkan ketersediaan kamar
- [x] Sorting berdasarkan harga termurah
- [x] Sorting berdasarkan harga termahal
- [x] Sorting berdasarkan terbaru
- [x] Reset seluruh filter
- [x] Sinkronisasi filter dengan URL query parameters

## 4.3 Detail Kost
- [x] Halaman detail kost
- [x] Galeri foto kost
- [x] Informasi lengkap kost
- [~] Informasi pemilik
- [x] Alamat kost
- [x] Deskripsi kost
- [x] Daftar fasilitas
- [x] Informasi harga
- [x] Informasi tipe kamar
- [x] Informasi ketersediaan
- [x] Peraturan kost
- [~] Informasi kontak pemilik
- [x] Tombol menghubungi pemilik
- [x] Kost serupa atau rekomendasi
- [x] Metadata SEO untuk detail kost

> **Catatan 4.1–4.3 (13 Desember 2026)**
>
> - Parameter pencarian mengikuti TDD §11.1 (`district`, `minPrice`, `maxPrice`, `facilities`, `boardingType`, `availability`, `page`, `sort`) dan dinormalisasi di `src/lib/search-params.ts` sebelum menyentuh Prisma. Nilai tidak valid (termasuk rentang harga terbalik) menghapus filter terkait, bukan menggagalkan halaman.
> - Semantik filter harga: properti lolos bila **ada RentalOption aktif** yang harganya di dalam rentang (filter di database pada `rental_options.price`, TDD §11.2), bukan hanya harga termurahnya. Semantik fasilitas: properti harus memiliki **semua** fasilitas yang dipilih.
> - Ketersediaan mengikuti TDD §11.3 dan dihitung dari unit tercatat (`src/lib/availability.ts`): `Tersedia` bila ada unit ACTIVE tanpa lease aktif/booking pemblokir (APPROVED, PAYMENT_REVIEW, CONFIRMED) yang mencakup hari ini; `Penuh` bila unit ACTIVE tercatat tetapi semua terhalang; `Ketersediaan belum dicatat` bila belum ada unit ACTIVE tercatat. Data demo saat ini belum memiliki unit apa pun, sehingga seluruh katalog berlabel "belum dicatat" dan filter "Hanya yang tersedia" mengembalikan empty state secara jujur. Status adalah potret hari ini, bukan jaminan kamar masih tersedia saat booking dilakukan.
> - Sorting harga memakai opsi sewa aktif termurah per properti; properti tanpa harga aktif selalu terakhir pada kedua arah. Pagination server-side 12 per halaman (contoh `limit=12` pada TDD §11.1) dengan kontrol nomor halaman + Sebelumnya/Berikutnya; `page` di luar rentang di-clamp ke halaman terakhir.
> - Error state: bila query hasil pencarian gagal, halaman menampilkan state error dengan aksi "Coba lagi" (URL yang sama) dan "Reset filter", bukan error boundary global.
> - Kost serupa pada halaman detail: maksimal 3 properti published selain properti itu sendiri, prioritaskan kecamatan yang sama lalu lengkapi dengan tipe kost yang sama, urut terbaru. Panel ringkasan detail kini juga menampilkan baris Ketersediaan.
> - `SearchHistoryTracker` kini terpasang di `/search` untuk tenant yang login (terverifikasi 13 Desember 2026: pencarian `q=cendana` dari browser tercatat dan muncul di `/tenant/search-history` serta lini masa `/tenant/activity`). Karena itu §6.4 "Simpan riwayat pencarian" naik ke `[x]`; §6.5 "Riwayat interaksi" tetap `[~]` karena favorit masih tidak dapat ditambahkan dari UI.

> **Catatan 4.3**
>
> - Nama pemilik tampil di header detail ("Dikelola oleh ..."). Nomor telepon tidak pernah ditampilkan sebagai teks: kontak hanya tersedia lewat tombol WhatsApp bila pemilik mengaktifkan `showWhatsAppContact` dan nomor lolos normalisasi (detail di Catatan 7.1). Karena itu item kontak pemilik ditandai sebagian, sedangkan tombol menghubungi pemilik ditandai selesai.

---

# 7. CONTACT & COMMUNICATION

## 7.1 Menghubungi Pemilik
- [x] Tombol WhatsApp pemilik
- [x] Format pesan WhatsApp otomatis
- [x] Validasi nomor telepon
- [x] Catat aktivitas kontak
- [x] Pastikan nomor kontak hanya ditampilkan sesuai pengaturan pemilik

> **Catatan 7.1**
>
> - Tombol muncul di panel ringkasan halaman detail kost (`/kost/[slug]`) hanya bila pemilik mengaktifkan `showWhatsAppContact` (default tampil, dapat diubah di profil pemilik) dan nomor lolos normalisasi `wa.me` (`src/lib/whatsapp.ts`). Pesan otomatis terisi nama kost dan kecamatan dari listing.
> - Klik oleh tenant yang login tercatat sebagai `OwnerContactEvent` (`POST /api/tenant/contacts`), muncul di riwayat aktivitas tenant, dan memicu notifikasi ke pemilik. Pengunjung anonim tidak dicatat karena endpoint kontak khusus role TENANT.

## 7.2 Notifikasi
- [x] Sistem notifikasi pengguna
- [x] Notifikasi perubahan status kost
- [x] Notifikasi informasi akun
- [~] Notifikasi aktivitas penting
- [x] Tandai notifikasi sebagai dibaca
- [x] Hapus notifikasi
- [x] Badge jumlah notifikasi belum dibaca

> **Catatan 7.2**
>
> - Notifikasi adalah in-app berbasis database (`Notification`, `NotificationPreference`). Service `src/modules/notifications/service.ts` membuat notifikasi kecuali pengguna menonaktifkan tipe tersebut; tidak ada baris preferensi berarti tetap aktif.
> - Halaman daftar tersedia untuk ketiga role (`/tenant/notifications`, `/owner/notifications`, `/admin/notifications`) dengan tandai dibaca (per item dan semua), hapus per item, dan badge jumlah belum dibaca di sidebar dashboard. Semua mutasi dibatasi ke baris milik pengguna yang login.
> - Producer yang sudah berjalan: status properti berubah memberi notifikasi ke tenant yang memfavoritkan properti tersebut; klik WhatsApp memberi notifikasi ke pemilik; password berubah memberi notifikasi akun melalui database hook akun Better Auth untuk endpoint `/change-password` dan `/reset-password`.
> - Producer booking, pembayaran, invoice, dan laporan (TDD §12.1) belum dibuat karena modul-modul tersebut masih placeholder; ditambahkan saat modulnya dibangun.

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

## 5.6 Manajemen Kamar
- [x] Tambah tipe kamar
- [x] Edit tipe kamar
- [x] Hapus tipe kamar
- [x] Input harga kamar
- [x] Input jumlah kamar
- [x] Input fasilitas kamar
- [x] Kelola status ketersediaan
- [x] Kelola jumlah kamar tersedia
- [x] Kelola jumlah kamar terisi

> **Catatan 5.6 (13 Desember 2026)**
>
> - Halaman `/owner/rooms` menampilkan pemilih properti lalu tipe-tipe kamar (Room) properti terpilih, sesuai pemisahan TDD §483–498: Room = tipe kamar, RentalOption (durasi, harga, DP, aktif) melekat pada tipe, RoomUnit = unit fisik.
> - Jumlah kamar dikelola sebagai jumlah unit: kode dibuat berurutan berpadding (`01`, `02`, ...); mengurangi jumlah hanya menghapus unit kosong dari urutan tertinggi dan ditolak bila unit terpilih punya riwayat booking/lease (`planUnitSync` di `src/modules/owner/lib/unit-sync.ts`, teruji unit). Status tiap unit (Aktif/Perawatan/Nonaktif) dikelola per baris; jumlah tersedia/terisi adalah turunan hitungan unit ACTIVE yang tidak/terhalang lease aktif atau booking pemblokir hari ini, memakai ringkasan yang sama dengan katalog publik.
> - Fasilitas kamar memakai relasi baru `RoomFacility` (migration `room_facilities`, 13 Desember 2026) dan ditampilkan sebagai badge pada baris kamar di halaman detail publik, di samping fasilitas properti.
> - Hapus kamar bersifat permanen dalam transaksi (opsi harga, fasilitas, unit, gambar, lalu kamar) dan ditolak bila kamar sudah punya booking/lease — mengikuti pola hapus properti.
> - Terverifikasi end-to-end 13 Desember 2026 dengan Chromium (registrasi owner, buat properti + fasilitas + peraturan, publikasikan, tambah kamar 3 unit + 2 opsi harga, ubah jumlah unit 3→2, set unit 01 ke Perawatan, validasi DP > harga ditolak, detail publik menampilkan harga/fasilitas kamar/peraturan/ketersediaan, hapus kamar). Akun dan properti uji dihapus setelahnya. Bug padding kode unit yang ditemukan saat pengujian awal sudah diperbaiki dan ditutup unit test.

## 5.4 Manajemen Informasi Kost
- [x] Input nama kost
- [x] Input deskripsi
- [x] Input alamat
- [x] Input lokasi
- [x] Input harga
- [x] Pilih tipe kost
- [x] Pilih fasilitas
- [x] Input peraturan kost
- [ ] Input informasi tambahan
- [x] Validasi seluruh field

> **Catatan 5.4**
>
> - Form properti owner sudah memiliki input nama, deskripsi, alamat, kecamatan (lokasi), dan tipe kost, lengkap dengan validasi skema inti di `src/modules/owner/schemas/owner.schema.ts` (`propertyCoreSchema`); field inilah yang diminta §5.3 sebelum publikasi.
> - Harga diatur per tipe kamar di halaman Kamar (§5.6: RentalOption per durasi, harga, DP, status aktif), bukan sebagai field properti. Fasilitas properti dipilih lewat checkbox pada form properti dan disimpan sebagai `PropertyFacility`; peraturan kost dikelola sebagai baris judul+deskripsi+aktif (`PropertyRule`) pada form yang sama dan disimpan menggantikan set sebelumnya dalam transaksi.
> - "Input informasi tambahan" tetap `[ ]` atas keputusan pemilik (13 Desember 2026): skema Property tidak punya field tambahan dan deskripsi sudah menampung informasi tambahan, jadi tidak dibuat kolom baru.
> - "Validasi seluruh field" selesai untuk seluruh field yang ada: skema inti properti, keberadaan kecamatan/fasilitas aktif di server, baris peraturan, serta (di form kamar) nama, jumlah unit, fasilitas kamar, dan opsi harga termasuk aturan DP tidak melebihi harga.

## 5.5 Manajemen Foto
- [x] Upload foto kost
- [x] Preview foto sebelum upload
- [x] Hapus foto
- [x] Ganti foto
- [x] Pilih foto utama
- [x] Batasi ukuran file
- [x] Validasi format file
- [x] Optimasi ukuran gambar
- [x] Atur urutan foto
- [x] Proteksi file upload

> **Catatan 5.5 (13 Desember 2026)**
>
> - Pengelola foto ada di halaman edit properti (`PropertyPhotoManager`): unggah banyak file dengan pratinjau lokal sebelum mengirim, ganti foto per kartu, hapus dengan modal konfirmasi, tombol Naik/Turun untuk urutan, dan "Jadikan utama" (urutan pertama = foto utama katalog/galeri). Maksimal 20 foto per properti.
> - Penyimpanan mengikuti pola avatar: file hasil proses disimpan sebagai WebP di `storage/uploads/properties` dengan nama UUID acak dan disajikan lewat route handler `/uploads/properties/[file]` (nama file dibatasi UUID + ekstensi dikenal, cache immutable, `nosniff`), bukan di `public/` yang tidak melayani file baru pada `next start`. URL lama non-lokal (mis. ilustrasi demo) tidak pernah dihapus dari disk.
> - Validasi upload di server sebelum proses apa pun: allowlist JPG/PNG/WebP berdasarkan magic bytes (bukan MIME dari klien, SVG ditolak), batas 5 MB per file, lalu optimasi dengan sharp (rotasi mengikuti EXIF, resize maks 1920px tanpa pembesaran, WebP kualitas 80). `sharp` kini dependensi langsung di `package.json`. Semua mutasi memakai sesi OWNER dan memeriksa kepemilikan properti/foto di server.
> - Terverifikasi end-to-end 13 Desember 2026 dengan Chromium (unggah 2 foto termasuk gambar 2400px dengan pratinjau, jadikan foto kedua sebagai utama, ganti foto, hapus foto, dan foto tersimpan tampil di halaman detail publik) tanpa error konsol. Data dan berkas uji dihapus setelahnya.

## 5.7 Manajemen Penghuni
- [x] Daftar penghuni
- [x] Detail penghuni
- [x] Tambah data penghuni
- [x] Edit data penghuni
- [x] Hapus data penghuni
- [x] Hubungkan penghuni dengan kamar
- [x] Catat tanggal mulai sewa
- [x] Catat tanggal akhir sewa
- [x] Kelola status penghuni

> **Catatan 5.7 (13 Desember 2026)**
>
> - Penghuni adalah akun pencari kost (TENANT) terdaftar sebagaimana PRD ("penghuni wajib memiliki akun"), dicatat pemilik sebagai Lease manual: pilih akun penghuni, lalu unit lewat pemilih berjenjang properti → tipe kamar → unit, dan tanggal mulai/akhir sewa (interval half-open `[mulai, akhir)`).
> - Migration `lease_booking_optional` membuat `Lease.bookingId` nullable: lease manual tidak memiliki booking (modul booking dikerjakan di §16, dan lease dari booking tetap terhubung bookingId-nya). Karena itu lease manual tidak membawa snapshot harga; harga sewa tetap berada di RentalOption kamar.
> - Validasi bentrok memakai logika interval yang sama dengan ketersediaan publik: unit harus berstatus Aktif dan tidak boleh ada lease ACTIVE atau booking pemblokir yang tumpang tindih pada unit dan periode yang sama — berlaku saat menambah, mengubah (tidak termasuk lease itu sendiri), dan mengaktifkan kembali sewa.
> - Status sewa dikelola eksplisit: Aktif, Selesai (COMPLETED), Diakhiri (TERMINATED); menghapus data ditolak bila sudah ada tagihan pada lease tersebut (gunakan Akhiri/Selesai). Akun penghuni tidak pernah ikut terhapus. Mengubah data penghuni hanya mengizinkan penggantian unit/periode — akun penghuni adalah identitas lease dan tidak diganti lewat formulir.
> - Terverifikasi end-to-end 13 Desember 2026 dengan Chromium (catat penghuni untuk unit 01, periode tumpang tindih pada unit yang sama ditolak, akhiri sewa mengembalikan ketersediaan publik menjadi Tersedia, hapus data lease) tanpa error konsol. Data uji dihapus setelahnya.

## 5.8 Manajemen Pengaturan
- [x] Pengaturan akun
- [x] Pengaturan keamanan
- [x] Ganti password
- [x] Pengaturan notifikasi
- [x] Pengaturan privasi

> **Catatan 5.8 (13 Desember 2026)**
>
> - Halaman `/owner/settings` menggantikan placeholder dan berisi empat kartu: Akun, Keamanan, Notifikasi, Privasi. Cakupannya sesuai keputusan pemilik (13 Desember 2026): pengaturan akun adalah ringkasan akun (nama, email, role, status, status verifikasi email, telepon, tanggal bergabung) dengan tombol ke halaman Profil untuk mengubah data — tidak ada ganti email atau hapus akun.
> - Ganti password memakai `authClient.changePassword` (`src/lib/auth-client.ts`, `revokeOtherSessions: true`) lewat endpoint HTTP Better Auth: validasi klien untuk minimal 8/maksimal 128 karakter, konfirmasi, dan password baru berbeda; database hook autentikasi yang sudah ada mengirim notifikasi keamanan `account_password_changed` karena panggilan HTTP membawa path `/change-password`.
> - Preferensi notifikasi disimpan per jenis di `NotificationPreference` (baris baru = aktif). Untuk owner saat ini hanya jenis yang benar-benar diterimanya yang dapat diubah ("Pencari menghubungi lewat WhatsApp"); notifikasi keamanan password selalu aktif dan tidak dapat dimatikan — penegaranya `isSettableNotificationType` di `src/modules/notifications/preferences.ts`, teruji unit. Jenis baru (booking/pembayaran) ditambahkan ke daftar ini saat modulnya dibangun (§16).
> - Privasi adalah satu toggle `showWhatsAppContact` yang sama dengan form Profil (tanpa field baru): nomor tidak pernah ditampilkan sebagai teks, tombol WhatsApp hanya muncul bila toggle aktif dan nomor lolos normalisasi. Toggle di kedua tempat saling tersinkron lewat pembacaan ulang data.
> - Terverifikasi end-to-end 13 Desember 2026 dengan Chromium (password saat ini salah ditolak, ganti password berhasil dan notifikasi keamanan muncul di pusat notifikasi owner, password baru dapat login 200 sedangkan password lama 401, toggle notifikasi kontak dan toggle privasi bertahan setelah reload dan tersinkron ke checkbox Profil). Akun uji dihapus setelahnya.

---

# 6. TENANT DASHBOARD (PENCARI KOST)

## 6.3 Favorit Kost
- [x] Tambahkan kost ke favorit
- [x] Hapus kost dari favorit
- [x] Halaman daftar favorit
- [x] Sinkronisasi favorit dengan database
- [x] Validasi agar tidak ada favorit duplikat

## 6.2 Profil Pengguna
- [x] Halaman profil
- [x] Edit nama
- [x] Edit nomor telepon
- [x] Edit foto profil
- [x] Edit informasi akun

## 6.1 Dashboard Overview
- [x] Halaman dashboard pencari kost
- [x] Ringkasan aktivitas
- [x] Kost yang terakhir dilihat
- [x] Rekomendasi kost
- [x] Aktivitas terbaru

## 6.4 Riwayat Pencarian
- [x] Simpan riwayat pencarian
- [x] Tampilkan riwayat pencarian
- [x] Hapus riwayat pencarian
- [x] Buka kembali pencarian sebelumnya

## 6.5 Riwayat Aktivitas
- [x] Riwayat kost yang dilihat
- [x] Riwayat kontak pemilik
- [x] Riwayat interaksi dengan kost

> **Catatan 6.4–6.5**
>
> - Halaman riwayat pencarian (`/tenant/search-history`) sudah menampilkan daftar, menghapus per item dan semua, serta membuka kembali pencarian. Endpoint `POST /api/tenant/search-history` (khusus TENANT, rate-limited) menyimpan filter yang dikirim klien.
> - Komponen `SearchHistoryTracker` (`src/components/tenant/search-history-tracker.tsx`) kini terpasang di halaman `/search` untuk tenant yang login. Terverifikasi 13 Desember 2026: pencarian `q=cendana` dari browser tercatat lewat `POST /api/tenant/search-history` (201) dan muncul di halaman riwayat serta lini masa aktivitas. Parameter `minPrice`, `boardingType`, `facilities`, `availability`, `sort`, dan `page` yang dibangun `reopenHref` kini juga dibaca halaman publik `/search` (implementasi §4, 13 Desember 2026).
> - Halaman aktivitas (`/tenant/activity`) menampilkan lini masa gabungan view, favorit, pencarian, dan kontak dari database. View tercatat lewat tracker halaman detail, kontak lewat tombol WhatsApp untuk tenant login, dan pencarian lewat tracker di atas. Favorit semula belum dapat ditambahkan dari UI (tombol belum terpasang, halaman masih placeholder); sejak 14 Desember 2026 favorit dapat ditambah/dihapus dari UI sehingga riwayat interaksi naik ke `[x]` (lihat butir berikutnya).
> - Audit §6 (14 Desember 2026): dashboard tenant (`/tenant/dashboard`) hanya menampilkan header "Ringkasan aktivitas" dan empat kartu statistik (booking aktif, tagihan belum dibayar, kost favorit, notifikasi baru) — terverifikasi dengan sesi tenant (200, kartu tampil). Widget terakhir dilihat, rekomendasi, dan aktivitas terbaru **belum** ada di dashboard, meskipun query pendukungnya (`getRecentlyViewedProperties`, `getRecommendedProperties`, `getTenantActivity`) sudah ada di `src/modules/tenant/queries.ts`. Halaman profil dan favorit masih `PlaceholderPage` (terverifikasi teks placeholder tampil), meskipun backend-nya sudah siap: `updateTenantProfileAction`/`removeTenantAvatarAction` (nama, telepon, foto, alamat, tanggal lahir) dan `toggleFavoriteAction` (termasuk guard duplikat unik) beserta komponen `FavoriteButton` sudah ada tetapi belum terhubung ke UI mana pun. Karena itu item §6.1 widget, §6.2, dan §6.3 tetap `[ ]` sampai UI-nya dikerjakan (Tahap 3). Ketiganya kemudian dikerjakan pada 14 Desember 2026 (widget §6.1 pada butir berikutnya; §6.2 dan §6.3 pada butir setelahnya).
> - §6.1 selesai dikerjakan pada 14 Desember 2026: dashboard tenant kini menampilkan widget Terakhir Dilihat (query yang sudah ada), Rekomendasi, dan Aktivitas Terbaru (5 item terakhir, memakai komponen `ActivityList` yang sama dengan halaman aktivitas penuh). Bagian yang kosong disembunyikan. Rekomendasi memakai label jujur: "Rekomendasi untuk Anda" hanya bila ada skor personalisasi dari riwayat lihat/favorit (`getRecommendedProperties` kini melaporkan `personalized`); bila tidak ada sinyal, daftar yang sama tampil sebagai "Kost terbaru". Terverifikasi end-to-end dengan Chromium: tenant baru melihat fallback "Kost terbaru" tanpa bagian personal; setelah membuka detail kost, dashboard menampilkan Terakhir Dilihat, Rekomendasi untuk Anda, dan Aktivitas Terbaru berisi kunjungan tersebut. §6.2 dan §6.3 tetap belum dikerjakan pada saat itu.
> - §6.2 dan §6.3 selesai dikerjakan pada 14 Desember 2026 dengan menghubungkan backend yang sudah ada: halaman `/tenant/profile` memakai `TenantProfileForm` + `updateTenantProfileAction`/`removeTenantAvatarAction` yang sudah ada (nama, telepon, alamat, tanggal lahir, unggah/hapus foto profil dengan validasi avatar yang sama); `FavoriteButton` kini terpasang sebagai tombol inline pada panel ringkasan detail (tenant login, status awal dari `getFavoritePropertyIds`) dan sebagai overlay hati pada kartu di hasil pencarian, widget dashboard, kost serupa, dan halaman favorit; halaman `/tenant/favorites` menampilkan daftar dari `getFavoriteProperties` dengan kartu yang dapat dilepas favoritnya dari tempat yang sama. Duplikat dicegah constraint unik `(tenantId, propertyId)` dan penanganan P2002 pada `toggleFavoriteAction`. Terverifikasi end-to-end dengan Chromium (favorit dari detail bertahan setelah reload, muncul di halaman favorit, lepas dari overlay di kartu, tambah dari overlay pencarian, profil tersimpan setelah reload termasuk foto lalu dihapus, dan peristiwa favorit muncul di lini masa aktivitas), tanpa error konsol. §17 "Pencari kost dapat menyimpan kost favorit" ikut naik ke `[x]`.

---

# 9. REPORT & MODERATION SYSTEM

## 9.1 Sistem Pelaporan
- [x] Tombol laporkan kost
- [x] Pilihan kategori laporan
- [x] Input deskripsi laporan
- [x] Upload bukti laporan jika diperlukan
- [x] Simpan laporan ke database
- [x] Cegah laporan duplikat yang tidak wajar
- [x] Status laporan

## 9.2 Penanganan Laporan
- [x] Daftar laporan untuk admin
- [x] Detail laporan
- [x] Proses review laporan
- [x] Status laporan: Pending
- [x] Status laporan: In Review
- [x] Status laporan: Resolved
- [x] Status laporan: Rejected
- [x] Catatan keputusan admin
- [x] Notifikasi hasil laporan

> **Catatan 9.1–9.2 (14 Desember 2026)**
>
> - Pelapor adalah tenant yang login (skema mewajibkan `reporterId`); tombol "Laporkan kost ini" di panel ringkasan detail membuka modal kategori (daftar tetap di `src/modules/reports/lib/report-options.ts`), judul opsional (default label kategori), deskripsi (10–5000 karakter), dan bukti opsional. Pengunjung non-tenant diarahkan ke login dengan `redirectTo` kembali ke halaman kost. Pengiriman dibatasi rate-limit 5 laporan/jam.
> - Duplikat dicegah di dua lapis: laporan aktif (OPEN/IN_PROGRESS) dari pelapor yang sama untuk properti + kategori yang sama ditolak dengan pesan khusus, dan constraint database tetap menjadi penegak terakhir. Bukti maksimal 3 berkas gambar (JPG/PNG/WebP) 5 MB divalidasi magic bytes, disimpan **apa adanya** (tidak di-resize) di `storage/uploads/reports`, dan hanya dapat dibuka pelapor, peninjau, atau admin lewat route terproteksi `/api/reports/attachments/[file]` (pihak lain menerima 404 yang sama dengan berkas tidak ada).
> - Pemetaan status checklist ke enum skema: Pending = `OPEN`, In Review = `IN_PROGRESS`, Resolved = `RESOLVED`, Rejected = `CLOSED` (label tampil Ditolak). Keputusan admin mengisi status + catatan wajib dan peninjau (`assignedTo`); catatan disimpan sebagai `ReportMessage` dan diteruskan ke pelapor lewat notifikasi `report_status_changed`. Laporan baru juga menotifikasi semua admin (`report_created`). Keputusan admin **tidak** mengubah properti pemilik dari halaman ini — tindakan moderasi terhadap properti masuk §8.3/§8.4.
> - Pelapor dapat melihat laporan miliknya beserta status dan catatan peninjau terakhir di `/tenant/reports`. Terverifikasi end-to-end 14 Desember 2026 dengan Chromium: kirim laporan dengan bukti → sukses; pengiriman duplikat aktif ditolak; antrean admin dan detail menampilkan bukti yang termuat lewat route terproteksi (anonim 404); keputusan Selesai + catatan tampil pada laporan pelapor dan notifikasi pelapor. Akun, laporan, dan berkas bukti uji dihapus setelahnya.
> - Satu bug ditemukan dan diperbaiki saat verifikasi: form laporan yang dibuka ulang setelah sukses menampilkan panel sukses lama karena state action tidak ter-reset; dialog kini komponen terpisah yang di-remount setiap dibuka.

---

# 8. ADMIN DASHBOARD

## 8.3 Moderasi Properti
- [x] Daftar seluruh properti
- [x] Detail properti
- [x] Lihat foto properti
- [x] Lihat informasi properti
- [x] Sistem laporan properti
- [x] Daftar properti yang dilaporkan
- [x] Review laporan
- [x] Catat keputusan moderasi
- [x] Sistem penanganan pelanggaran

## 8.1 Admin Overview
- [x] Halaman dashboard admin
- [x] Statistik jumlah pengguna
- [x] Statistik jumlah pemilik
- [x] Statistik jumlah pencari kost
- [x] Statistik jumlah properti
- [x] Statistik properti aktif
- [x] Statistik properti nonaktif

## 8.2 Manajemen Pengguna
- [x] Daftar seluruh pengguna
- [x] Detail pengguna
- [x] Filter berdasarkan role
- [x] Pencarian pengguna
- [x] Lihat status akun
- [x] Lihat tanggal registrasi
- [x] Lihat aktivitas pengguna

## 8.4 Keamanan dan Batasan Admin
- [x] Admin tidak dapat mengubah informasi properti pemilik secara langsung
- [x] Admin tidak dapat mengubah harga kost
- [x] Admin tidak dapat mengubah foto kost
- [x] Admin tidak dapat mengubah data penghuni
- [x] Admin tidak dapat mengakses atau mengubah password pengguna
- [x] Semua tindakan admin tercatat dalam audit log
- [x] Setiap tindakan moderasi memiliki alasan
- [x] Pemilik mendapatkan informasi jika propertinya dikenai tindakan moderasi
- [ ] Sediakan mekanisme keberatan atau banding bagi pemilik
- [x] Terapkan pembatasan akses berdasarkan prinsip least privilege

> **Catatan 8.1–8.4 (14 Desember 2026)**
>
> - Dashboard admin (`/admin/dashboard`) kini menampilkan total pengguna di samping pemilik/penghuni/admin, properti aktif (PUBLISHED) dan nonaktif, kamar, booking, kartu Laporan Pending yang menaut ke antrean tersaring, widget laporan menunggu terbaru, dan aktivitas admin terbaru dari audit log.
> - Manajemen pengguna (`/admin/users`, detail `/admin/users/[id]`): pencarian nama/email, filter role (chip + select), status dan tanggal registrasi pada daftar dan detail, ringkasan hitungan (properti, booking, favorit, laporan diajukan, notifikasi), properti milik pengguna, dan lini masa aktivitas gabungan (melihat, mencari, menghubungi, memfavoritkan, melaporkan) dari data yang tercatat. Admin dapat menonaktifkan (SUSPENDED) dan mengaktifkan kembali akun bukan-admin dengan alasan wajib — sesi akun SUSPENDED langsung tertolak; pengguna terkait dinotifikasi; akun sendiri dan sesama admin tidak dapat diubah statusnya dari sini.
> - Moderasi properti berada di `/admin/monitoring` (daftar semua properti dengan pencarian, filter status, filter "Dengan laporan aktif", jumlah laporan aktif per properti) dan detailnya `/admin/monitoring/[id]` (galeri foto, informasi, fasilitas, peraturan, kamar/harga/unit, daftar laporan properti dengan tautan ke detail laporan, pemilik, dan jejak audit properti). Satu-satunya mutasi admin terhadap properti adalah status tayang: mengarsipkan properti melanggar (wajib alasan, transaksi + audit + notifikasi pemilik) atau mengembalikannya ke katalog. Konten milik pemilik — informasi, harga, foto, kamar, dan data penghuni — tidak pernah diubah admin; tidak ada formulir edit properti di area admin, dan password pengguna tidak pernah ditampilkan maupun diubah admin.
> - Semua tindakan admin tercatat di `AuditLog` dalam transaksi yang sama dengan mutasinya (`recordAuditLog` di `src/modules/admin/lib/audit.ts`, termasuk IP klien): keputusan laporan (§9.2, diperbarui menerapkannya), pengarsipan/pengembalian properti, dan perubahan status akun. Jejak audit terbaru tampil di dashboard dan Monitoring; jejak per properti tampil di detail moderasi.
> - Mekanisme keberatan/banding pemilik atas moderasi **belum** dikerjakan (tetap `[ ]`, ditunda atas keputusan pemilik 14 Desember 2026); pemilik saat ini menerima notifikasi alasan moderasi dan properti yang diarsipkan dapat dikembalikan oleh admin.
> - Terverifikasi end-to-end 14 Desember 2026 dengan Chromium (statistik dashboard, antrean laporan aktif di Monitoring, arsipkan properti dengan alasan → detail publik 404 dan pemilik ternotifikasi → kembalikan → publik 200, cari pengguna → suspend dengan alasan → sesi pemilik langsung dialihkan ke login → aktifkan kembali → akses pulih), tanpa error konsol pada alur tersebut. Data uji dihapus setelahnya.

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
- [~] Proteksi upload file
- [~] Validasi MIME type dan ukuran file
- [~] Pembatasan akses data berdasarkan kepemilikan
- [x] Audit dependency vulnerability
- [~] Audit permission setiap role
- [x] Pastikan error production tidak membocorkan informasi sensitif

> **Catatan Section 12**
>
> - **Audit autentikasi (selesai):** seluruh alur registrasi, login, logout, lupa/reset password, verifikasi email, dan manajemen sesi ditinjau. Password di-hash dengan scrypt (`node:crypto`) bawaan Better Auth; reset memakai token sekali pakai 1 jam dan mencabut semua sesi; cookie `HttpOnly`/`SameSite=Lax`/`Secure` di HTTPS; `getSession()` membaca database (cookie cache dimatikan) sehingga sesi yang dicabut atau akun non-`ACTIVE` langsung ditolak. Rate limit berlapis: endpoint HTTP Better Auth dan Server Action. Sisa risiko yang tercatat: penyimpanan rate limit masih in-memory per proses, verifikasi email belum diwajibkan, dan belum ada deteksi pencurian token/device binding.
> - **Audit authorization (selesai):** setiap area dashboard dilindungi `requireRole` di layout (owner/tenant/admin) dan diperiksa ulang di halaman dashboard; `proxy.ts` hanya cek optimistik keberadaan cookie. Route API kustom tenant (`/api/tenant/contacts`, `/api/tenant/search-history`) memakai `requireApiRole(ROLES.TENANT)`; route publik yang tersisa memang publik by design. Helper kepemilikan (`assertPropertyOwnership`, `assertBookingAccess`, `assertPaymentVerifier`) kini diuji di `tests/unit/ownership.test.ts`, dan `assertPropertyOwnership` sudah dipakai Server Action properti owner.
> - **Audit middleware (selesai):** `src/proxy.ts` tidak menjadi security boundary. Matcher mengecualikan `/api/auth` dan aset statis; pengguna tanpa cookie di area terproteksi diarahkan ke `/login?redirectTo=...`. Pencocokan prefix dipindah ke `matchProtectedRoute` dan diuji agar `/ownerish` tidak dianggap area owner.
> - **Validasi input (sebagian):** input autentikasi divalidasi Zod di server. Parameter pencarian publik kini dinormalisasi lewat `src/lib/search-params.ts` (trim, kata kunci maksimal 100 karakter, district wajib slug) sebelum menyentuh Prisma; nilai tidak valid menghapus filter, bukan membuat query mahal. Form properti owner sudah ada dan divalidasi `propertyCoreSchema` di server; form kamar, booking, dan pembayaran belum ada sehingga validasinya belum dapat dinilai.
> - **SQL Injection:** seluruh akses data memakai Prisma Client; tidak ada `$queryRaw`, `$executeRaw`, atau string SQL yang dirakit manual.
> - **XSS:** React meng-escape seluruh output. Satu-satunya `dangerouslySetInnerHTML` adalah JSON-LD: halaman detail meng-escape `<` menjadi `\u003c`, JSON-LD landing hanya memakai konstanta. Tidak ada HTML dari pengguna yang dirender mentah.
> - **CSRF:** Server Actions Next.js memeriksa origin, dan Better Auth memvalidasi origin untuk endpoint `/api/auth/*`. Tidak ada endpoint mutasi kustom berbasis cookie di luar mekanisme tersebut.
> - **IDOR dan kepemilikan data (sebagian):** helper kepemilikan tersedia dan lulus unit test (tenant/owner/penyedia pembayaran, termasuk penolakan pihak ketiga). `assertPropertyOwnership` sudah diterapkan di seluruh aksi mutasi properti owner; penerapan untuk booking dan pembayaran menunggu modulnya dibuat. TDD §14.2 tetap mensyaratkan integration test saat route tersebut ada.
> - **Rate limiting (sebagian):** login, registrasi, reset password, lupa password, dan kirim ulang verifikasi dibatasi pada endpoint HTTP maupun Server Action. Endpoint tenant `POST /api/tenant/contacts`, `POST /api/tenant/search-history`, dan `POST /api/properties/[slug]/view` juga dibatasi per pengguna/IP. Penyimpanan in-memory; deployment multi-instance perlu Redis/DB bersama dan reverse proxy harus menimpa `X-Forwarded-For`.
> - **Cookie sesi:** `HttpOnly`, `SameSite=Lax`, `Secure` saat base URL HTTPS, masa berlaku 7 hari, refresh harian, dan cookie cache tidak dipakai untuk keputusan otorisasi.
> - **Password:** tidak pernah disimpan plaintext; hash scrypt (bukan Argon2id) sesuai default Better Auth.
> - **Secret:** `.env` di-gitignore dan tidak ter-track; `.env.example` hanya berisi placeholder; seluruh variabel server divalidasi Zod di `src/lib/env.ts`.
> - **Upload file (sebagian):** upload avatar pemilik sudah terproteksi ketat — allowlist JPG/PNG/WebP, verifikasi magic bytes (bukan hanya MIME dari klien), batas 2 MB, nama file acak, tolak SVG, dan penyimpanan privat di `storage/uploads/avatars` (bukan `public/`) yang disajikan lewat `/uploads/avatars/[file]`. Fitur unggah foto kost, bukti transfer, dan lampiran laporan belum dibangun; syarat yang sama (allowlist MIME + signature, batas ukuran, object key acak, storage privat, URL bertanda tangan) wajib dipenuhi saat fitur tersebut dibuat.
> - **Audit dependency (selesai):** `cross-spawn` dipaksa ke 7.1.2 dan `effect` ke 3.22.6 melalui `overrides` di `package.json`; `npm audit --omit=dev` kini 0 vulnerability (sebelumnya 1 critical + 3 high). `npm audit` penuh menyisakan 7 moderate di tooling lint (`@typescript-eslint` → `minimatch`) yang tidak masuk runtime produksi.
> - **Audit permission role (sebagian):** matriks route-ke-role diuji di `tests/unit/permissions.test.ts` dan setiap layout dashboard memakai `requireRole`. Permission mutasi properti sudah diterapkan lewat `assertPropertyOwnership` di Server Action owner; permission untuk kamar, booking, dan pembayaran belum dapat diuji karena fitur tersebut belum ada.
> - **Error produksi:** `error.tsx`/`global-error.tsx` hanya menampilkan pesan umum dan `digest`; error database mentah tidak pernah dikirim ke browser.
> - **Security headers:** ditambahkan lewat `next.config.ts` + `src/lib/security-headers.ts` — CSP, `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy`, `Permissions-Policy`, `Cross-Origin-Opener-Policy`, dan HSTS pada build production. CSP dikirim statis (tanpa nonce) karena aplikasi memakai Cache Components/PPR; `'unsafe-inline'` hanya untuk script bootstrap Next.js, sedangkan `object-src`, `base-uri`, `form-action`, dan `frame-ancestors` dikunci.

---

# 13. TESTING & QUALITY ASSURANCE

## 13.1 Unit Testing
- [~] Test fungsi validasi
- [~] Test business logic
- [x] Test helper functions
- [x] Test authorization logic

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

---

# 17. MVP RELEASE CHECKLIST

Checklist ini menjadi syarat sebelum KostKU dianggap siap diluncurkan.

## Functional Requirements
- [x] Pengguna dapat registrasi dan login
- [x] Pengguna dapat mencari kost
- [x] Pengguna dapat melihat detail kost
- [x] Pemilik dapat membuat properti kost
- [x] Pemilik dapat mengedit properti sendiri
- [x] Pemilik dapat menghapus atau menonaktifkan properti sendiri
- [x] Pemilik dapat mengelola foto kost
- [x] Pemilik dapat mengelola informasi kamar
- [x] Pencari kost dapat menyimpan kost favorit
- [x] Pencari kost dapat menghubungi pemilik
- [x] Pengguna dapat melaporkan properti
- [x] Admin dapat memproses laporan tanpa mengubah data pemilik secara langsung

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

**Tanggal:** 2 Desember 2026 (verifikasi fitur); 10 Desember 2026 (audit dan perbaikan Section 12); 13 Desember 2026 (audit kesesuaian checklist vs web: koreksi penanda status, resolusi konflik merge, verifikasi ulang rute publik dan perintah otomatis).

**Lingkungan:** Windows, MySQL/MariaDB (XAMPP), Node v25.7.0. Alur autentikasi diuji dengan `npm run dev`; build production diuji dengan `npm run build` lalu `npm run start` pada `http://localhost:3000` (10 Desember). Pada 13 Desember smoke test dilakukan lewat `npm run dev` karena `npm run build` sedang gagal (lihat tabel di bawah).

### Ringkasan status

| Status | Jumlah |
| --- | ---: |
| `[x]` Selesai dan diuji | 335 |
| `[~]` Sebagian | 38 |
| `[!]` Terhambat | 1 |
| `[ ]` Belum | 85 |
| **Total** | **459** |

### Perintah otomatis

| Perintah | Hasil |
| --- | --- |
| `npm run typecheck` | Lulus, 0 error (13 Desember 2026, setelah perbaikan §13.4) |
| `npm run lint` | Lulus, 0 error (4 warning pada skrip tooling `.github`) |
| `npm test` | 19 file, 130 test lulus (13 Desember 2026 termasuk test §4, §5.6, §5.5/§5.7, §5.8; +2 test registrasi, +5 test laporan, +5 test skema admin 14 Desember 2026) |
| `npm run build` | Berhasil (13 Desember 2026, setelah perbaikan §13.4; 10 Desember: 42/42 halaman statis) |
| `npm run start` (smoke test 13 Desember) | Rute publik dan halaman auth 200; konsol browser bersih di halaman yang diuji. Alur registrasi dua langkah yang saat itu dihapus dihidupkan kembali 14 Desember 2026 (lihat Catatan 2.1) |
| `npx prisma validate` | Schema valid |
| `npx prisma migrate status` | Database up to date (6 migrations, termasuk `room_facilities` dan `lease_booking_optional`) |
| `npm run db:seed:demo` | Berhasil 10 Desember, 4 properti demo dipublikasikan (tidak dijalankan ulang 13 Desember) |
| `npm audit --omit=dev` | 0 vulnerability (setelah override `cross-spawn` 7.1.2 dan `effect` 3.22.6; diverifikasi ulang 13 Desember 2026) |
| `npm audit` (termasuk dev) | 7 moderate pada tooling lint (`@typescript-eslint`/`minimatch`); tanpa high/critical (10 Desember) |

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
- Slug kost yang tidak dikenal (`/kost/example`): pada verifikasi awal Desember menampilkan UI not-found dengan `noindex` (soft 404, HTTP 200). Pada 13 Desember 2026 perilaku ini sudah berubah menjadi **404 hard** karena `generateMetadata` memanggil `notFound()` — lihat Verifikasi 13 Desember 2026.
- Migration diterapkan pada database kosong: 1 migration, 34 tabel, berhasil.
- Password tersimpan sebagai hash (161 karakter), bukan plaintext.
- Akun uji yang dibuat selama verifikasi sudah dihapus.

### Verifikasi 13 Desember 2026 (audit checklist vs web)

**Yang dijalankan ulang:** `npm run dev` (Next.js 16.4.6 Turbopack) dengan MySQL lokal aktif, lalu seluruh rute publik dicek lewat HTTP; `npm test`, `npm run lint`, `npm run typecheck`, `npm run build`, `npx prisma validate`, `npx prisma migrate status`, dan `npm audit --omit=dev` dijalankan ulang.

**Hasil rute (dev server):**

- 200: `/`, `/search`, `/search?q=cendana`, `/search?district=padang-utara`, `/kost/kost-putri-cendana`, `/tentang`, `/cara-kerja`, `/faq`, `/kontak`, `/kebijakan-privasi`, `/syarat-ketentuan`, `/login`, `/register`, `/forgot-password`, `/reset-password`, `/verify-email`, `/sitemap.xml`, `/robots.txt`.
- Pencarian `q=cendana` menemukan kost Cendana; kata kunci yang tidak ada hasil menampilkan empty state.
- Halaman detail memuat tombol WhatsApp pemilik (`wa.me`) bila nomor lolos normalisasi; tidak ada tombol favorit, laporkan, atau rekomendasi kost serupa di detail.
- 307 ke `/login?redirectTo=...` tanpa sesi: `/owner/dashboard`, `/tenant/dashboard`, `/admin/dashboard`, `/tenant/notifications`, `/owner/notifications`, `/admin/notifications`, `/tenant/profile`, `/tenant/favorites`, `/tenant/search-history`, `/tenant/activity`.
- `/kost/tidak-ada-xyz` → **404 hard** (bukan soft 404 seperti pada verifikasi awal Desember).

**Hasil perintah otomatis:** `npm test` 19 file / 130 test lulus (87 pada audit pagi, +9 test §4, +12 test §5.6/§13.4, +8 test §5.5/§5.7, +2 test §5.8, +2 test registrasi dua langkah 14 Desember, +5 test laporan §9 14 Desember, +5 test skema admin §8 14 Desember); `npm run lint` 0 error (4 warning lama); `npx prisma validate` valid; `npx prisma migrate status` up to date (6 migrations, termasuk `room_facilities` dan `lease_booking_optional`); `npm audit --omit=dev` 0 vulnerability. Audit pagi hari mencatat `typecheck` gagal 15 error dan `build` gagal; keduanya **diperbaiki pada hari yang sama** lewat pekerjaan §13.4 (perbaikan `propertyCardSelect`, penghapusan alur registrasi dua-langkah yang tak terhubung, dedup aman, `instant = false` pada dua halaman tenant) — `typecheck` kini 0 error, `build` berhasil, dan item terkait di §13.4, §15.2, dan §17 kembali `[x]`. Audit pagi hari hanya mengoreksi penanda checklist; implementasi §4 pada hari yang sama mengubah kode pencarian/detail (lihat Catatan 4.1–4.3).

**Penanda yang dikoreksi pada 13 Desember 2026** (alasan di Catatan 5.4, 6.4–6.5, 13.4, dan catatan §2.2/§12):

- §2.2 "Proteksi API berdasarkan role" `[ ]` → `[~]`; §4.3 "Informasi kontak pemilik" `[ ]` → `[~]`, "Tombol menghubungi pemilik" `[ ]` → `[x]`; §5.4 lima field inti form properti `[ ]` → `[x]`; §6.4 "Simpan riwayat pencarian" `[ ]` → `[~]` dan tiga item lain `[ ]` → `[x]`; §6.5 "Riwayat kost yang dilihat" dan "Riwayat kontak pemilik" `[ ]` → `[x]`, "Riwayat interaksi" `[ ]` → `[~]`; §12 dua item upload `[ ]` → `[~]`; §13.1 "Test authorization logic" `[ ]` → `[x]`; §13.4/§15.2/§17 item TypeScript error, broken import, dan build production `[x]` → `[ ]`; §17 item properti owner dan menghubungi pemilik `[ ]` → `[x]`.
- Penandaan `[x]` pada §6.4/§6.5 didasarkan pada kelengkapan kode halaman, query, action, dan endpoint. Uji dengan sesi login **tidak** dilakukan ulang pada 13 Desember 2026 (hanya terverifikasi anonim 307), dan tracker riwayat pencarian dari UI memang belum terpasang — lihat Catatan 6.4–6.5.
- Konflik merge `HEAD` vs `update_ui` di bagian akhir file ini diselesaikan dengan menggabungkan blok Verifikasi Owner Dashboard dan Verifikasi Security; angka ringkasan status di atas dihitung ulang dari seluruh baris tugas checklist.
- Implementasi §4 (13 Desember 2026, lihat Catatan 4.1–4.3): seluruh item §4.1–4.3 ditandai selesai kecuali "Informasi pemilik" dan "Informasi kontak pemilik" yang tetap `[~]`; §6.4 "Simpan riwayat pencarian" naik ke `[x]` setelah tracker terpasang dan terverifikasi dengan sesi tenant; §17 "Pengguna dapat mencari kost" naik ke `[x]`. Filter harga/tipe/fasilitas/ketersediaan, sorting harga, dan pagination terverifikasi lewat `npm run dev` + Chromium (375px dan 1280px: tanpa overflow horizontal, tanpa error konsol). Semantik yang dipilih: harga = ada opsi sewa aktif dalam rentang; fasilitas = semua terpilih wajib ada; ketersediaan tanpa unit tercatat berlabel "Ketersediaan belum dicatat" dan tersaring keluar dari filter tersedia.
- Implementasi §5.8 (13 Desember 2026, lihat Catatan 5.8): seluruh item pengaturan owner selesai — ringkasan akun + tautan profil, ganti password dengan notifikasi keamanan, preferensi notifikasi per jenis (keamanan selalu aktif), dan toggle privasi WhatsApp yang tersinkron dengan Profil. Terverifikasi end-to-end dengan Chromium (password lama ditolak saat login, password baru diterima, toggle bertahan setelah reload) tanpa error konsol selain respons 400 yang memang diharapkan dari percobaan password salah.
- Registrasi dua langkah (14 Desember 2026, lihat Catatan 2.1): `/register` kini memilih role terlebih dahulu (langkah 1, dengan validasi dan indikator langkah), lalu `/register/data?role=...` mengisi data (langkah 2) dengan role terkunci dan tautan kembali via indikator langkah; tanpa role atau role=ADMIN mengalihkan kembali ke `/register`. Terverifikasi end-to-end dengan Chromium dua kali berturut-turut (termasuk urutan klik cepat Pilih → Lanjut) tanpa error konsol. Navigasi antar-langkah memakai dokumen penuh karena navigasi lunak sempat memantul kembali akibat cache redirect (teramati deterministik saat pengujian).
- Implementasi §9.1–9.2 (14 Desember 2026, lihat Catatan 9.1–9.2): seluruh item sistem pelaporan dan penanganan laporan selesai dan terverifikasi end-to-end dengan Chromium (lapor dengan bukti, duplikat aktif ditolak, antrean & detail admin, bukti hanya dapat dibuka pelapor/admin, keputusan Selesai + catatan sampai ke pelapor sebagai status dan notifikasi); §17 kedua item laporan naik ke `[x]`.
- Implementasi §8 Admin Dashboard (14 Desember 2026, lihat Catatan 8.1–8.4): statistik overview lengkap, manajemen pengguna (cari/filter/detail/aktivitas + suspend/aktifkan dengan alasan), moderasi properti di Monitoring (arsipkan/kembalikan dengan alasan, jejak audit), dan audit log untuk semua tindakan admin termasuk keputusan laporan §9.2. Mekanisme banding pemilik tetap `[ ]` sesuai keputusan penundaan. Terverifikasi end-to-end dengan Chromium (arsipkan → publik 404 + pemilik ternotifikasi → kembalikan → publik 200; suspend → sesi pemilik langsung tertolak → aktifkan kembali → akses pulih).
- Implementasi §5.5 dan §5.7 (13 Desember 2026, lihat Catatan 5.5 dan 5.7): seluruh item §5.5 (unggah+pratinjau, ganti, hapus, foto utama, urutan, batas 5MB, validasi format, optimasi WebP via sharp, proteksi upload) dan §5.7 (daftar/detail/tambah/ubah/hapus penghuni, hubungkan unit, tanggal mulai/akhir, status sewa) selesai dan terverifikasi end-to-end dengan Chromium tanpa error konsol; §17 "Pemilik dapat mengelola foto kost" naik ke `[x]`.
- Pengerjaan §13.4 (13 Desember 2026, lihat Catatan 13.4): item TypeScript error, broken import, build production, duplikasi logic, dan console error ditandai selesai; item unused component dan dead code tetap `[~]` karena komponen/query untuk Tahap 3 sengaja dipertahankan. Item terkait di §15.2 dan §17 (Technical Requirements) ikut ditandai selesai.
- Implementasi §5.6 dan sisa §5.4 (13 Desember 2026, lihat Catatan 5.6 dan 5.4): seluruh item §5.6 selesai; pada §5.4 item harga (via kamar), pilih fasilitas, peraturan kost, dan validasi seluruh field selesai, sedangkan "informasi tambahan" tetap `[ ]` atas keputusan pemilik. §17 "Pemilik dapat mengelola informasi kamar" naik ke `[x]`. Terverifikasi end-to-end dengan Chromium sebagai owner (buat properti + fasilitas + peraturan, publikasikan, tambah kamar 3 unit dengan 2 opsi harga dan fasilitas kamar, ubah jumlah unit, set status unit, validasi DP, tampil di detail publik, hapus kamar) tanpa error konsol; data uji dihapus setelahnya.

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
- Detail kost memeriksa slug sebelum merender shell. Pada verifikasi awal Desember slug tidak dikenal menampilkan UI not-found dengan `noindex` dan status HTTP tetap 200 (soft 404) karena Cache Components. Pada 13 Desember 2026 perilaku ini sudah berubah: `generateMetadata` memanggil `notFound()` sehingga slug tidak dikenal merespons **404 hard** — lihat Verifikasi 13 Desember 2026.
- `npm run db:seed:demo` membuat 4 properti demo; data ini hanya untuk development dan tidak dijalankan oleh `prisma db seed` biasa.

**Catatan Section 3:**

- Email kontak `halo@kostku.id` pada `src/lib/site.ts` masih berupa placeholder dan harus diganti sebelum production.
- Featured Kost mengambil 3 properti terbaru; katalog kosong menampilkan empty state, bukan data palsu.
- Halaman informasi sengaja tidak mengklaim booking, pembayaran, chat langsung, atau pengelolaan properti yang belum tersedia.
- Data demo memakai ilustrasi SVG di `public/demo`; gambar SVG ditandai `unoptimized` pada `next/image`.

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
- Slug yang dihapus atau tidak dikenal kini merespons **404 hard**: `generateMetadata` pada `src/app/(public)/kost/[slug]/page.tsx` memanggil `notFound()` sebelum shell terkirim (terverifikasi ulang 13 Desember 2026). Catatan soft-404 pada verifikasi awal Desember sudah tidak berlaku.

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

- Dua item upload kini ditandai `[~]`: proteksi upload dan validasi MIME/ukuran sudah diterapkan pada upload avatar pemilik (allowlist + magic bytes + batas 2 MB + storage privat). Fitur unggah foto kost, bukti transfer, dan lampiran laporan belum dibangun; persyaratannya dicatat pada Catatan Section 12.
- Rate limit masih in-memory per proses; deployment multi-instance memerlukan Redis/DB bersama.
- CSP memakai `'unsafe-inline'` untuk script karena Cache Components/PPR tidak kompatibel dengan CSP berbasis nonce. Perlindungan XSS utama tetap escaping React dan escape JSON-LD.
- `npm audit` penuh menyisakan 7 moderate di `@typescript-eslint`/`minimatch` (tooling lint, bukan runtime). Perbaikannya menunggu rilis `eslint-config-next`/`@typescript-eslint` yang lebih baru.

### Catatan dan temuan

- 18 halaman dashboard masih memakai `PlaceholderPage` (13 Desember 2026).
- `tests/e2e` belum ada, sehingga `npm run test:e2e` belum memiliki test.
- Build production dan typecheck sempat gagal pada audit 13 Desember 2026 pagi (missing export `parsePublicRegisterRole` + pemanggilan `propertyCardSelect()`), lalu **diperbaiki pada hari yang sama** lewat §13.4: typecheck 0 error dan build berhasil (lihat Catatan 13.4). Alur registrasi dua-langkah sempat dihapus pada 13 Desember 2026 lalu dihidupkan kembali dan dihubungkan dengan benar pada 14 Desember 2026 atas permintaan pemilik (lihat Catatan 2.1): `/register` memilih role dulu, `/register/data?role=...` mengisi data dengan role terkunci.
- Slug kost yang tidak dikenal kini merespons 404 hard karena `generateMetadata` memanggil `notFound()` sebelum shell Cache Components terkirim. Deskripsi soft-404 pada catatan verifikasi awal Desember sudah tidak berlaku.
- Vulnerability dependency sudah diperbaiki lewat `overrides`: `cross-spawn` 7.1.2 dan `effect` 3.22.6. `npm audit --omit=dev` kini 0 (diverifikasi ulang 13 Desember 2026); sisa 7 moderate hanya pada tooling lint.
- Rate limiting mencakup endpoint autentikasi, Server Action autentikasi (login, registrasi, reset password, permintaan email), dan API tenant (`/api/tenant/contacts`, `/api/tenant/search-history`) serta view counter. Item rate limiting pada Section 12 tetap ditandai sebagian karena penyimpanan masih in-memory per proses.
- Route API kustom yang ada: `POST /api/tenant/contacts` dan `POST /api/tenant/search-history` (keduanya khusus TENANT lewat `requireApiRole`, rate-limited, divalidasi Zod), `POST /api/properties/[slug]/view` (publik by design, rate limited), dan `GET /uploads/avatars/[file]`. Section 2.2 “Proteksi API berdasarkan role” ditandai sebagian karena belum ada matriks proteksi untuk seluruh API.
- Proteksi upload file kini berlaku untuk avatar pemilik (Section 12 ditandai `[~]`); upload foto kost dan bukti transfer belum dibangun, sehingga Section 5.5 tetap `[ ]`.

---

**END OF DEVELOPMENT CHECKLIST**
