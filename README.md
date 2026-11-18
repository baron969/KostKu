# KostKU

Marketplace kost untuk Kota Padang, Sumatera Barat.

KostKU mempertemukan **pemilik kost** yang ingin memasarkan kamar dengan **calon penghuni** yang sedang mencari tempat tinggal, lalu menangani proses booking, pembayaran, dan pengelolaan sewa dalam satu platform.

---

## 1. Tujuan Aplikasi

| Masalah | Solusi KostKU |
| --- | --- |
| Info kost tersebar di grup chat dan media sosial | Katalog kost terpusat dengan filter kecamatan, harga, fasilitas, dan tipe kost |
| Ketersediaan kamar tidak jelas | Status unit per kamar dan pengecekan bentrok tanggal booking |
| Proses booking dan DP tidak tercatat | Alur booking terdokumentasi dengan riwayat status |
| Verifikasi pembayaran manual dan rawan salah | Unggah bukti transfer, verifikasi oleh pemilik, riwayat pembayaran |
| Tagihan bulanan tidak terkelola | Invoice per periode sewa dengan status pembayaran |

**Status implementasi:** Minggu 1 (fondasi) selesai. Minggu 2 baru mencakup marketplace *read-only* dan ringkasan dashboard; CRUD properti/kamar, mesin booking, pembayaran, sewa, dan invoice **belum** diimplementasikan.

### Status per modul

| Area | Status | Keterangan |
| --- | --- | --- |
| Skema database & migration | Selesai | 33 model, migration awal sudah diterapkan |
| Autentikasi email + password | Selesai | Login menghormati `redirectTo` yang tervalidasi |
| RBAC & page guard | Selesai | `requireUser`, `requireRole`, `requireAnyRole` |
| Kerangka UI & design token | Selesai | `src/components/ui` tersedia, belum seluruhnya dipakai |
| Marketplace publik (`/`, `/search`, `/kost/[slug]`) | Sebagian | Read-only; filter masih kecamatan, galeri/peta/review belum ada |
| Dashboard owner/tenant/admin | Sebagian | Ringkasan nyata di beranda; 19 sub-halaman masih placeholder |
| CRUD properti, kamar, unit | Belum | Modul `property`/`room` belum ada |
| Booking & ketersediaan | Belum | Logika interval dan status pemblokir sudah siap dipakai |
| Pembayaran, sewa, invoice | Belum | Modul terkait belum ada |
| Notifikasi, review, laporan, audit | Belum | — |
| E2E test | Belum | `tests/e2e` belum ada; `npx playwright test --list` melaporkan 0 test |

---

## 2. Teknologi

| Kategori | Teknologi | Versi |
| --- | --- | --- |
| Framework | Next.js (App Router, Turbopack) | 16.4.6 |
| Bahasa | TypeScript | 5.9 |
| UI Runtime | React | 19.3.0 |
| Styling | Tailwind CSS (via `@tailwindcss/postcss`) | 4.3 |
| ORM | Prisma Client + `@prisma/adapter-mariadb` | 7.10.1 |
| Database | MySQL / MariaDB (XAMPP) | MariaDB 10.4 |
| Autentikasi | Better Auth + `@better-auth/prisma-adapter` | 1.7.25 |
| Validasi | Zod | 4.6 |
| Form | React Hook Form + `@hookform/resolvers` | 7.92 |
| Unit / Integration Test | Vitest + Testing Library + jsdom | 4.1 |
| End-to-End Test | Playwright | 1.65 |
| Lint | ESLint + `eslint-config-next` | 9.39 |

### Catatan versi penting

