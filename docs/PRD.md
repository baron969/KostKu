# PRODUCT REQUIREMENTS DOCUMENT (PRD)
# KostKU — Marketplace Kost Kota Padang

**Versi:** 1.0  
**Status:** Product Baseline  
**Target MVP:** 1 Bulan (4 Minggu)  
**Platform:** Web Application  
**Wilayah Operasional:** Kota Padang, Sumatera Barat, Indonesia

---

# 1. Ringkasan Produk

## 1.1 Deskripsi Produk

KostKU adalah platform marketplace kost berbasis web yang mempertemukan pemilik kost dengan calon penghuni kost di wilayah Kota Padang.

KostKU mengadopsi konsep marketplace seperti Traveloka, tetapi berfokus pada pencarian, pemesanan, dan penyewaan kamar kost.

Platform ini memiliki tiga jenis pengguna utama:

1. **Admin:** Tim internal KostKU yang bertugas mengelola akun dan memonitor operasional platform.
2. **Pemilik Kost:** Pengguna yang mendaftarkan dan mengelola properti kost serta menerima pemesanan kamar.
3. **Penghuni Kost:** Pengguna yang mencari, membandingkan, memesan, dan menyewa kamar kost.

KostKU menggunakan sistem booking dengan persetujuan pemilik kost dan pembayaran manual melalui transfer langsung kepada pemilik.

Tidak ada payment gateway pada versi pertama.

## 1.2 Visi Produk

Menjadi platform marketplace kost terpercaya di Kota Padang yang memudahkan masyarakat menemukan tempat tinggal yang sesuai dengan kebutuhan, sekaligus membantu pemilik kost memasarkan properti mereka secara digital.

## 1.3 Permasalahan yang Ingin Diselesaikan

**Dari sisi penghuni:**
- Kesulitan menemukan kost berdasarkan lokasi yang spesifik.
- Kesulitan membandingkan harga dan fasilitas.
- Informasi kost sering tersebar di berbagai media sosial.
- Tidak mengetahui ketersediaan kamar secara akurat.
- Kesulitan mengetahui aturan kost sebelum menyewa.

**Dari sisi pemilik:**
- Kesulitan memasarkan properti kost.
- Informasi kamar dan ketersediaan sulit dikelola.
- Proses pemesanan belum terorganisasi.
- Kesulitan mengingatkan penghuni mengenai pembayaran.
- Tidak memiliki media pemasaran digital terpusat.

## 1.4 Tujuan Produk

1. Memudahkan pencarian kost berdasarkan kecamatan di Kota Padang.
2. Memfasilitasi pemesanan kamar secara online.
3. Memberikan kendali kepada pemilik dalam menyetujui booking.
4. Mencegah terjadinya double booking.
5. Menyediakan sistem pembayaran manual yang memiliki bukti dan riwayat.
6. Memudahkan pemilik mengelola beberapa properti.
7. Menyediakan sistem pengaduan dan komunikasi.
8. Meningkatkan transparansi informasi kost.

---

# 2. Target Pengguna

## 2.1 Profil Pengguna 1 — Pemilik Kost

**Nama persona:** Owner / Mitra Kost

**Karakteristik:**
- Memiliki satu atau lebih properti kost.
- Ingin memasarkan kost secara online.
- Membutuhkan pengelolaan kamar yang praktis.
- Ingin memiliki kontrol penuh atas harga, booking, dan pembayaran.
- Tidak ingin data operasional kost diintervensi oleh admin platform.

**Kebutuhan utama:**
- Mendaftarkan beberapa properti.
- Mengelola kamar secara terpisah.
- Mengatur harga dan periode sewa.
- Menentukan nominal DP.
- Menyetujui atau menolak booking.
- Memverifikasi pembayaran.
- Mengelola aturan kost.
- Membuat tagihan tambahan.
- Menerima laporan atau pengaduan dari penghuni.

## 2.2 Profil Pengguna 2 — Penghuni Kost

**Nama persona:** Tenant / Pencari Kost

**Karakteristik:**
- Mahasiswa, pekerja, atau masyarakat yang membutuhkan tempat tinggal.
- Mencari kost berdasarkan kecamatan.
- Memiliki batasan anggaran.
- Memerlukan informasi fasilitas dan aturan kost.
- Menginginkan proses pemesanan yang transparan.

**Kebutuhan utama:**
- Mencari dan membandingkan kost.
- Melihat lokasi melalui peta.
- Melihat foto dan fasilitas.
- Melihat aturan kost.
- Memesan kamar.
- Mengunggah bukti transfer.
- Memantau status booking.
- Mendapatkan pengingat pembayaran.
- Mengajukan laporan jika terjadi masalah.

Admin merupakan pengguna operasional internal dengan hak akses khusus, bukan persona pelanggan utama.

---

# 3. User Stories

## 3.1 Pemilik Kost

1. Sebagai pemilik kost, saya ingin mendaftarkan beberapa properti kost dalam satu akun, supaya saya dapat mengelola seluruh properti melalui satu dashboard.

2. Sebagai pemilik kost, saya ingin mengatur kamar, harga, fasilitas, dan ketersediaan secara terpisah, supaya informasi yang ditampilkan kepada calon penghuni selalu sesuai kondisi sebenarnya.

3. Sebagai pemilik kost, saya ingin menerima, menyetujui, atau menolak permintaan booking, supaya saya memiliki kendali terhadap calon penghuni.

4. Sebagai pemilik kost, saya ingin menentukan nominal DP dan periode penyewaan, supaya proses penyewaan dapat disesuaikan dengan kebijakan masing-masing properti.

## 3.2 Penghuni Kost

5. Sebagai penghuni kost, saya ingin mencari kost berdasarkan kecamatan, harga, fasilitas, tipe, dan ketersediaan, supaya saya dapat menemukan kost yang sesuai kebutuhan.

6. Sebagai penghuni kost, saya ingin melakukan booking dan mengunggah bukti pembayaran, supaya saya dapat memesan kamar secara online tanpa harus datang terlebih dahulu.