- **Prisma dikunci di `^7.10.1`.** Registry `npm` saat ini menyajikan Prisma 8 sebagai `latest`, sedangkan Better Auth hanya mendukung Prisma `^5 || ^6 || ^7`. Penguncian dilakukan lewat `dependencies` **dan** blok `overrides` di `package.json` — jangan menghapus `overrides` tanpa memigrasikan Better Auth terlebih dahulu.
- **Prisma 7 mewajibkan driver adapter** untuk provider SQL. Karena itu `@prisma/adapter-mariadb` dan `mariadb` adalah dependency produksi, bukan opsional.
- **Konfigurasi Prisma berada di `prisma7.config.ts`**, bukan `prisma.config.ts` dan bukan `datasource.url` di `schema.prisma`.

---

## 3. Persyaratan Instalasi

| Kebutuhan | Versi | Keterangan |
| --- | --- | --- |
| Node.js | **24 LTS** (disarankan) | Node 25 berjalan, tetapi belum LTS — lihat catatan di bawah |
| npm | ≥ 10 | Terpasang bersama Node.js |
| XAMPP | MySQL/MariaDB 10.4+ | Untuk database lokal |
| Git | Terbaru | Opsional untuk kontribusi |

### Kompatibilitas Node.js

`.nvmrc` menetapkan Node **24**. Seluruh dependency yang menyatakan `engines.node` menerima Node 24:

| Paket | `engines.node` |
| --- | --- |
| `next` | `>=20.9.0` |
| `prisma`, `@prisma/client` | `^20.19 \|\| ^22.12 \|\| >=24.0` |
| `vitest` | `^20.0.0 \|\| ^22.0.0 \|\| >=24.0.0` |
| `jsdom` | `^20.19.0 \|\| ^22.13.0 \|\| >=24.0.0` |
| `mariadb` | `>= 20.0.0` |
| `react-hook-form` | `>=18.0.0` |
| `typescript` | `>=14.17` |
| `eslint` | `^18.18` |

Node 25.7.0 juga memenuhi seluruh constraint di atas karena semua mensyaratkan `>=24.0` atau lebih longgar. Native module yang terpasang (`sharp`, `@next/swc`, `@tailwindcss/oxide`, `lightningcss`, `rolldown`, `@unrs/resolver`) semuanya berformat **N-API**, sehingga tidak terikat ABI Node tertentu dan tidak perlu di-rebuild ketika versi Node berubah.

Rekomendasi tetap: gunakan Node 24 LTS untuk menyamakan lingkungan dengan CI dan deployment.

---

## 4. Struktur Folder

```text
kostku/
├─ prisma/
│  ├─ schema.prisma            # Skema database (34 tabel)
│  ├─ seed.ts                  # Seed 11 kecamatan Padang + 14 fasilitas
│  └─ migrations/              # Riwayat migration
├─ prisma7.config.ts           # Konfigurasi Prisma 7 (datasource + seed)
├─ postcss.config.mjs          # Tailwind via @tailwindcss/postcss
├─ next.config.ts              # cacheComponents + partialPrefetching
├─ vitest.config.mts           # Unit/integration test
├─ playwright.config.mts       # E2E test
├─ src/
│  ├─ app/
│  │  ├─ (public)/             # Rute publik: /, /search, /kost/[slug]
│  │  ├─ (auth)/               # /login, /register
│  │  ├─ (dashboard)/          # /owner/*, /tenant/*, /admin/*
│  │  ├─ dashboard/            # Router pasca-login (redirect per role)
│  │  ├─ api/auth/[...all]/    # Handler Better Auth
│  │  ├─ layout.tsx            # Root layout (lang="id", metadata KostKU)
│  │  ├─ error.tsx             # Error boundary per segmen
│  │  ├─ global-error.tsx      # Error boundary root (mengganti root layout)
│  │  └─ not-found.tsx         # Halaman 404
│  ├─ components/
│  │  ├─ layouts/              # DashboardShell, DashboardSidebar, PublicShell
│  │  ├─ shared/               # CurrentYear, StatGrid
│  │  └─ ui/                   # Button, Card, Field, Table, Feedback, dll.
│  ├─ lib/
│  │  ├─ auth.ts               # Konfigurasi Better Auth
│  │  ├─ session.ts            # getSession() server-side
│  │  ├─ prisma.ts             # Singleton PrismaClient + adapter
│  │  ├─ env.ts                # Validasi env dengan Zod (diimpor saat boot)
│  │  ├─ permissions.ts        # ROLES, ROLE_HOME, PROTECTED_ROUTE_ROLES
│  │  ├─ safe-redirect.ts      # Validasi redirect pasca-login
│  │  └─ ids.ts                # Generator booking code & invoice number
│  ├─ modules/
│  │  ├─ auth/                 # actions, components, schemas
│  │  └─ booking/lib/          # date-overlap.ts (interval sewa + status pemblokir)
│  ├─ server/policies/         # auth-guard.ts, ownership.ts
│  ├─ proxy.ts                 # Next 16 proxy (pengganti middleware.ts)
│  └─ generated/prisma/        # Prisma Client hasil generate (gitignored)
└─ tests/
   ├─ setup.ts
   └─ unit/                    # date-overlap, ids, safe-redirect
```

---

## 5. Instalasi Dependency

```bash
npm install
```

`postinstall` otomatis menjalankan `prisma generate`, sehingga Prisma Client langsung tersedia di `src/generated/prisma/`.

Jika Prisma Client belum terbentuk:

```bash
npm run db:generate
```

---

## 6. Konfigurasi Environment Variable

Salin template lalu isi nilainya:

```bash
# Windows PowerShell
Copy-Item .env.example .env
```

```bash
# macOS / Linux
cp .env.example .env
```

| Variabel | Wajib | Keterangan |
| --- | --- | --- |
| `NODE_ENV` | Ya | `development` \| `test` \| `production` |
| `TZ` | Ya | `Asia/Jakarta` — DateTime disimpan UTC, ditampilkan WIB |
| `DATABASE_URL` | Ya | Contoh format: `mysql://USER:PASSWORD@localhost:3306/db_kostku` |
| `BETTER_AUTH_SECRET` | Ya | String acak ≥ 32 karakter. Buat dengan `openssl rand -base64 32` |
| `BETTER_AUTH_URL` | Ya | `http://localhost:3000` |
| `NEXT_PUBLIC_APP_URL` | Ya | `http://localhost:3000` |
| `CRON_SECRET` | Ya | String acak ≥ 16 karakter untuk endpoint cron |
| `STORAGE_PROVIDER` | Belum | Diperlukan mulai Minggu 2 (upload bukti bayar & foto) |
| `CLOUDINARY_*` | Belum | Kredensial object storage |
| `EMAIL_FROM`, `EMAIL_API_KEY` | Belum | Opsional untuk MVP |

> **Jangan pernah meng-commit `.env`.** File ini sudah masuk `.gitignore`. Hanya `.env.example` yang boleh masuk repository, dan isinya wajib placeholder — bukan kredensial asli.

Variabel divalidasi oleh `src/lib/env.ts` menggunakan Zod. Modul ini di-import oleh `src/lib/prisma.ts` dan `src/lib/auth.ts`, sehingga konfigurasi yang tidak lengkap gagal saat boot dengan daftar variabel yang bermasalah — bukan error driver yang ambigu.

---

## 7. Menjalankan MySQL melalui XAMPP

1. Buka **XAMPP Control Panel** (jalankan sebagai Administrator).
2. Klik **Start** pada modul **MySQL**.
3. Pastikan service berjalan:

   ```bash
   Get-Service mysql
   ```

4. Buat database (sekali saja):

   ```bash
   C:\xampp\mysql\bin\mysql.exe -u root -e "CREATE DATABASE IF NOT EXISTS db_kostku CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;"
   ```

### Konfigurasi MySQL yang diperlukan

Edit `C:\xampp\mysql\bin\my.ini`, pada section `[mysqld]`:

```ini
sql_mode=STRICT_TRANS_TABLES,NO_ZERO_IN_DATE,NO_ZERO_DATE,ERROR_FOR_DIVISION_BY_ZERO,NO_ENGINE_SUBSTITUTION
max_allowed_packet=64M
```

- `STRICT_TRANS_TABLES` mencegah pemotongan data secara senyap — krusial untuk kolom nominal pembayaran.
- `max_allowed_packet` dinaikkan dari 1M agar upload bukti transfer tidak gagal.

Setelah mengubah `my.ini`, **restart modul MySQL dari XAMPP Control Panel** agar konfigurasi terbaca. Verifikasi:

```sql
SELECT @@sql_mode, @@max_allowed_packet;
```

---

## 8. Menjalankan Prisma Migration

```bash
# Membuat migration baru dari perubahan schema.prisma
npm run db:migrate

# Menerapkan migration yang sudah ada (tanpa membuat baru)
npx prisma migrate deploy

# Membuka Prisma Studio
npm run db:studio
```

> ⚠️ `npm run db:reset` akan **menghapus seluruh data** dan menjalankan ulang semua migration. Jangan dipakai pada database berisi data nyata.

---

## 9. Menjalankan Database Seed

```bash
npm run db:seed
```

Seed bersifat **idempoten** (memakai `upsert`), aman dijalankan berulang. Data yang diisi:

- **11 kecamatan Kota Padang** — Padang Selatan, Padang Timur, Padang Barat, Padang Utara, Nanggalo, Kuranji, Lubuk Begalung, Lubuk Kilangan, Pauh, Bungus Teluk Kabung, Koto Tangah.
- **14 fasilitas** — Kamar Mandi Dalam, AC, Kasur, Lemari, Meja Belajar, Wi-Fi, Dapur Bersama, Ruang Tamu, Parkir Motor, Parkir Mobil, CCTV, Air Panas, Listrik Token, Laundry.

---

## 10. Menjalankan Development Server

```bash
npm run dev
```

Buka <http://localhost:3000>.

> **Penting untuk kontributor:** `AGENTS.md` di root proyek mencatat bahwa Next.js 16 membawa perubahan besar. Sebelum menulis kode App Router baru, baca dokumentasi yang dibundel di `node_modules/next/dist/docs/`.

---

## 11. Lint, Typecheck, Test, dan Build

| Perintah | Fungsi |
| --- | --- |
| `npm run lint` | ESLint untuk seluruh proyek |
| `npm run typecheck` | `tsc --noEmit` |
| `npm test` | Vitest sekali jalan |
| `npm run test:watch` | Vitest mode watch |
| `npm run test:e2e` | Playwright E2E (menjalankan dev server otomatis) |
| `npm run build` | Production build |

> `npm run test:e2e` belum dapat dijalankan: `playwright.config.mts` menunjuk ke `./tests/e2e`, yang belum berisi test. Perintah akan melaporkan `No tests found` sampai suite E2E pertama ditambahkan.

Urutan verifikasi yang disarankan sebelum mengumpulkan pekerjaan:

```bash
npm run typecheck && npm run lint && npm test && npm run build
```

---

## 12. Autentikasi dan RBAC

### Autentikasi

- Ditangani **Better Auth** dengan strategi email + password.
- Handler HTTP berada di `src/app/api/auth/[...all]/route.ts`.
- Konfigurasi di `src/lib/auth.ts`:
  - `minPasswordLength: 8`, `maxPasswordLength: 128`
  - Sesi berlaku **7 hari**, diperbarui maksimal sekali per hari
  - Cookie cache 5 menit untuk mempercepat pembacaan sesi
  - `cookiePrefix: "kostku"` — **prefix ini wajib disamakan** di `src/proxy.ts`, jika tidak proxy akan selalu menganggap pengguna belum login