7. Sebagai penghuni kost, saya ingin mendapatkan notifikasi dan pengingat pembayaran, supaya saya tidak terlambat membayar sewa maupun tagihan tambahan.

8. Sebagai penghuni kost, saya ingin memberikan ulasan dan membuat laporan pengaduan, supaya pengalaman dan masalah selama tinggal dapat disampaikan kepada pihak terkait.

---

# 4. Ruang Lingkup dan Prioritas MVP

Meskipun targetnya adalah MVP lengkap, fitur tetap dikelompokkan berdasarkan prioritas pengembangan.

## 4.1 Wajib — Core MVP

Maksimal lima kelompok fitur utama.

### 1. Authentication dan Role Management
- Registrasi penghuni.
- Registrasi pemilik kost.
- Login dan logout.
- Manajemen profil.
- Role ADMIN, OWNER, dan TENANT.
- Proteksi halaman berdasarkan role.
- Session management.

**Alasan:** Seluruh aktivitas KostKU membutuhkan identitas pengguna dan batas akses yang jelas.

### 2. Marketplace dan Pencarian Kost
- Halaman utama.
- Daftar kost.
- Pencarian berdasarkan kecamatan.
- Filter harga.
- Filter fasilitas.
- Filter tipe kost.
- Filter ketersediaan.
- Detail kost.
- Galeri foto.
- Peta lokasi.
- Aturan kost.
- Fitur favorit.

**Alasan:** Marketplace merupakan fungsi utama KostKU.

### 3. Dashboard Pemilik dan Manajemen Properti
- Multi-properti dalam satu akun.
- CRUD properti.
- CRUD kamar.
- Pengaturan fasilitas.
- Pengaturan harga.
- Pengaturan DP.
- Pengaturan periode sewa.
- Pengaturan aturan kost.
- Pengaturan ketersediaan kamar.
- Pengelolaan informasi rekening pembayaran.

**Alasan:** Pemilik harus dapat mengelola inventaris kost secara mandiri.

### 4. Booking dan Pembayaran Manual
- Pengajuan booking.
- Persetujuan atau penolakan pemilik.
- Penguncian kamar.
- Pilihan DP atau pembayaran penuh.
- Upload bukti transfer.
- Verifikasi pembayaran oleh pemilik.
- Riwayat booking.
- Riwayat pembayaran.
- Pembatalan booking.
- Pencegahan double booking.

**Alasan:** Ini merupakan fungsi transaksi inti marketplace.

### 5. Dashboard Penghuni, Komunikasi, dan Pengawasan Platform
- Dashboard penghuni.
- Notifikasi.
- Pengingat pembayaran.
- Tagihan tambahan.
- Ulasan dan rating.
- Laporan pengaduan.
- Komunikasi dengan pemilik.
- Dashboard admin.
- Manajemen akun.
- Monitoring website.
- Audit aktivitas penting.

**Alasan:** Memberikan pengalaman lengkap sejak mencari kost hingga menjadi penghuni, sekaligus menjaga operasional platform.

## 4.2 Bagus Kalau Ada

Fitur berikut dapat dikembangkan apabila waktu memungkinkan.

- WhatsApp notification otomatis.
- Peta dengan pencarian berdasarkan radius.
- Verifikasi identitas pemilik.
- Verifikasi dokumen kepemilikan atau pengelolaan kost.
- Grafik analitik untuk pemilik.
- Dashboard statistik lebih lengkap.
- Notifikasi email.
- Export laporan booking.
- Sistem rekomendasi kost.
- Fitur percakapan internal.

## 4.3 Nanti Dulu

Tidak menjadi fokus versi pertama.

- Payment gateway.
- Aplikasi Android dan iOS.
- Sistem langganan premium.
- Komisi transaksi.
- Promosi berbayar.
- AI rekomendasi kost.
- Integrasi perbankan.
- Sistem check-in dan check-out digital yang kompleks.
- Multi-kota dan ekspansi nasional.
- Integrasi dengan sistem akuntansi.

---

# 5. Business Rules

Bagian ini merupakan aturan bisnis yang wajib menjadi acuan implementasi backend.

## 5.1 Registrasi

1. Penghuni dan pemilik wajib memiliki akun.
2. Pengunjung tanpa akun tetap boleh melihat daftar dan detail kost.
3. Pemilik dan penghuni memiliki dashboard berbeda.
4. Admin menggunakan akun internal.
5. Pengguna tidak dapat mengubah role sendiri menjadi admin.

## 5.2 Manajemen Properti

1. Satu pemilik dapat mempunyai banyak properti.
2. Satu properti dapat mempunyai banyak kamar.
3. Setiap kamar mempunyai status dan ketersediaan sendiri.
4. Pemilik dapat mengatur harga sewa.
5. Pemilik dapat mengatur periode sewa.
6. Pemilik dapat menentukan nominal DP.
7. Pemilik dapat mengatur aturan kost.
8. Perubahan informasi properti tidak boleh mengubah riwayat booking yang sudah terjadi.

## 5.3 Periode Penyewaan

Minimal mendukung:
- Bulanan.
- 6 bulanan.
- Tahunan.

Setiap properti dapat mempunyai beberapa pilihan periode sewa dengan harga masing-masing.

Pemilik dapat mengaktifkan atau menonaktifkan pilihan periode tertentu.

## 5.4 Aturan Booking

Status booking:

- PENDING: Menunggu keputusan pemilik.
- APPROVED: Disetujui, menunggu pembayaran.
- PAYMENT_REVIEW: Bukti pembayaran menunggu pemeriksaan.
- CONFIRMED: Pembayaran telah diverifikasi.
- REJECTED: Ditolak pemilik.
- CANCELLED: Dibatalkan.
- EXPIRED: Kedaluwarsa.
- COMPLETED: Masa sewa selesai.

Aturan:

1. Penghuni memilih kamar yang tersedia.
2. Penghuni mengajukan booking.
3. Pemilik menyetujui atau menolak.
4. Setelah disetujui, kamar dikunci sementara untuk penghuni tersebut.
5. Penghuni membayar DP atau penuh.
6. Penghuni mengunggah bukti transfer.
7. Pemilik memverifikasi pembayaran.
8. Jika pembayaran diterima, booking menjadi CONFIRMED.
9. Selama booking aktif, kamar tidak boleh diberikan kepada penghuni lain.
10. Setelah masa sewa berakhir, kamar dapat tersedia kembali sesuai konfirmasi pemilik.

**Pencegahan double booking:**

- Pemeriksaan ketersediaan dilakukan di backend.
- Gunakan database transaction.
- Gunakan row locking atau mekanisme concurrency control.
- Terapkan unique constraint atau strategi inventory reservation.
- Jangan mengandalkan status kamar dari frontend.
- Semua perubahan status harus dilakukan melalui server-side validation.

## 5.5 Kebijakan Pembayaran

1. Pembayaran dilakukan langsung ke rekening pemilik.
2. KostKU tidak memproses uang.
3. Penghuni mengunggah bukti transfer.
4. Pemilik memverifikasi bukti transfer.
5. Admin hanya memonitor operasional platform dan tidak boleh mengubah status pembayaran.
6. Semua pembayaran memiliki riwayat.
7. Pembayaran DP dan pembayaran penuh dibedakan.
8. Pelunasan dapat dilakukan setelah pembayaran DP sesuai kebijakan pemilik.

## 5.6 Pengingat dan Tagihan

Pemilik dapat membuat tagihan tambahan, seperti:

- Perpanjangan sewa.
- Air.
- Listrik.
- Wi-Fi.
- Kebersihan.
- Biaya lainnya.

Setiap tagihan memiliki:
- Nama tagihan.
- Deskripsi.
- Nominal.
- Tanggal dibuat.
- Tanggal jatuh tempo.
- Periode tagihan.
- Status pembayaran.

Penghuni menerima notifikasi mengenai tagihan dan jatuh tempo.

## 5.7 Aturan Admin

Prinsip utama: Least Privilege dan Privacy by Design.

Admin diperbolehkan:
- Mengelola akun pengguna.
- Menonaktifkan akun sesuai kebijakan.
- Memantau statistik platform.
- Memantau aktivitas sistem.
- Mengelola konfigurasi umum.
- Menindaklanjuti penyalahgunaan platform melalui prosedur yang tercatat.

Admin tidak diperbolehkan:
- Mengubah harga properti.
- Mengubah informasi kost.
- Mengubah aturan kost.
- Mengubah ketersediaan kamar.
- Mengubah booking.
- Mengubah status pembayaran.
- Membatalkan transaksi pemilik.
- Mengubah rekening pemilik.
- Mengakses data pribadi atau dokumen pembayaran tanpa dasar dan kewenangan yang sah.

Semua tindakan admin harus tercatat dalam audit log.

---

# 6. User Flow

## 6.1 Alur Pengunjung Mencari Kost

1. Pengguna membuka website KostKU.
2. Sistem menampilkan halaman utama.
3. Pengguna memilih kecamatan.
4. Pengguna memasukkan rentang harga.
5. Pengguna memilih fasilitas.
6. Pengguna memilih tipe kost.
7. Pengguna memilih ketersediaan.
8. Sistem menampilkan hasil pencarian.
9. Pengguna membuka detail kost.
10. Pengguna melihat foto, harga, fasilitas, aturan, dan peta.
11. Pengguna menyimpan kost ke favorit atau melakukan booking.
12. Jika belum login, pengguna diarahkan ke halaman login atau registrasi.

## 6.2 Alur Registrasi Penghuni

1. Pengguna memilih registrasi.
2. Memasukkan nama.
3. Memasukkan email.
4. Memasukkan nomor telepon.
5. Memasukkan password.
6. Sistem melakukan validasi.
7. Sistem memverifikasi email jika fitur email verification diaktifkan.
8. Akun dibuat dengan role TENANT.
9. Pengguna diarahkan ke dashboard penghuni.

## 6.3 Alur Registrasi Pemilik

1. Pengguna memilih registrasi pemilik.
2. Mengisi informasi pribadi.
3. Mengisi email dan nomor telepon.
4. Membuat password.
5. Sistem membuat akun OWNER.
6. Pemilik masuk ke dashboard.
7. Pemilik menambahkan properti.
8. Pemilik mengisi informasi kost.
9. Pemilik menambahkan foto.
10. Pemilik menambahkan kamar.
11. Pemilik mengatur harga dan periode sewa.
12. Pemilik mengatur DP.
13. Pemilik memasukkan informasi rekening.
14. Pemilik menentukan aturan kost.
15. Pemilik menyimpan dan mempublikasikan properti sesuai ketentuan platform.

## 6.4 Alur Booking Penghuni

1. Penghuni login.
2. Penghuni mencari kost.
3. Penghuni membuka detail kost.
4. Penghuni memilih kamar.
5. Penghuni memilih periode penyewaan.
6. Sistem menampilkan harga dan ketentuan DP.
7. Penghuni memasukkan tanggal mulai sewa.
8. Penghuni mengirim permintaan booking.
9. Sistem memvalidasi ketersediaan.
10. Pemilik menerima permintaan.
11. Pemilik menyetujui atau menolak.
12. Jika disetujui, sistem membuat reservasi sementara dan mengunci kamar.
13. Penghuni melakukan transfer.
14. Penghuni mengunggah bukti transfer.
15. Pemilik memverifikasi pembayaran.
16. Jika valid, status booking menjadi CONFIRMED.
17. Penghuni mendapatkan notifikasi.
18. Masa sewa berjalan sesuai periode yang disepakati.

## 6.5 Alur Pemilik Mengelola Booking