- Password di-hash oleh Better Auth (scrypt) dan disimpan pada tabel `accounts`. Password mentah tidak pernah disimpan.
- Setelah login berhasil, Server Action mengalihkan ke `redirectTo` dari proxy **hanya jika** lolos validasi `src/lib/safe-redirect.ts` (path same-origin, bukan `//`, bukan halaman auth). Jika tidak valid, pengguna diarahkan ke `ROLE_HOME` sesuai role.
- Role untuk pengalihan dibaca dari respons `signInEmail`, bukan dari `getSession()` pada request yang sama — cookie sesi baru belum terlihat oleh request tersebut.

### Role

Tiga role: `ADMIN`, `OWNER`, `TENANT`.

- `role` dan `status` dideklarasikan dengan `input: false`, sehingga **tidak dapat dikirim dari klien**.
- Registrasi publik selalu menghasilkan `TENANT`. Jalur registrasi pemilik mengeskalasi ke `OWNER` di sisi server melalui Server Action (`registerAction`) — sesuai PRD §6.3.
- Role `ADMIN` hanya dapat diberikan lewat operasi database atau panel admin internal; tidak ada jalur registrasi publik.

### Lapisan otorisasi

| Lapisan | Lokasi | Sifat |
| --- | --- | --- |
| Proxy | `src/proxy.ts` | **Optimistik** — hanya memeriksa keberadaan cookie sesi. Bukan batas keamanan. |
| Page guard | `src/server/policies/auth-guard.ts` | `requireUser()`, `requireRole()`, `requireAnyRole()` — otoritatif, dijalankan di server |
| Ownership | `src/server/policies/ownership.ts` | `assertPropertyOwnership()`, `assertBookingAccess()`, `assertPaymentVerifier()` — mencegah IDOR |

Setiap Server Action dan Route Handler **wajib** memverifikasi ulang sesi dan kepemilikan resource. Jangan pernah mengandalkan `proxy.ts` sebagai satu-satunya pemeriksaan.

`requireRole()` mengalihkan pengguna yang salah role ke dashboard miliknya sendiri, bukan menampilkan 403 — untuk menghindari bocornya keberadaan area role lain.

---

## 13. Arsitektur Penting

### Cache Components (PPR)

`next.config.ts` mengaktifkan `cacheComponents: true` dan `partialPrefetching: true`. Konsekuensinya:

- **Runtime data** (`headers()`, `cookies()`, `params`, `searchParams`) harus dibaca di dalam `<Suspense>`, atau segmen ditandai `export const instant = false`.
- **Synchronous IO** seperti `new Date()`, `Math.random()`, `crypto.randomUUID()` **tidak boleh** dipanggil saat render — termasuk di Client Component, karena komponen klien tetap diprerender di server.
- `export const runtime` tidak diizinkan pada segmen yang memakai `cacheComponents`.

Penerapan saat ini:

| Lokasi | Penanganan |
| --- | --- |
| `src/app/(public)/search/page.tsx` | `searchParams` dibaca di dalam `<Suspense>` → route menjadi Partial Prerender |
| `src/app/(public)/kost/[slug]/page.tsx` | `params` dibaca di dalam `<Suspense>` → Partial Prerender |
| `src/components/layouts/public-shell.tsx` | Status sesi di header dibaca di dalam `<Suspense>` bila halaman tidak mengoper `session` |
| Layout dashboard & halaman auth | `export const instant = false` karena membaca sesi |
| `src/components/shared/current-year.tsx` | `useSyncExternalStore` agar tahun hanya dihitung di klien |
| Query Prisma di dashboard | Dibungkus `<Suspense>` dengan skeleton |

> Query Prisma tetap harus didahului `await connection()`. Adapter MariaDB memanggil `Date.now()` saat mengambil koneksi, dan `cacheComponents` menganggapnya nilai tidak stabil selama prerender — tanpa marker ini halaman gagal 500 saat runtime meski build lolos.

`notFound()` yang dipanggil di dalam `<Suspense>` pada route PPR akan mengalirkan UI 404 setelah status header terkirim, sehingga respons HTTP tetap `200` (dengan `<meta name="robots" content="noindex">`). Ini konsekuensi PPR, bukan bug rendering.

### Konvensi database

- Nama tabel `snake_case` melalui `@@map`, kolom `snake_case` melalui `@map`. Ini penting karena `lower_case_table_names` berbeda antara Windows (`1`) dan Linux produksi (`0`).
- Primary key berupa UUID (`CHAR(36)`).
- **Nilai uang selalu `Decimal(15,2)`** — tidak pernah `Float`.
- DateTime disimpan dalam **UTC**, ditampilkan dalam `Asia/Jakarta`.
- Interval sewa bersifat **half-open** `[start_date, end_date)` — tanggal mulai termasuk, tanggal akhir tidak.

### Logika interval sewa

`src/modules/booking/lib/date-overlap.ts` menyediakan `intervalsOverlap()`, `isValidInterval()`, `addMonths()`, dan `computeEndDate()`. Seluruhnya diuji di `tests/unit/date-overlap.test.ts`, termasuk kasus batas bulan (31 Jan + 1 bulan → 28/29 Feb).

### Generator identifier

`src/lib/ids.ts` menghasilkan `BK-YYMM-XXXXXX` (booking) dan `INV-YYMM-XXXXXX` (invoice) memakai `crypto.getRandomValues` tanpa karakter ambigu (`I`, `O`, `0`, `1`). Karena memakai API kripto, fungsi ini **hanya boleh dipanggil dari Server Action, Route Handler, atau service layer** — bukan dari jalur render.

### Utang teknis

| Item | Status | Rencana |
| --- | --- | --- |
| `User.status = SUSPENDED` belum ditegakkan | Terbuka | Tambahkan `databaseHooks.session.create.before` di Better Auth |
| `/forgot-password` belum ada | Terbuka | Terdaftar di `AUTH_ROUTE_PREFIXES` tanpa halaman; implementasi bersama reset password |
| 19 halaman dashboard masih placeholder | Terbuka | Diisi pada Minggu 2–4 |
| shadcn/ui belum diinisialisasi | Terbuka | Komponen UI ditulis manual; menunggu keputusan |
| Suite E2E belum ada | Terbuka | Tambahkan `tests/e2e/` dengan skenario login, pencarian, dan guard role |
| Belum ada rate limiting login/registrasi | Terbuka | Tambahkan sebelum produksi |
| Bukti bayar belum punya storage privat | Terbuka | Dibutuhkan saat modul pembayaran dibuat |

Sudah diselesaikan pada Fase 0: `env.ts` diimpor oleh `prisma.ts`/`auth.ts`, `global-error.tsx` ditambahkan, redirect pasca-login divalidasi terhadap open redirect, query "Kamar Tersedia" memperhitungkan sewa serta booking yang aktif hari ini, dan komponen `Slot` tidak lagi gagal ketika `children` tiba sebagai array satu elemen.

---

## 14. Keamanan

- `.env` di-ignore git; hanya `.env.example` berisi placeholder yang boleh masuk repository.
- Tidak ada kredensial ter-hardcode di `src/`, `prisma/`, maupun `tests/`.
- Role tidak dapat dieskalasi dari input klien.
- Redirect pasca-login divalidasi terhadap open redirect (`src/lib/safe-redirect.ts`).
- CSRF dilindungi Better Auth (permintaan mutasi wajib menyertakan header `Origin`).
- Setiap query kepemilikan memakai satu query tunggal yang sekaligus memvalidasi pemilik, sehingga mencegah IDOR.

Temuan keamanan yang masih terbuka dan rekomendasinya dibahas di laporan akhir Minggu 1.

---

## 15. Lisensi

Proyek privat. Seluruh hak dilindungi.