1. Pemilik login.
2. Membuka dashboard.
3. Membuka menu booking.
4. Melihat permintaan booking.
5. Membuka detail penghuni dan permintaan.
6. Memeriksa periode dan ketersediaan.
7. Menyetujui atau menolak.
8. Jika disetujui, sistem mengunci inventaris kamar.
9. Pemilik menunggu bukti pembayaran.
10. Pemilik memeriksa bukti transfer.
11. Pemilik menerima atau menolak bukti pembayaran.
12. Sistem memperbarui status booking.
13. Sistem mengirim notifikasi kepada penghuni.

## 6.6 Alur Pembayaran Tagihan Tambahan

1. Pemilik login.
2. Memilih properti.
3. Membuka menu penghuni atau tagihan.
4. Memilih penghuni.
5. Membuat tagihan.
6. Memasukkan jenis tagihan.
7. Memasukkan nominal.
8. Menentukan tanggal jatuh tempo.
9. Sistem mengirim notifikasi kepada penghuni.
10. Penghuni membuka tagihan.
11. Penghuni melakukan pembayaran langsung ke pemilik.
12. Penghuni mengunggah bukti transfer.
13. Pemilik memverifikasi.
14. Sistem memperbarui status tagihan.

## 6.7 Alur Pengaduan

1. Penghuni login.
2. Membuka menu laporan.
3. Membuat laporan baru.
4. Memilih properti terkait.
5. Memilih kategori masalah.
6. Menulis deskripsi.
7. Mengunggah foto atau bukti jika diperlukan.
8. Laporan diteruskan kepada pemilik.
9. Pemilik memberikan tanggapan.
10. Penghuni dapat memperbarui atau menanggapi laporan.
11. Jika tidak selesai, penghuni dapat meminta eskalasi kepada admin.
12. Admin menangani kasus sesuai kebijakan platform tanpa mengambil alih pengelolaan properti.

---

# 7. Daftar Halaman dan Isi

## 7.1 Halaman Publik

### Homepage
- Navbar.
- Logo KostKU.
- Kolom pencarian.
- Pilihan kecamatan.
- Kost rekomendasi.
- Kost terbaru.
- Kategori tipe kost.
- Footer.

### Halaman Hasil Pencarian
- Search bar.
- Filter kecamatan.
- Filter harga.
- Filter fasilitas.
- Filter tipe.
- Filter ketersediaan.
- Daftar kost.
- Tampilan peta.

### Halaman Detail Kost
- Galeri foto.
- Nama properti.
- Alamat.
- Kecamatan.
- Peta.
- Deskripsi.
- Fasilitas.
- Daftar kamar.
- Harga.
- Periode sewa.
- Aturan kost.
- Rating dan ulasan.
- Informasi pemilik yang relevan.
- Tombol booking.

### Halaman Login
- Email.
- Password.
- Remember session.
- Lupa password.
- Link registrasi.

### Halaman Registrasi
- Pilihan jenis akun.
- Form registrasi pemilik.
- Form registrasi penghuni.

## 7.2 Dashboard Penghuni

### Dashboard
- Ringkasan booking aktif.
- Tagihan mendatang.
- Notifikasi.
- Rekomendasi kost.

### Profil
- Informasi pribadi.
- Foto profil.
- Nomor telepon.
- Email.
- Pengaturan akun.

### Favorit
- Daftar kost tersimpan.

### Riwayat Booking
- Daftar booking.
- Status booking.
- Detail booking.
- Pembatalan sesuai ketentuan.

### Pembayaran
- Riwayat pembayaran.
- Upload bukti transfer.
- Status verifikasi.
- Detail transaksi.

### Tagihan
- Tagihan sewa.
- Tagihan tambahan.
- Jatuh tempo.
- Status pembayaran.

### Ulasan
- Daftar ulasan.
- Form penilaian.

### Laporan
- Form pengaduan.
- Riwayat laporan.
- Status penanganan.
- Tanggapan pemilik.

### Notifikasi
- Notifikasi booking.
- Notifikasi pembayaran.
- Pengingat tagihan.
- Notifikasi laporan.

## 7.3 Dashboard Pemilik

### Dashboard
- Total properti.
- Total kamar.
- Kamar tersedia.
- Kamar terisi.
- Booking baru.
- Pembayaran menunggu verifikasi.
- Tagihan mendatang.

### Manajemen Properti
- Daftar properti.
- Tambah properti.
- Edit properti.
- Hapus atau arsipkan properti.
- Upload foto.
- Atur lokasi.
- Atur fasilitas.
- Atur aturan kost.

### Manajemen Kamar
- Daftar kamar.
- Tambah kamar.
- Edit kamar.
- Harga.
- Periode sewa.
- Ketersediaan.

### Booking
- Booking masuk.
- Detail booking.
- Persetujuan.
- Penolakan.
- Riwayat booking.

### Pembayaran
- Bukti transfer.
- Verifikasi.
- Riwayat pembayaran.
- Status transaksi.

### Penghuni
- Daftar penghuni aktif.
- Informasi periode sewa.
- Riwayat sewa.

### Tagihan
- Buat tagihan.
- Atur nominal.
- Atur jatuh tempo.
- Riwayat tagihan.

### Pengaduan
- Daftar laporan.
- Detail laporan.
- Tanggapan.
- Status penanganan.

### Ulasan
- Daftar ulasan.
- Balasan pemilik.

### Pengaturan
- Profil pemilik.
- Rekening pembayaran.
- Pengaturan notifikasi.

## 7.4 Dashboard Admin

### Dashboard Monitoring
- Total pengguna.
- Total pemilik.
- Total penghuni.
- Total properti.
- Total kamar.
- Total booking.
- Statistik aktivitas website.

### Manajemen Pengguna
- Daftar akun.
- Detail akun yang diperlukan.
- Status akun.
- Suspend atau aktifkan akun sesuai kebijakan.
- Riwayat tindakan admin.

### Monitoring Platform
- Aktivitas sistem.
- Statistik booking.
- Statistik properti.
- Laporan penyalahgunaan.
- Status layanan.

### Pengaturan Website
- Data kecamatan.
- Kategori fasilitas.
- Kategori tipe kost.
- Konfigurasi umum.

Admin tidak memiliki menu untuk mengelola harga, kamar, rekening, booking, maupun pembayaran milik pemilik.

---

# 8. Rancangan Database

Database menggunakan MySQL dengan Prisma ORM.

Seluruh primary key disarankan menggunakan UUID atau identifier unik yang tidak mudah ditebak.

Nama tabel menggunakan bentuk plural atau konsisten dengan konvensi Prisma.

## 8.1 Tabel Authentication dan User

### users
- id (PK)
- name
- email (UNIQUE)
- phone
- password_hash
- role (ADMIN, OWNER, TENANT)
- status (ACTIVE, SUSPENDED, INACTIVE)
- email_verified_at
- created_at
- updated_at

### user_profiles
- id (PK)
- user_id (FK → users.id)
- profile_photo
- address
- birth_date
- created_at
- updated_at

### sessions
- id (PK)
- user_id (FK → users.id)
- session_token_hash
- expires_at
- created_at

### password_reset_tokens
- id (PK)
- user_id (FK → users.id)
- token_hash
- expires_at
- used_at
- created_at

## 8.2 Tabel Wilayah

### districts
- id (PK)
- name
- slug
- is_active
- created_at

Data kecamatan Kota Padang disimpan sebagai master data.

## 8.3 Tabel Properti Kost

### properties
- id (PK)
- owner_id (FK → users.id)
- district_id (FK → districts.id)
- name
- slug
- description
- address
- latitude
- longitude
- boarding_type (MALE, FEMALE, MIXED)
- status (DRAFT, PUBLISHED, ARCHIVED)
- created_at
- updated_at

### property_images
- id (PK)
- property_id (FK → properties.id)
- image_url
- display_order
- created_at

### facilities
- id (PK)
- name
- icon
- category
- is_active

### property_facilities
- id (PK)
- property_id (FK → properties.id)
- facility_id (FK → facilities.id)

### property_rules
- id (PK)
- property_id (FK → properties.id)
- title
- description
- is_active
- created_at
- updated_at

## 8.4 Tabel Kamar dan Harga

### rooms
- id (PK)
- property_id (FK → properties.id)
- room_name
- room_number
- description
- total_units
- status
- created_at
- updated_at

### room_images
- id (PK)
- room_id (FK → rooms.id)
- image_url
- display_order

### rental_options
- id (PK)
- room_id (FK → rooms.id)
- duration_months
- price
- dp_amount
- is_active
- created_at
- updated_at

Contoh duration_months:
- 1 = Bulanan.
- 6 = Enam bulanan.
- 12 = Tahunan.

### room_units
- id (PK)
- room_id (FK → rooms.id)
- unit_code
- status
- created_at
- updated_at

Setiap unit mewakili satu kamar fisik yang dapat dipesan secara independen.

## 8.5 Tabel Rekening Pemilik

### owner_bank_accounts
- id (PK)
- owner_id (FK → users.id)
- bank_name
- account_number_encrypted
- account_holder_name
- is_active
- created_at
- updated_at

Nomor rekening harus dilindungi dan tidak boleh dapat diakses oleh pengguna yang tidak berkepentingan.

## 8.6 Tabel Booking

### bookings
- id (PK)
- booking_code (UNIQUE)
- tenant_id (FK → users.id)
- property_id (FK → properties.id)
- room_unit_id (FK → room_units.id)
- rental_option_id (FK → rental_options.id)
- start_date
- end_date
- rental_price_snapshot
- dp_amount_snapshot
- total_amount
- payment_choice (DP, FULL)
- status
- payment_deadline
- approved_at
- confirmed_at
- cancelled_at
- created_at
- updated_at

Snapshot harga diperlukan agar perubahan harga properti tidak mengubah transaksi lama.

### booking_status_histories
- id (PK)
- booking_id (FK → bookings.id)
- previous_status
- new_status
- changed_by (FK → users.id)
- notes
- created_at

## 8.7 Tabel Pembayaran

### payments
- id (PK)
- booking_id (FK → bookings.id, nullable)
- invoice_id (FK → invoices.id, nullable)
- payer_id (FK → users.id)
- amount
- payment_type (DP, RENT, FULL, ADDITIONAL)
- transfer_reference
- payment_date
- status (PENDING_REVIEW, VERIFIED, REJECTED)
- verified_by (FK → users.id, nullable)
- verified_at
- created_at
- updated_at

### payment_proofs
- id (PK)
- payment_id (FK → payments.id)
- file_url
- uploaded_at

### payment_status_histories
- id (PK)
- payment_id (FK → payments.id)
- previous_status
- new_status
- changed_by (FK → users.id)
- notes
- created_at

## 8.8 Tabel Masa Sewa dan Tagihan

### leases
- id (PK)
- booking_id (FK → bookings.id, UNIQUE)
- tenant_id (FK → users.id)
- room_unit_id (FK → room_units.id)
- start_date
- end_date
- status (ACTIVE, COMPLETED, TERMINATED)
- created_at
- updated_at

### invoices
- id (PK)
- lease_id (FK → leases.id)
- invoice_number (UNIQUE)
- title
- description
- amount
- due_date
- billing_period
- status (UNPAID, PENDING_REVIEW, PAID, OVERDUE, CANCELLED)
- created_at
- updated_at

Tagihan dapat digunakan untuk sewa lanjutan, air, Wi-Fi, listrik, dan biaya tambahan lainnya.

## 8.9 Tabel Favorit dan Ulasan

### favorites
- id (PK)
- tenant_id (FK → users.id)
- property_id (FK → properties.id)
- created_at

Unique constraint: tenant_id + property_id.

### reviews
- id (PK)
- tenant_id (FK → users.id)
- property_id (FK → properties.id)
- booking_id (FK → bookings.id)
- rating
- comment
- status
- created_at
- updated_at

Satu booking hanya boleh menghasilkan satu ulasan.

## 8.10 Tabel Pengaduan

### reports
- id (PK)
- reporter_id (FK → users.id)
- property_id (FK → properties.id)
- booking_id (FK → bookings.id, nullable)
- category
- title
- description
- status (OPEN, IN_PROGRESS, RESOLVED, CLOSED)
- assigned_to (FK → users.id, nullable)
- created_at
- updated_at

### report_attachments
- id (PK)
- report_id (FK → reports.id)
- file_url
- created_at

### report_messages
- id (PK)
- report_id (FK → reports.id)
- sender_id (FK → users.id)
- message
- created_at

## 8.11 Tabel Notifikasi dan Audit

### notifications
- id (PK)
- user_id (FK → users.id)
- title
- message
- type
- reference_type
- reference_id
- is_read
- created_at

### notification_preferences
- id (PK)
- user_id (FK → users.id)
- notification_type
- is_enabled

### audit_logs
- id (PK)
- actor_id (FK → users.id, nullable)
- action
- entity_type
- entity_id
- metadata
- ip_address
- created_at

Audit log bersifat append-only dan tidak dapat diedit oleh pengguna biasa.

## 8.12 Relasi Database Utama

- users 1:N properties.
- users 1:N bookings sebagai tenant.
- users 1:N owner_bank_accounts.
- users 1:N notifications.
- users 1:N reports.
- districts 1:N properties.
- properties 1:N rooms.
- properties N:M facilities.
- properties 1:N property_rules.
- properties 1:N property_images.
- rooms 1:N room_units.
- rooms 1:N rental_options.
- room_units 1:N bookings sepanjang periode berbeda, tetapi tidak boleh memiliki booking aktif yang saling bertabrakan.
- bookings 1:N payments.
- bookings 1:1 leases setelah pembayaran awal berhasil diverifikasi.
- leases 1:N invoices.
- invoices 1:N payments.
- bookings 1:N booking_status_histories.
- payments 1:N payment_proofs.
- properties 1:N reviews.
- reports 1:N report_messages.
- reports 1:N report_attachments.

---

# 9. Keamanan dan Privasi

Bagian ini merupakan persyaratan nonfungsional yang wajib diterapkan.

## 9.1 Authentication
- Password menggunakan Argon2id atau bcrypt dengan konfigurasi aman.
- Session memiliki masa berlaku.
- Session dapat dicabut.
- Cookie menggunakan HttpOnly, Secure pada production, dan SameSite yang sesuai.
- Proteksi brute force pada login.
- Validasi email.
- Password reset menggunakan token sekali pakai.

## 9.2 Authorization
- Implementasi RBAC.
- Setiap endpoint melakukan pemeriksaan role.
- Pemilik hanya dapat mengakses properti miliknya.
- Penghuni hanya dapat mengakses booking dan pembayaran miliknya.
- Admin hanya dapat menjalankan fungsi sesuai kewenangannya.
- Jangan hanya mengandalkan proteksi frontend.

## 9.3 Keamanan Pembayaran
- Bukti transfer tidak boleh menggunakan URL publik yang dapat ditebak.
- Batasi tipe dan ukuran file.
- Validasi file di server.
- Verifikasi pembayaran hanya dapat dilakukan oleh pemilik yang berwenang.
- Catat semua perubahan status.
- Jangan menganggap upload bukti sebagai pembayaran berhasil.
- Jangan pernah menyimpan data kartu atau kredensial perbankan.

## 9.4 Keamanan Database
- Gunakan prepared queries melalui Prisma.
- Validasi input dengan schema validation.
- Terapkan foreign key.
- Terapkan unique constraint.
- Terapkan transaction untuk operasi booking dan pembayaran.
- Backup database secara berkala.
- Jangan expose database langsung ke browser.

## 9.5 Privasi
- Informasi pribadi hanya dapat dilihat pihak yang berkepentingan.
- Nomor telepon dan rekening tidak ditampilkan secara bebas.
- Dokumen bukti transfer memiliki akses terbatas.
- Admin tidak boleh melihat seluruh informasi transaksi tanpa dasar yang sah.
- Audit akses sensitif.
- Sediakan mekanisme penanganan permintaan penghapusan akun dengan tetap mempertahankan catatan transaksi yang wajib disimpan.

---

# 10. Edge Cases dan Risiko

Sebagai reviewer kritis, berikut kasus yang harus diperhitungkan sebelum implementasi.

## 10.1 Double Booking
**Risiko:** Dua penghuni memesan unit yang sama secara bersamaan.

**Solusi:**
- Transaction isolation.
- Row locking atau concurrency control.
- Validasi ketersediaan di server.
- Reservation expiry.
- Pengujian concurrent booking.

## 10.2 Pemilik Tidak Merespons Booking
**Risiko:** Penghuni menunggu terlalu lama.

**Solusi:**
- Tetapkan batas waktu respons.
- Booking PENDING dapat kedaluwarsa.
- Penghuni mendapatkan notifikasi status.

## 10.3 Pembayaran Tidak Dilakukan
**Risiko:** Kamar terkunci tanpa pembayaran.

**Solusi:**
- Tetapkan batas waktu pembayaran.
- Status EXPIRED jika batas waktu berakhir.
- Kamar dilepaskan kembali secara atomik.

## 10.4 Bukti Transfer Palsu
**Risiko:** Penghuni mengunggah bukti transfer yang tidak valid.

**Solusi:**
- Verifikasi manual pemilik.
- Riwayat pemeriksaan.
- Status REJECTED jika tidak valid.
- Penghuni dapat mengunggah ulang sesuai batas waktu.

## 10.5 Pemilik Menolak Bukti Pembayaran
**Risiko:** Penghuni telah mentransfer tetapi bukti ditolak.

**Solusi:**
- Berikan alasan penolakan.
- Sediakan mekanisme komunikasi.
- Penghuni dapat mengajukan pengaduan.

## 10.6 Pemilik Mengubah Harga Saat Booking
**Risiko:** Harga transaksi berubah setelah penghuni mengajukan booking.

**Solusi:**
- Simpan snapshot harga.
- Harga booking tidak berubah secara otomatis.
- Perubahan harga hanya berlaku untuk booking berikutnya.

## 10.7 Pemilik Menonaktifkan Properti
**Risiko:** Booking aktif menjadi tidak dapat diakses.

**Solusi:**
- Properti tidak dapat diarsipkan jika masih memiliki booking aktif tanpa penyelesaian yang sesuai.
- Riwayat transaksi tetap disimpan.

## 10.8 Akun Pemilik Disuspend
**Risiko:** Penghuni yang sudah membayar kehilangan akses komunikasi.

**Solusi:**
- Pertahankan akses informasi booking yang diperlukan penghuni.
- Eskalasi kasus melalui mekanisme pengaduan.
- Jangan menghapus data transaksi.

## 10.9 Masa Sewa Bertabrakan
**Risiko:** Booking berbeda memiliki periode yang bertumpang tindih.

**Solusi:**
- Validasi rentang tanggal.
- Booking aktif harus diperhitungkan dalam pemeriksaan inventaris.
- Gunakan transaction dan locking yang konsisten.

## 10.10 Tagihan Ganda
**Risiko:** Penghuni mendapatkan tagihan air atau Wi-Fi yang sama dua kali.

**Solusi:**
- Gunakan identitas tagihan dan periode.
- Terapkan aturan duplikasi.
- Catat perubahan tagihan.

## 10.11 Penyalahgunaan Laporan
**Risiko:** Pengguna membuat laporan palsu atau spam.

**Solusi:**
- Rate limiting.
- Riwayat laporan.
- Bukti pendukung.
- Moderasi dengan prosedur yang transparan.

## 10.12 Ulasan Palsu
**Risiko:** Pengguna yang belum pernah menyewa memberikan rating.

**Solusi:**
- Hanya booking yang memenuhi syarat yang dapat memberikan ulasan.
- Satu booking satu ulasan.

---

# 11. Non-Functional Requirements

## 11.1 Performance
- Halaman utama dioptimalkan untuk loading cepat.
- Gambar menggunakan optimasi ukuran dan format.
- Pagination untuk daftar properti.
- Database indexing untuk pencarian.
- Server-side filtering dan pagination.

## 11.2 Reliability
- Booking harus konsisten.
- Tidak boleh terjadi pembayaran terduplikasi dalam satu transaksi.
- Status booking harus memiliki transisi yang tervalidasi.
- Kesalahan server tidak boleh menyebabkan kamar terkunci permanen.

## 11.3 Usability
- Responsive desktop, tablet, dan mobile.
- Navigasi sederhana.
- Dashboard berbeda berdasarkan role.
- Form memiliki validasi dan pesan error yang jelas.

## 11.4 Maintainability
- TypeScript.
- Modular architecture.
- Reusable components.
- Service layer.
- Validasi terpusat.
- Prisma migrations.
- Dokumentasi API.
- Automated tests.

---

# 12. Rekomendasi Teknologi

Berdasarkan konfigurasi proyek yang telah ditetapkan.

| Komponen | Teknologi |
|---|---|
| Frontend | Next.js App Router |
| Backend | Next.js Server Actions / Route Handlers |
| Language | TypeScript |
| Styling | Tailwind CSS |
| ORM | Prisma |
| Database | MySQL |
| Local Database | XAMPP |
| Authentication | Auth.js dengan Prisma Adapter |
| Validation | Zod |
| UI Components | shadcn/ui |
| Icons | Lucide |
| Maps | Leaflet + OpenStreetMap |
| Image Storage | Object Storage |
| Deployment | Platform yang mendukung Next.js |
| Version Control | Git + GitHub |

**Catatan:**
XAMPP digunakan untuk pengembangan lokal. Untuk production, gunakan layanan MySQL yang dikelola secara aman, bukan database lokal pada komputer developer.

Penyimpanan gambar juga sebaiknya tidak bergantung pada folder lokal ketika aplikasi sudah online.

---

# 13. Rencana Pengembangan 4 Minggu

## Minggu 1 — Foundation dan Authentication

Target:
- Inisialisasi Next.js.
- Setup TypeScript.
- Setup Tailwind CSS.
- Setup Prisma.
- Setup MySQL.
- Desain database awal.
- Authentication.
- Role management.
- Layout dashboard.
- Master data kecamatan.

Deliverable:
- Aplikasi dapat dijalankan.
- Registrasi dan login berfungsi.
- Role ADMIN, OWNER, TENANT berfungsi.
- Database awal tersedia.

## Minggu 2 — Marketplace dan Manajemen Properti

Target:
- Homepage.
- Pencarian kost.
- Filter.
- Detail kost.
- Peta lokasi.
- Favorit.
- Dashboard pemilik.
- CRUD properti.
- CRUD kamar.
- Fasilitas.
- Aturan kost.
- Harga dan periode sewa.

Deliverable:
- Pemilik dapat mengelola properti.
- Penghuni dapat mencari dan melihat kost.

## Minggu 3 — Booking dan Pembayaran

Target:
- Booking flow.
- Approval pemilik.
- Inventory locking.
- Pencegahan double booking.
- DP dan pembayaran penuh.
- Upload bukti transfer.
- Verifikasi pembayaran.
- Riwayat transaksi.
- Pengelolaan penghuni.
- Tagihan tambahan.

Deliverable:
- Proses booking sampai pembayaran berjalan end-to-end.

## Minggu 4 — Fitur Pendukung, Admin, dan Testing

Target:
- Notifikasi.
- Pengingat pembayaran.
- Pengaduan.
- Ulasan.
- Dashboard admin.
- Monitoring.
- Audit log.
- Security testing.
- Integration testing.
- Responsive testing.
- Bug fixing.
- Deployment.

Deliverable:
- MVP lengkap siap diuji dan diluncurkan secara terbatas.

**Catatan realistis:** Target satu bulan cukup agresif. Dengan bantuan AI coding agents dan fokus pengerjaan yang disiplin, target ini dapat dikejar. Namun, peluncuran publik tetap harus bergantung pada hasil pengujian, terutama booking bersamaan, otorisasi, dan pembayaran.

---

# 14. Acceptance Criteria

Produk dinyatakan memenuhi kebutuhan MVP apabila:

1. Penghuni dan pemilik dapat melakukan registrasi dan login.
2. Role pengguna membatasi akses dengan benar.
3. Pengunjung dapat mencari kost berdasarkan kecamatan.
4. Filter harga, fasilitas, tipe, dan ketersediaan bekerja.
5. Detail kost menampilkan informasi lengkap.
6. Peta menampilkan lokasi properti.
7. Pemilik dapat mendaftarkan beberapa properti.
8. Pemilik dapat mengelola kamar dan harga.
9. Pemilik dapat menentukan DP dan periode sewa.
10. Penghuni dapat melakukan booking.
11. Pemilik dapat menyetujui atau menolak booking.
12. Dua pengguna tidak dapat memperoleh reservasi aktif yang bertabrakan untuk satu unit.
13. Penghuni dapat mengunggah bukti transfer.
14. Pemilik dapat memverifikasi pembayaran.
15. Penghuni dapat melihat riwayat booking dan pembayaran.
16. Pemilik dapat membuat tagihan tambahan.
17. Penghuni menerima pengingat pembayaran.
18. Penghuni dapat memberikan ulasan sesuai syarat.
19. Penghuni dapat mengirim laporan pengaduan.
20. Admin dapat mengelola akun dan memonitor website.
21. Admin tidak dapat mengubah data operasional kost dan transaksi.
22. Seluruh tindakan penting tercatat dalam audit log.
23. Website berjalan secara responsive.
24. Tidak ditemukan celah otorisasi kritis pada pengujian.

---

# 15. Asumsi dan Keputusan yang Masih Perlu Dikonfirmasi

PRD ini sudah menjadi baseline produk, tetapi beberapa detail belum memiliki keputusan final.

| No. | Topik | Asumsi sementara |
|---|---|---|
| 1 | Masa berlaku persetujuan booking | Pemilik memiliki batas waktu respons |
| 2 | Masa penguncian kamar | Ditentukan melalui payment deadline |
| 3 | Pembatalan booking | Mengikuti kebijakan pemilik dan status transaksi |
| 4 | Pengembalian DP | Tidak otomatis; perlu kebijakan pembatalan |
| 5 | Bukti transfer | Diverifikasi pemilik |
| 6 | Pembayaran penuh | Dapat dilakukan saat booking |
| 7 | Perpanjangan sewa | Melalui proses renewal |
| 8 | Tagihan tambahan | Dibuat pemilik secara manual |
| 9 | Laporan penghuni | Pertama diteruskan kepada pemilik |
| 10 | Eskalasi laporan | Admin menangani kasus penyalahgunaan platform |
| 11 | Verifikasi pemilik | Mekanisme verifikasi identitas perlu ditentukan |
| 12 | Pendaftaran kost | Perlu kebijakan publikasi dan moderasi |
| 13 | Pembatalan dan refund | Perlu ketentuan tertulis yang jelas |
| 14 | Notifikasi | In-app notification sebagai baseline |
| 15 | Penyimpanan foto | Menggunakan object storage saat production |

Keputusan ini harus diselesaikan sebelum modul terkait diluncurkan.

---

# 16. Prinsip Pengembangan untuk AI Coding Agents

Semua AI coding agents yang membantu pengembangan KostKU wajib mengikuti prinsip berikut:

1. Jangan membuat fitur di luar PRD tanpa persetujuan.
2. Jangan mengubah struktur database secara sembarangan.
3. Gunakan Prisma migration untuk perubahan schema.
4. Jangan menempatkan business logic transaksi hanya di frontend.
5. Semua validasi penting dilakukan di server.
6. Semua akses data harus memeriksa kepemilikan resource.
7. Jangan memberikan hak akses admin kepada pemilik atau penghuni.
8. Jangan membuat admin dapat mengubah transaksi pemilik.
9. Gunakan transaction untuk proses booking.
10. Jangan menggunakan mock data sebagai implementasi final.
11. Buat automated test untuk business logic.
12. Dokumentasikan perubahan yang signifikan.
13. Jangan menimpa pekerjaan agent lain tanpa memeriksa perubahan yang sudah ada.
14. Jangan menyimpan secret atau kredensial di repository.
15. Jangan melakukan deployment production tanpa pengujian.

---

# 17. Definisi Keberhasilan Produk

KostKU dianggap berhasil melewati tahap MVP apabila:

- Pengunjung dapat menemukan kost yang sesuai kebutuhan.
- Pemilik dapat memasarkan properti secara mandiri.
- Penghuni dapat melakukan booking dengan jelas.
- Pemilik dapat mengonfirmasi pembayaran manual.
- Tidak terjadi double booking.
- Penghuni dan pemilik dapat berkomunikasi.
- Pengingat tagihan berjalan.
- Pengaduan dapat ditangani.
- Admin dapat memonitor platform tanpa melanggar privasi pemilik.

## Kesimpulan

KostKU merupakan marketplace kost yang berfokus pada Kota Padang dengan sistem booking berbasis persetujuan pemilik dan pembayaran manual.

Prioritas utama pengembangan adalah membangun marketplace yang mudah digunakan, manajemen properti yang mandiri, transaksi booking yang konsisten, dan sistem privasi yang kuat.

**Prinsip utama KostKU:**

"Memudahkan pencari kost menemukan tempat tinggal, membantu pemilik memasarkan properti, dan menjaga kepercayaan kedua belah pihak."

---

**Dokumen:** KostKU Product Requirements Document  
**Versi:** 1.0  
**Status:** Baseline untuk perencanaan dan pengembangan MVP  
**Target:** 4 Minggu