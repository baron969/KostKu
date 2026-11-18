# TECHNICAL DESIGN DOCUMENT (TDD)
# KostKU — Marketplace Kost Kota Padang

| Informasi | Detail |
|---|---|
| Project | KostKU |
| Document | Technical Design Document |
| Version | 1.0 |
| Status | Engineering Baseline |
| Target Development | 4 Minggu |
| Architecture | Modular Monolith |
| Frontend | Next.js App Router |
| Backend | Next.js Server-side |
| Language | TypeScript |
| ORM | Prisma |
| Database | MySQL |
| CSS | Tailwind CSS |
| Authentication | Better Auth (rekomendasi teknis) |
| Local Environment | Windows + XAMPP |

---

# 1. SYSTEM ARCHITECTURE

## 1.1 Architectural Pattern

KostKU menggunakan arsitektur Modular Monolith.

Seluruh aplikasi berjalan dalam satu project Next.js, tetapi setiap domain bisnis dipisahkan menjadi modul yang memiliki tanggung jawab masing-masing.

Modul utama:

1. Authentication Module
2. User Management Module
3. Property Module
4. Room Management Module
5. Search Module
6. Booking Module
7. Payment Module
8. Lease Module
9. Invoice Module
10. Notification Module
11. Review Module
12. Report Module
13. Admin Module
14. Audit Module

Setiap modul memiliki:
- Business logic.
- Validation.
- Data access.
- Service.
- API atau server actions sesuai kebutuhan.

Business logic tidak boleh tersebar di komponen React.

## 1.2 High-Level Architecture

```mermaid
flowchart TB
    U[Pengunjung / Penghuni]
    O[Pemilik Kost]
    A[Admin]

    subgraph Application["Next.js Application"]
        UI[Presentation Layer]
        AUTH[Authentication & RBAC]
        API[Route Handlers / Server Actions]

        subgraph Modules["Business Modules"]
            P[Property]
            R[Room]
            S[Search]
            B[Booking]
            PAY[Payment]
            L[Lease]
            I[Invoice]
            N[Notification]
            REP[Report & Review]
            ADM[Admin]
        end

        DAL[Data Access Layer]
    end

    DB[(MySQL Database)]
    STORAGE[Object Storage]
    JOB[Scheduled Jobs]

    U --> UI
    O --> UI
    A --> UI
    UI --> AUTH
    AUTH --> API
    API --> Modules
    Modules --> DAL
    DAL --> DB
    Modules --> STORAGE
    JOB --> Modules
```

## 1.3 Layer Architecture

### Presentation Layer

Tanggung jawab:
- Menampilkan UI.
- Mengelola interaksi pengguna.
- Menampilkan loading state.
- Menampilkan error.
- Form validation dasar.
- Mengirim permintaan ke backend.

Teknologi:
- React.
- Next.js.
- TypeScript.
- Tailwind CSS.
- shadcn/ui.

### Application Layer

Tanggung jawab:
- Mengatur use case.
- Memanggil business service.
- Mengatur transaksi.
- Mengatur alur antar modul.

Contoh:
- CreateBooking.
- ApproveBooking.
- VerifyPayment.
- CreateInvoice.
- SubmitReport.

### Domain Layer

Tanggung jawab:
- Business rules.
- Validasi status.
- Perhitungan harga.
- Pemeriksaan ketersediaan.
- Aturan penyewaan.

### Infrastructure Layer

Tanggung jawab:
- Prisma.
- MySQL.
- Object storage.
- Authentication adapter.
- Email provider.
- Scheduled jobs.

---

# 2. TECHNOLOGY STACK

## 2.1 Core Stack

| Teknologi | Penggunaan |
|---|---|
| Next.js App Router | Framework fullstack |
| React | UI |
| TypeScript | Type safety |
| Tailwind CSS | Styling |
| shadcn/ui | UI components |
| Lucide React | Icons |
| Prisma ORM | Database access |
| MySQL | Database |
| Better Auth | Authentication |
| Zod | Validation |
| React Hook Form | Form management |
| TanStack Query | Client-side server state jika diperlukan |
| Leaflet | Peta |
| OpenStreetMap | Map tiles |
| Cloudinary / S3-compatible storage | Penyimpanan gambar |
| Vitest | Unit testing |
| Playwright | E2E testing |

## 2.2 Alasan Memilih Modular Monolith

- Tidak membutuhkan banyak server.
- Lebih sederhana untuk deployment.
- Database dapat digunakan bersama.
- Business logic mudah ditelusuri.
- Mudah dibantu AI coding agents.
- Modul dapat dipisahkan menjadi service terpisah jika skala aplikasi meningkat.

## 2.3 Authentication Decision

Rekomendasi TDD: Better Auth dengan email dan password.

Alasannya:
- Mendukung authentication email/password.
- Mendukung database adapter.
- Mendukung session management.
- Mendukung integrasi Prisma.
- Lebih sesuai untuk kebutuhan session database dibanding implementasi Credentials sederhana pada Auth.js.

Catatan: Ini merupakan penyempurnaan rekomendasi authentication sementara pada PRD. Jangan mengimplementasikan dua authentication provider sekaligus.

Password disimpan dalam bentuk hash, bukan plaintext.

---

# 3. PROJECT STRUCTURE

Gunakan struktur folder modular berikut.

```text
kostku/
│
├── prisma/
│   ├── schema.prisma
│   ├── migrations/
│   └── seed.ts
│
├── public/
│   ├── images/
│   └── icons/
│
├── src/
│   │
│   ├── app/
│   │   ├── (public)/
│   │   │   ├── page.tsx
│   │   │   ├── kost/
│   │   │   │   ├── page.tsx
│   │   │   │   └── [slug]/
│   │   │   │       └── page.tsx
│   │   │   └── search/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (auth)/
│   │   │   ├── login/
│   │   │   │   └── page.tsx
│   │   │   ├── register/
│   │   │   │   └── page.tsx
│   │   │   └── forgot-password/
│   │   │       └── page.tsx
│   │   │
│   │   ├── (dashboard)/
│   │   │   ├── owner/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── properties/
│   │   │   │   ├── rooms/
│   │   │   │   ├── bookings/
│   │   │   │   ├── payments/
│   │   │   │   ├── tenants/
│   │   │   │   ├── invoices/
│   │   │   │   ├── reports/
│   │   │   │   └── settings/
│   │   │   │
│   │   │   ├── tenant/
│   │   │   │   ├── dashboard/
│   │   │   │   ├── bookings/
│   │   │   │   ├── payments/
│   │   │   │   ├── invoices/
│   │   │   │   ├── favorites/
│   │   │   │   ├── reports/
│   │   │   │   ├── reviews/
│   │   │   │   └── profile/
│   │   │   │
│   │   │   └── admin/
│   │   │       ├── dashboard/
│   │   │       ├── users/
│   │   │       ├── monitoring/
│   │   │       ├── reports/
│   │   │       └── settings/
│   │   │
│   │   ├── api/
│   │   │   ├── auth/
│   │   │   ├── properties/
│   │   │   ├── bookings/
│   │   │   ├── payments/
│   │   │   ├── invoices/
│   │   │   ├── notifications/
│   │   │   └── webhooks/
│   │   │
│   │   ├── layout.tsx
│   │   ├── globals.css
│   │   └── not-found.tsx
│   │
│   ├── components/
│   │   ├── ui/
│   │   ├── shared/
│   │   ├── forms/
│   │   ├── layouts/
│   │   └── maps/
│   │
│   ├── modules/
│   │   ├── auth/
│   │   │   ├── components/
│   │   │   ├── schemas/
│   │   │   ├── services/
│   │   │   └── types/
│   │   │
│   │   ├── property/
│   │   ├── room/
│   │   ├── search/
│   │   ├── booking/
│   │   ├── payment/
│   │   ├── lease/
│   │   ├── invoice/
│   │   ├── notification/
│   │   ├── review/
│   │   ├── report/
│   │   ├── admin/
│   │   └── audit/
│   │
│   ├── lib/
│   │   ├── prisma.ts
│   │   ├── auth.ts
│   │   ├── storage.ts
│   │   ├── env.ts
│   │   ├── permissions.ts
│   │   ├── constants.ts
│   │   └── utils.ts
│   │
│   ├── server/
│   │   ├── services/
│   │   ├── repositories/
│   │   ├── jobs/
│   │   └── policies/
│   │
│   ├── hooks/
│   ├── types/
│   └── middleware.ts
│
├── tests/
│   ├── unit/
│   ├── integration/
│   └── e2e/
│
├── .env.example
├── .gitignore
├── components.json
├── next.config.ts
├── package.json
├── tsconfig.json
└── README.md
```

## 3.1 Folder Responsibilities

| Folder | Tanggung Jawab |
|---|---|
| app | Routing dan halaman Next.js |
| components | Komponen UI reusable |
| modules | Fitur berdasarkan domain |
| lib | Infrastruktur dan konfigurasi umum |
| server | Business logic server-side |
| tests | Unit, integration, dan E2E tests |
| prisma | Database schema dan migration |

Aturan penting:

Jangan membuat seluruh business logic di dalam `app/api`.

API hanya bertugas menerima request, memvalidasi input, memanggil service, dan mengembalikan response.

---

# 4. DATABASE DESIGN

## 4.1 Database Naming Convention

Gunakan:
- Table: snake_case.
- Column: snake_case.
- Primary key: id.
- Foreign key: entity_id.
- Timestamp: created_at dan updated_at.
- UUID sebagai identifier.
- Decimal untuk nominal uang.
- DateTime untuk tanggal dan waktu.

Mata uang menggunakan IDR.

Jangan menggunakan Float untuk nominal pembayaran.

## 4.2 Database Entities

Tabel utama:

| Domain | Tables |
|---|---|
| Authentication | user, session, account, verification |
| User | user_profiles |
| Location | districts |
| Property | properties, property_images |
| Facility | facilities, property_facilities |
| Rules | property_rules |
| Room | rooms, room_units, room_images |
| Pricing | rental_options |
| Banking | owner_bank_accounts |
| Booking | bookings, booking_status_histories |
| Payment | payments, payment_proofs, payment_status_histories |
| Lease | leases |
| Invoice | invoices, invoice_items |
| Review | reviews |
| Favorite | favorites |
| Report | reports, report_messages, report_attachments |
| Notification | notifications, notification_preferences |
| Audit | audit_logs |

## 4.3 ERD

```mermaid
erDiagram
    USERS ||--o{ PROPERTIES : owns
    USERS ||--o{ BOOKINGS : creates
    USERS ||--o{ OWNER_BANK_ACCOUNTS : owns
    DISTRICTS ||--o{ PROPERTIES : contains

    PROPERTIES ||--o{ ROOMS : has
    PROPERTIES ||--o{ PROPERTY_IMAGES : contains
    PROPERTIES ||--o{ PROPERTY_RULES : defines
    PROPERTIES }o--o{ FACILITIES : provides

    ROOMS ||--o{ ROOM_UNITS : contains
    ROOMS ||--o{ RENTAL_OPTIONS : offers

    ROOM_UNITS ||--o{ BOOKINGS : reserved
    BOOKINGS ||--o{ PAYMENTS : receives
    BOOKINGS ||--o| LEASES : creates

    LEASES ||--o{ INVOICES : generates
    INVOICES ||--o{ PAYMENTS : receives

    BOOKINGS ||--o{ BOOKING_STATUS_HISTORIES : tracks
    PAYMENTS ||--o{ PAYMENT_PROOFS : contains

    USERS ||--o{ FAVORITES : saves
    PROPERTIES ||--o{ FAVORITES : receives

    USERS ||--o{ REVIEWS : writes
    PROPERTIES ||--o{ REVIEWS : receives

    USERS ||--o{ REPORTS : submits
    REPORTS ||--o{ REPORT_MESSAGES : contains
    REPORTS ||--o{ REPORT_ATTACHMENTS : contains

    USERS ||--o{ NOTIFICATIONS : receives
```

## 4.4 Database Design Decisions

### User dan Authentication

Gunakan tabel authentication yang dikelola Better Auth.

Tabel user harus memiliki:
- id.
- name.
- email.
- email_verified.
- image.
- role.
- status.
- created_at.
- updated_at.

Tabel session, account, dan verification mengikuti schema Better Auth yang dihasilkan berdasarkan konfigurasi Prisma adapter.

Jangan membuat tabel session kedua secara manual jika Better Auth sudah mengelolanya.

### Properties

Satu user OWNER dapat memiliki banyak properties.

Setiap property memiliki:
- district.
- address.
- koordinat.
- tipe kost.
- deskripsi.
- foto.
- fasilitas.
- aturan.

### Rooms dan Room Units

Pisahkan tipe kamar dengan unit kamar fisik.

Contoh:

Kost Melati:
- Kamar Standard.
  - A01.
  - A02.
  - A03.
- Kamar Deluxe.
  - B01.
  - B02.

Rental options melekat pada tipe kamar, sedangkan booking melekat pada unit fisik.

### Booking

Booking harus menyimpan snapshot harga, DP, dan informasi periode sewa.

Perubahan harga tidak boleh memengaruhi booking sebelumnya.

### Payments

Satu booking dapat memiliki beberapa pembayaran:
- DP.
- Pelunasan.
- Pembayaran tambahan jika relevan.

Setiap pembayaran memiliki bukti transfer dan riwayat verifikasi sendiri.

### Invoices

Invoice digunakan untuk tagihan yang muncul selama masa sewa.

Contoh:
- Tagihan air November.
- Tagihan Wi-Fi November.
- Perpanjangan sewa Desember.

Gunakan invoice_items apabila satu tagihan perlu memuat beberapa komponen biaya.

---

# 5. PRISMA SCHEMA DESIGN

Schema berikut adalah fondasi domain utama. Schema authentication mengikuti generator Better Auth dan perlu digabungkan dengan model domain melalui relasi user yang konsisten.

```prisma
generator client {
  provider = "prisma-client-js"
}

datasource db {
  provider = "mysql"
}

enum UserRole {
  ADMIN
  OWNER
  TENANT
}

enum UserStatus {
  ACTIVE
  SUSPENDED
  INACTIVE
}

enum PropertyStatus {
  DRAFT
  PUBLISHED
  ARCHIVED
}

enum BoardingType {
  MALE
  FEMALE
  MIXED
}

enum BookingStatus {
  PENDING
  APPROVED
  PAYMENT_REVIEW
  CONFIRMED
  REJECTED
  CANCELLED
  EXPIRED
  COMPLETED
}

enum PaymentChoice {
  DP
  FULL
}

enum PaymentType {
  DP
  RENT
  FULL
  ADDITIONAL
}

enum PaymentStatus {
  PENDING_REVIEW
  VERIFIED
  REJECTED
}

enum RoomUnitStatus {
  ACTIVE
  MAINTENANCE
  INACTIVE
}

enum LeaseStatus {
  ACTIVE
  COMPLETED
  TERMINATED
}

enum InvoiceStatus {
  UNPAID
  PENDING_REVIEW
  PAID
  OVERDUE
  CANCELLED
}

model User {
  id        String     @id @default(uuid()) @db.Char(36)
  name      String
  email     String     @unique
  role      UserRole   @default(TENANT)
  status    UserStatus @default(ACTIVE)

  properties Property[]
  bookings   Booking[]
  favorites  Favorite[]
  bankAccounts OwnerBankAccount[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("users")
}

model District {
  id         String     @id @default(uuid()) @db.Char(36)
  name       String     @unique
  slug       String     @unique
  isActive   Boolean    @default(true)
  properties Property[]

  @@map("districts")
}

model Property {
  id          String         @id @default(uuid()) @db.Char(36)
  ownerId     String         @db.Char(36)
  districtId  String         @db.Char(36)

  name        String
  slug        String         @unique
  description String         @db.Text
  address     String         @db.Text

  latitude    Decimal?       @db.Decimal(10, 7)
  longitude   Decimal?       @db.Decimal(10, 7)

  boardingType BoardingType
  status       PropertyStatus @default(DRAFT)

  owner       User           @relation(fields: [ownerId], references: [id])
  district    District       @relation(fields: [districtId], references: [id])

  rooms       Room[]
  images      PropertyImage[]
  rules       PropertyRule[]
  bookings    Booking[]
  favorites   Favorite[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([ownerId])
  @@index([districtId, status])
  @@map("properties")
}

model PropertyImage {
  id         String   @id @default(uuid()) @db.Char(36)
  propertyId String   @db.Char(36)
  imageUrl   String   @db.VarChar(2048)
  sortOrder  Int      @default(0)

  property Property @relation(fields: [propertyId], references: [id], onDelete: Cascade)

  @@index([propertyId])
  @@map("property_images")
}

model PropertyRule {
  id          String @id @default(uuid()) @db.Char(36)
  propertyId  String @db.Char(36)
  title       String
  description String @db.Text
  isActive    Boolean @default(true)

  property Property @relation(fields: [propertyId], references: [id], onDelete: Cascade)

  @@map("property_rules")
}

model Room {
  id          String @id @default(uuid()) @db.Char(36)
  propertyId  String @db.Char(36)
  name        String
  description String? @db.Text

  property Property @relation(fields: [propertyId], references: [id], onDelete: Restrict)

  units RoomUnit[]
  rentalOptions RentalOption[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([propertyId])
  @@map("rooms")
}

model RoomUnit {
  id        String @id @default(uuid()) @db.Char(36)
  roomId    String @db.Char(36)
  unitCode  String

  status RoomUnitStatus @default(ACTIVE)

  room Room @relation(fields: [roomId], references: [id], onDelete: Restrict)

  bookings Booking[]
  leases   Lease[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@unique([roomId, unitCode])
  @@map("room_units")
}

model RentalOption {
  id             String @id @default(uuid()) @db.Char(36)
  roomId         String @db.Char(36)
  durationMonths Int
  price          Decimal @db.Decimal(15, 2)
  dpAmount       Decimal @db.Decimal(15, 2)
  isActive       Boolean @default(true)

  room Room @relation(fields: [roomId], references: [id], onDelete: Restrict)

  bookings Booking[]

  @@unique([roomId, durationMonths])
  @@map("rental_options")
}

model OwnerBankAccount {
  id                String @id @default(uuid()) @db.Char(36)
  ownerId           String @db.Char(36)
  bankName          String
  accountNumberEncrypted String @db.Text
  accountHolderName String
  isActive          Boolean @default(true)

  owner User @relation(fields: [ownerId], references: [id])

  @@map("owner_bank_accounts")
}

model Booking {
  id               String @id @default(uuid()) @db.Char(36)
  bookingCode      String @unique

  tenantId         String @db.Char(36)
  propertyId       String @db.Char(36)
  roomUnitId       String @db.Char(36)
  rentalOptionId   String @db.Char(36)

  startDate        DateTime @db.Date
  endDate          DateTime @db.Date

  rentalPriceSnapshot Decimal @db.Decimal(15, 2)
  dpAmountSnapshot    Decimal @db.Decimal(15, 2)
  totalAmount         Decimal @db.Decimal(15, 2)

  paymentChoice    PaymentChoice
  status           BookingStatus @default(PENDING)

  paymentDeadline  DateTime?
  approvedAt       DateTime?
  confirmedAt      DateTime?
  cancelledAt      DateTime?

  tenant       User @relation(fields: [tenantId], references: [id])
  property     Property @relation(fields: [propertyId], references: [id])
  roomUnit     RoomUnit @relation(fields: [roomUnitId], references: [id])
  rentalOption RentalOption @relation(fields: [rentalOptionId], references: [id])

  payments Payment[]
  histories BookingStatusHistory[]
  lease Lease?

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([roomUnitId, status, startDate, endDate])
  @@index([tenantId, createdAt])
  @@map("bookings")
}

model BookingStatusHistory {
  id          String @id @default(uuid()) @db.Char(36)
  bookingId   String @db.Char(36)
  previousStatus String?
  newStatus  BookingStatus
  changedBy  String @db.Char(36)
  notes      String? @db.Text
  createdAt  DateTime @default(now())

  booking Booking @relation(fields: [bookingId], references: [id], onDelete: Restrict)

  @@index([bookingId, createdAt])
  @@map("booking_status_histories")
}

model Payment {
  id             String @id @default(uuid()) @db.Char(36)
  bookingId      String? @db.Char(36)
  payerId        String @db.Char(36)
  amount         Decimal @db.Decimal(15, 2)
  paymentType    PaymentType
  status         PaymentStatus @default(PENDING_REVIEW)
  transferReference String?
  paymentDate    DateTime?

  verifiedBy     String? @db.Char(36)
  verifiedAt     DateTime?

  booking Booking? @relation(fields: [bookingId], references: [id], onDelete: Restrict)
  proofs PaymentProof[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([bookingId])
  @@map("payments")
}

model PaymentProof {
  id        String @id @default(uuid()) @db.Char(36)
  paymentId String @db.Char(36)
  fileUrl   String @db.VarChar(2048)
  uploadedAt DateTime @default(now())

  payment Payment @relation(fields: [paymentId], references: [id], onDelete: Cascade)

  @@map("payment_proofs")
}

model Lease {
  id         String @id @default(uuid()) @db.Char(36)
  bookingId  String @unique @db.Char(36)
  tenantId   String @db.Char(36)
  roomUnitId String @db.Char(36)

  startDate DateTime @db.Date
  endDate   DateTime @db.Date
  status    LeaseStatus @default(ACTIVE)

  booking Booking @relation(fields: [bookingId], references: [id])
  roomUnit RoomUnit @relation(fields: [roomUnitId], references: [id])

  invoices Invoice[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@map("leases")
}

model Invoice {
  id            String @id @default(uuid()) @db.Char(36)
  leaseId       String @db.Char(36)
  invoiceNumber String @unique
  title         String
  description   String? @db.Text
  amount        Decimal @db.Decimal(15, 2)
  dueDate       DateTime
  status        InvoiceStatus @default(UNPAID)

  lease Lease @relation(fields: [leaseId], references: [id])
  payments Payment[]

  createdAt DateTime @default(now())
  updatedAt DateTime @updatedAt

  @@index([leaseId, dueDate])
  @@map("invoices")
}

model Favorite {
  id         String @id @default(uuid()) @db.Char(36)
  tenantId   String @db.Char(36)
  propertyId String @db.Char(36)

  tenant User @relation(fields: [tenantId], references: [id])
  property Property @relation(fields: [propertyId], references: [id])

  createdAt DateTime @default(now())

  @@unique([tenantId, propertyId])
  @@map("favorites")
}
```

**Penting:** Ini merupakan schema fondasi, bukan seluruh schema production. Sebelum migration pertama, tambahkan model facilities, property_facilities, reviews, reports, report_messages, notifications, notification_preferences, audit_logs, invoice_items, serta model Better Auth yang dihasilkan oleh konfigurasi autentikasi. Tambahkan juga relasi pembayaran invoice dan status history pembayaran secara lengkap.

Jangan langsung menjalankan migration dari schema parsial ini sebagai schema final.

---

# 6. AUTHENTICATION & AUTHORIZATION

## 6.1 Role-Based Access Control

KostKU mempunyai tiga role:

- ADMIN.
- OWNER.
- TENANT.

Role disimpan pada database dan tidak boleh berasal dari input bebas saat request.

## 6.2 Permission Matrix

| Fitur | Admin | Owner | Tenant |
|---|---|---|---|
| Melihat marketplace | Ya | Ya | Ya |
| Mengelola akun sendiri | Ya | Ya | Ya |
| Membuat properti | Tidak | Ya | Tidak |
| Mengubah properti | Tidak | Milik sendiri | Tidak |
| Mengelola kamar | Tidak | Milik sendiri | Tidak |
| Membuat booking | Tidak | Tidak | Ya |
| Menyetujui booking | Tidak | Milik sendiri | Tidak |
| Mengunggah bukti pembayaran | Tidak | Tidak | Ya |
| Verifikasi pembayaran | Tidak | Milik sendiri | Tidak |
| Membuat tagihan | Tidak | Milik sendiri | Tidak |
| Membayar tagihan | Tidak | Tidak | Ya |
| Membuat laporan | Sesuai kewenangan | Sesuai kewenangan | Ya |
| Mengelola akun pengguna | Ya | Tidak | Tidak |
| Mengubah harga pemilik | Tidak | Milik sendiri | Tidak |
| Monitoring website | Ya | Tidak | Tidak |

## 6.3 Authorization Rules

Setiap operasi sensitif harus memeriksa:

1. User sudah login.
2. Session masih valid.
3. Role sesuai.
4. Resource benar-benar milik user.
5. Status resource mengizinkan tindakan.
6. Request memenuhi validasi business rules.

Contoh:

Owner hanya boleh mengubah property apabila:

```ts
property.ownerId === session.user.id
```

Pemeriksaan tersebut dilakukan di backend, bukan hanya menyembunyikan tombol edit di frontend.

## 6.4 Admin Privacy Boundary

Admin memiliki akses ke fungsi administratif yang eksplisit.

Admin tidak mendapatkan permission untuk:
- Mengubah properti.
- Mengubah kamar.
- Mengubah harga.
- Mengubah rekening.
- Mengubah booking.
- Mengubah pembayaran.

Jika admin menangani laporan, gunakan akses yang dibatasi pada kasus yang dilaporkan.

Setiap akses sensitif harus dicatat.

---

# 7. API DESIGN

## 7.1 API Convention

Base path:

```text
/api/v1
```

Format response sukses:

```json
{
  "success": true,
  "message": "Data berhasil diproses",
  "data": {}
}
```

Format error:

```json
{
  "success": false,
  "message": "Terjadi kesalahan",
  "code": "VALIDATION_ERROR",
  "errors": {}
}
```

HTTP status:
- 200: Success.
- 201: Created.
- 400: Invalid request.
- 401: Unauthorized.
- 403: Forbidden.
- 404: Not found.
- 409: Conflict.
- 422: Business rule violation.
- 429: Rate limited.
- 500: Internal server error.

Jangan mengirim stack trace atau informasi internal database ke browser.

## 7.2 Authentication

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | /api/auth/sign-up/email | Registrasi |
| POST | /api/auth/sign-in/email | Login |
| POST | /api/auth/sign-out | Logout |
| POST | /api/auth/forget-password | Reset password |
| GET | /api/auth/get-session | Session |

Endpoint authentication mengikuti konfigurasi Better Auth. Jangan membuat endpoint duplikat yang melewati mekanisme session provider.

## 7.3 Property

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | /api/v1/properties | Daftar kost |
| GET | /api/v1/properties/:id | Detail kost |
| POST | /api/v1/properties | Tambah kost |
| PATCH | /api/v1/properties/:id | Edit kost |
| DELETE | /api/v1/properties/:id | Arsipkan kost |
| GET | /api/v1/owner/properties | Properti milik owner |

## 7.4 Room

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | /api/v1/properties/:id/rooms | Daftar kamar |
| POST | /api/v1/properties/:id/rooms | Tambah kamar |
| PATCH | /api/v1/rooms/:id | Edit kamar |
| DELETE | /api/v1/rooms/:id | Arsipkan kamar |
| GET | /api/v1/rooms/:id/availability | Cek ketersediaan |

## 7.5 Booking

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | /api/v1/bookings | Membuat booking |
| GET | /api/v1/bookings | Riwayat booking |
| GET | /api/v1/bookings/:id | Detail booking |
| POST | /api/v1/bookings/:id/approve | Setujui |
| POST | /api/v1/bookings/:id/reject | Tolak |
| POST | /api/v1/bookings/:id/cancel | Batalkan |
| POST | /api/v1/bookings/:id/confirm | Konfirmasi sesuai workflow |

## 7.6 Payment

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | /api/v1/payments | Membuat pembayaran |
| POST | /api/v1/payments/:id/proof | Upload bukti |
| POST | /api/v1/payments/:id/verify | Verifikasi |
| POST | /api/v1/payments/:id/reject | Tolak bukti |
| GET | /api/v1/payments | Riwayat pembayaran |

## 7.7 Invoice

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | /api/v1/invoices | Daftar tagihan |
| POST | /api/v1/invoices | Membuat tagihan |
| GET | /api/v1/invoices/:id | Detail tagihan |
| POST | /api/v1/invoices/:id/payments | Membuat pembayaran tagihan |
| POST | /api/v1/invoices/:id/cancel | Membatalkan tagihan |

## 7.8 Report

| Method | Endpoint | Fungsi |
|---|---|---|
| POST | /api/v1/reports | Membuat laporan |
| GET | /api/v1/reports | Daftar laporan sesuai akses |
| GET | /api/v1/reports/:id | Detail laporan |
| POST | /api/v1/reports/:id/messages | Menambahkan tanggapan |
| PATCH | /api/v1/reports/:id/status | Mengubah status sesuai kewenangan |

## 7.9 Admin

| Method | Endpoint | Fungsi |
|---|---|---|
| GET | /api/v1/admin/dashboard | Statistik |
| GET | /api/v1/admin/users | Daftar pengguna |
| PATCH | /api/v1/admin/users/:id/status | Suspend/aktifkan |
| GET | /api/v1/admin/monitoring | Monitoring sistem |
| GET | /api/v1/admin/audit-logs | Audit log |

Admin API harus mempunyai permission terpisah dan tidak boleh memanggil fungsi mutasi operasional milik owner.

---

# 8. BOOKING ENGINE — ANTI DOUBLE BOOKING

Ini merupakan bagian paling kritis dalam KostKU.

## 8.1 Masalah yang Harus Dicegah

Misalnya:

Kamar A01 hanya mempunyai satu unit.

Pada waktu yang hampir bersamaan:
- User A mengajukan booking.
- User B mengajukan booking.
- Keduanya melihat kamar masih tersedia.

Tanpa concurrency control, keduanya berpotensi mendapatkan kamar yang sama.

## 8.2 Booking State Machine

```mermaid
stateDiagram-v2
    [*] --> PENDING

    PENDING --> APPROVED: Owner approves
    PENDING --> REJECTED: Owner rejects
    PENDING --> CANCELLED: Tenant cancels

    APPROVED --> PAYMENT_REVIEW: Proof uploaded
    APPROVED --> EXPIRED: Payment deadline passed
    APPROVED --> CANCELLED: Cancel accepted

    PAYMENT_REVIEW --> CONFIRMED: Owner verifies
    PAYMENT_REVIEW --> APPROVED: Proof rejected

    PAYMENT_REVIEW --> EXPIRED: Deadline passed and no valid payment

    CONFIRMED --> COMPLETED: Lease ends

    CONFIRMED --> CANCELLED: Approved cancellation
```

State machine harus divalidasi di backend.

Tidak boleh ada perubahan status sembarangan, misalnya:

- REJECTED menjadi CONFIRMED.
- EXPIRED menjadi CONFIRMED tanpa proses pemulihan.
- COMPLETED menjadi APPROVED.

## 8.3 Reservation Strategy

Kebijakan yang direkomendasikan:

1. Status PENDING belum mengunci kamar.
2. Pemilik dapat menyetujui permintaan booking.
3. Saat APPROVED, sistem membuat temporary reservation.
4. Temporary reservation mempunyai payment deadline.
5. Selama masa hold, unit tidak dapat disetujui untuk booking lain pada tanggal yang bertabrakan.
6. Setelah bukti transfer diunggah, status menjadi PAYMENT_REVIEW dan hold tetap berlaku.
7. Setelah pembayaran diverifikasi, status menjadi CONFIRMED.
8. Jika pembayaran kedaluwarsa, sistem melepaskan hold.

Durasi approval dan payment deadline harus berupa konfigurasi bisnis, bukan angka yang tersebar di source code.

## 8.4 Date Overlap Logic

Gunakan interval sewa:

```text
[start_date, end_date)
```

Artinya:
- Tanggal mulai termasuk.
- Tanggal akhir tidak termasuk.

Contoh:
- Booking A: 1 Januari sampai 1 Februari.
- Booking B: 1 Februari sampai 1 Maret.

Kedua booking tidak bertabrakan.

Pengecekan overlap:

```sql
existing.start_date < requested.end_date
AND existing.end_date > requested.start_date
```

Status yang dianggap memblokir unit:

```text
APPROVED
PAYMENT_REVIEW
CONFIRMED
```

PENDING tidak memblokir inventaris.

## 8.5 Atomic Booking Approval

Proses persetujuan harus dijalankan melalui database transaction.

Pseudocode:

```ts
async function approveBooking(bookingId, ownerId) {
  return prisma.$transaction(async (tx) => {

    // 1. Ambil booking dan validasi owner.
    const booking = await tx.booking.findFirst({
      where: {
        id: bookingId,
        property: {
          ownerId
        }
      }
    });

    if (!booking) {
      throw new Error("BOOKING_NOT_FOUND");
    }

    if (booking.status !== "PENDING") {
      throw new Error("INVALID_BOOKING_STATUS");
    }

    // 2. Lock unit fisik.
    // Implementasi SELECT ... FOR UPDATE menggunakan
    // parameterized raw SQL di dalam transaction.

    await lockRoomUnit(tx, booking.roomUnitId);

    // 3. Periksa booking yang overlap.
    const conflict = await tx.booking.findFirst({
      where: {
        roomUnitId: booking.roomUnitId,
        id: { not: booking.id },
        status: {
          in: ["APPROVED", "PAYMENT_REVIEW", "CONFIRMED"]
        },
        startDate: {
          lt: booking.endDate
        },
        endDate: {
          gt: booking.startDate
        }
      }
    });

    if (conflict) {
      throw new Error("ROOM_ALREADY_RESERVED");
    }

    // 4. Buat hold.
    // paymentDeadline berasal dari konfigurasi.
    // 5. Ubah status.
    // 6. Catat history.
    // 7. Simpan notifikasi dalam transaksi.

    return updateBookingAndHistory(tx, booking);
  });
}
```

Fungsi tersebut merupakan pseudocode arsitektur. Implementasi production harus menangani expiry, transaksi yang gagal, dan validasi ulang status booking di dalam lock.

## 8.6 MySQL Locking

MySQL tidak mempunyai exclusion constraint seperti PostgreSQL untuk mencegah interval tanggal bertabrakan.

Solusi KostKU:

- Lock row `room_units` menggunakan `SELECT ... FOR UPDATE`.
- Semua proses approval untuk unit yang sama wajib menggunakan mekanisme lock yang sama.
- Jalankan pemeriksaan overlap setelah mendapatkan lock.
- Update booking dalam transaction yang sama.
- Gunakan index pada `room_unit_id`, `status`, dan rentang tanggal untuk membantu query.

Gunakan InnoDB.

Untuk implementasi Prisma, interactive transaction dapat digunakan bersama parameterized `$queryRaw`.

Jangan menggunakan string concatenation untuk raw SQL.

## 8.7 Idempotency

Setiap operasi penting perlu aman terhadap request berulang.

Contoh:
- Pengguna menekan tombol booking dua kali.
- Owner mengklik approve dua kali.
- Browser mengirim ulang request akibat timeout.

Gunakan idempotency key untuk operasi create booking dan pembayaran, atau identitas request unik yang disimpan dan divalidasi server.

---

# 9. PAYMENT SYSTEM

## 9.1 Manual Payment Flow

```mermaid
flowchart TD
    A[Booking Approved] --> B[Payment Instruction]
    B --> C[Tenant Transfer]
    C --> D[Upload Proof]
    D --> E[Payment Review]
    E --> F{Owner Verification}
    F -->|Valid| G[Payment Verified]
    F -->|Invalid| H[Payment Rejected]
    G --> I[Booking Confirmed]
    H --> J[Upload New Proof]
```

## 9.2 Payment Types

### DP
Penghuni membayar uang muka sesuai ketentuan pemilik.

### FULL
Penghuni membayar seluruh harga sewa di awal.

### RENT
Penghuni membayar sisa atau pembayaran sewa sesuai jadwal yang berlaku.

### ADDITIONAL
Penghuni membayar tagihan tambahan.

## 9.3 Payment Calculation

Misalnya:

```text
Harga sewa       = Rp12.000.000
DP                = Rp2.000.000
Pembayaran pilihan = DP

Sisa pembayaran  = Rp10.000.000
```

Sisa pembayaran harus tercatat sebagai kewajiban penghuni.

Sistem harus mencegah total pembayaran terverifikasi melebihi total kewajiban kecuali terdapat mekanisme kredit atau pengembalian dana yang memang disetujui.

## 9.4 Payment Verification Rules

- Hanya owner pemilik properti terkait yang boleh memverifikasi.
- Admin tidak boleh mengubah status pembayaran.
- Penghuni tidak boleh mengubah status menjadi VERIFIED.
- Pembayaran yang sudah VERIFIED tidak boleh diedit secara langsung.
- Koreksi harus menggunakan proses adjustment yang tercatat.

## 9.5 File Upload

Bukti transfer:
- Maksimal ukuran file ditentukan melalui konfigurasi.
- Hanya format gambar yang diizinkan pada MVP.
- Validasi MIME type dan signature file.
- File disimpan di private object storage.
- Gunakan signed URL dengan masa berlaku.
- Jangan menyimpan file sensitif dalam direktori public.

---

# 10. LEASE & INVOICE SYSTEM

## 10.1 Lease

Lease dibuat setelah pembayaran awal booking berhasil diverifikasi.

Lease mencatat:
- Penghuni.
- Unit kamar.
- Properti.
- Tanggal mulai.
- Tanggal berakhir.
- Status sewa.

Booking dan lease tidak boleh digabungkan karena keduanya mempunyai lifecycle berbeda.

## 10.2 Invoice

Invoice merupakan tagihan yang dapat dibuat pemilik.

Jenis:
- RENT.
- WATER.
- ELECTRICITY.
- WIFI.
- CLEANING.
- OTHER.

Pemilik dapat menentukan nominal dan tanggal jatuh tempo.

## 10.3 Invoice Recurrence

Untuk tagihan berulang, simpan konfigurasi jadwal atau template tagihan.

Contoh:

```text
Jenis       : Wi-Fi
Nominal     : Rp100.000
Frekuensi   : Bulanan
Jatuh tempo : Tanggal 10
```

Sistem membuat invoice baru untuk periode berikutnya.

Hindari membuat invoice duplikat untuk lease dan periode yang sama.

## 10.4 Lease Renewal

Perpanjangan masa sewa harus membuat proses renewal yang memeriksa:

- Unit masih dikelola pemilik.
- Periode baru tidak bertabrakan.
- Harga yang berlaku.
- Persetujuan penghuni.
- Pembayaran renewal.

Perpanjangan tidak boleh mengubah tanggal akhir lease lama tanpa riwayat perubahan.

---

# 11. SEARCH ENGINE

## 11.1 Search Filters

Parameter pencarian:

```text
district
minPrice
maxPrice
facilities[]
boardingType
availability
page
limit
sort
```

Contoh:

```text
/api/v1/properties
?district=padang-barat
&minPrice=500000
&maxPrice=2000000
&boardingType=MALE
&availability=true
&page=1
&limit=12
```

## 11.2 Search Query

Filter harus dilakukan di database, bukan dengan mengambil semua properti lalu melakukan filtering di frontend.

Index yang direkomendasikan:
- properties.district_id.
- properties.status.
- properties.boarding_type.
- rental_options.room_id.
- rental_options.price.
- room_units.room_id.

Untuk fasilitas, gunakan relasi many-to-many dan filter berdasarkan facility IDs.

## 11.3 Availability Search

Availability harus memperhitungkan:
- Unit aktif.
- Unit maintenance.
- Booking yang APPROVED.
- Booking PAYMENT_REVIEW.
- Booking CONFIRMED.
- Lease aktif.

Pemeriksaan akhir tetap dilakukan ketika pemilik menyetujui booking.

Hasil pencarian hanya merupakan snapshot ketersediaan, bukan jaminan kamar masih tersedia.

---

# 12. NOTIFICATION SYSTEM

## 12.1 Notification Types

### Booking
- Booking baru.
- Booking disetujui.
- Booking ditolak.
- Booking kedaluwarsa.
- Booking dikonfirmasi.

### Payment
- Bukti transfer diunggah.
- Pembayaran diverifikasi.
- Pembayaran ditolak.

### Invoice
- Tagihan baru.
- Pengingat sebelum jatuh tempo.
- Tagihan terlambat.
- Tagihan dibayar.

### Report
- Laporan diterima.
- Pemilik membalas.
- Status laporan berubah.

## 12.2 Notification Architecture

Pada MVP gunakan database-backed in-app notifications.

Setiap notifikasi:
- Mempunyai recipient.
- Mempunyai tipe.
- Mempunyai referensi entitas.
- Memiliki status read/unread.
- Memiliki timestamp.

Untuk notifikasi penting, buat record notifikasi dalam transaksi bisnis yang sama menggunakan pola transactional outbox.

Email dan WhatsApp dapat ditambahkan kemudian.

## 12.3 Scheduled Jobs

Job yang diperlukan:

1. Expire booking yang melewati payment deadline.
2. Membuat invoice berulang.
3. Mengirim pengingat tagihan.
4. Memperbarui status invoice OVERDUE.
5. Membersihkan token atau data sementara yang kedaluwarsa.

Untuk MVP, scheduled job dapat menggunakan layanan cron eksternal yang memanggil endpoint terproteksi.

Jangan mengandalkan `setInterval()` di dalam proses Next.js production.

---

# 13. MAP INTEGRATION

## 13.1 Technology

- Leaflet.
- OpenStreetMap.
- Latitude dan longitude.

## 13.2 Property Location

Pemilik memasukkan:
- Alamat.
- Kecamatan.
- Titik koordinat.

Koordinat disimpan pada database.

## 13.3 Map Display

Pada detail properti:
- Marker lokasi kost.
- Popup nama properti.
- Link membuka arah di aplikasi peta eksternal.

Pada halaman pencarian:
- Marker semua kost yang sesuai hasil filter.

Catatan:
OpenStreetMap menyediakan data peta, tetapi kebijakan penggunaan tile server tetap harus diperhatikan. Untuk traffic produksi yang meningkat, gunakan penyedia tile yang sesuai.

---

# 14. SECURITY ARCHITECTURE

## 14.1 Security Checklist

### Authentication
- Secure password hashing.
- Secure session cookie.
- Session expiration.
- Logout invalidation.
- Rate limiting login.
- Password reset token sekali pakai.

### Authorization
- Server-side RBAC.
- Resource ownership check.
- No privilege escalation.
- No direct access to another owner's resource.

### Input Validation
- Zod schema.
- Server-side validation.
- Sanitization untuk konten yang ditampilkan.
- Parameterized database queries.

### File Security
- MIME validation.
- File signature validation.
- File size limit.
- Private storage.
- Signed URL.
- Randomized object keys.

### Database
- Least privilege database account.
- Foreign keys.
- Unique constraints.
- Backup.
- Transaction.
- Audit log.

### Application
- CSRF protection sesuai mekanisme authentication.
- Secure headers.
- Content Security Policy.
- XSS protection.
- Rate limiting.
- Error handling tanpa kebocoran data.

## 14.2 Data Access Rules

Contoh aturan:

Owner A tidak dapat:
- Membuka properti Owner B melalui URL langsung.
- Mengubah booking Owner B.
- Memverifikasi pembayaran Owner B.

Tenant A tidak dapat:
- Membuka bukti pembayaran Tenant B.
- Mengubah booking Tenant B.
- Mengakses invoice penghuni lain.

Admin tidak dapat:
- Mengubah transaksi owner.
- Mengubah harga properti.
- Mengubah rekening pemilik.

Seluruh aturan ini wajib diuji melalui integration test.

---

# 15. ERROR HANDLING

Gunakan centralized error handling.

Error code yang direkomendasikan:

| Code | Arti |
|---|---|
| AUTH_REQUIRED | Harus login |
| FORBIDDEN | Tidak memiliki izin |
| RESOURCE_NOT_FOUND | Resource tidak ditemukan |
| VALIDATION_ERROR | Input tidak valid |
| ROOM_UNAVAILABLE | Kamar tidak tersedia |
| BOOKING_CONFLICT | Jadwal bertabrakan |
| INVALID_BOOKING_STATUS | Status tidak mengizinkan tindakan |
| PAYMENT_EXPIRED | Batas pembayaran terlewati |
| PAYMENT_REJECTED | Bukti pembayaran ditolak |
| DUPLICATE_REQUEST | Request duplikat |
| INTERNAL_ERROR | Kesalahan internal |

Gunakan error class yang konsisten.

Jangan mengirimkan pesan exception database mentah kepada pengguna.

---

# 16. TESTING STRATEGY

## 16.1 Unit Testing

Tes:
- Harga sewa.
- Perhitungan DP.
- Sisa pembayaran.
- Validasi periode sewa.
- Date overlap.
- Booking state transition.
- Permission.
- Invoice calculation.

## 16.2 Integration Testing

Tes:
- Registrasi.
- Login.
- CRUD properti.
- CRUD kamar.
- Booking.
- Approval.
- Upload bukti.
- Verifikasi pembayaran.
- Pembuatan lease.
- Pembuatan invoice.
- Pengaduan.
- Admin permissions.

## 16.3 Concurrency Testing

Wajib dilakukan.

Simulasikan:
- 10 request approval secara bersamaan.
- Semua request mencoba memesan unit yang sama.
- Rentang tanggal sama.

Hasil yang diharapkan:
- Maksimal satu booking dapat memperoleh reservation hold.
- Request lain menerima BOOKING_CONFLICT.
- Database tidak menyimpan dua reservasi aktif yang bertabrakan.

Ulangi tes dengan periode tanggal yang tidak bertabrakan untuk memastikan keduanya dapat diterima.

## 16.4 End-to-End Testing

Gunakan Playwright untuk skenario:

1. Pengunjung membuka marketplace.
2. Pengunjung mencari kost.
3. Pengunjung registrasi sebagai penghuni.
4. Penghuni melakukan booking.
5. Owner menyetujui.
6. Penghuni upload bukti.
7. Owner memverifikasi.
8. Penghuni melihat booking aktif.
9. Owner membuat tagihan.
10. Penghuni melihat pengingat.

## 16.5 Security Testing

Wajib menguji:
- IDOR.
- Broken access control.
- Role escalation.
- Unauthorized API.
- File upload abuse.
- Session handling.
- Double booking.
- SQL injection.
- XSS.
- CSRF.
- Rate limiting.

---

# 17. ENVIRONMENT CONFIGURATION

## 17.1 Environment Variables

Contoh `.env.example`:

```env
NODE_ENV=development

DATABASE_URL="mysql://root:@localhost:3306/kostku"

BETTER_AUTH_SECRET="replace-with-long-random-secret"
BETTER_AUTH_URL="http://localhost:3000"

NEXT_PUBLIC_APP_URL="http://localhost:3000"

STORAGE_PROVIDER="cloudinary"
CLOUDINARY_CLOUD_NAME=""
CLOUDINARY_API_KEY=""
CLOUDINARY_API_SECRET=""

CRON_SECRET="replace-with-random-secret"

EMAIL_FROM=""
EMAIL_API_KEY=""
```

Jangan pernah memasukkan `.env` ke GitHub.

Untuk XAMPP:
1. Aktifkan MySQL.
2. Buka phpMyAdmin.
3. Buat database `kostku`.
4. Pastikan port MySQL sesuai konfigurasi.
5. Jalankan Prisma migration.

## 17.2 Prisma Commands

```bash
npx prisma generate

npx prisma migrate dev --name init

npx prisma db seed

npx prisma studio
```

Jangan menjalankan `prisma db push` sebagai pengganti migration workflow pada proyek production.

---

# 18. DEPLOYMENT ARCHITECTURE

## 18.1 Development

```text
Windows
  |
  |-- Next.js :3000
  |
  |-- MySQL XAMPP :3306
  |
  |-- Prisma
  |
  |-- Local Testing
```

## 18.2 Production

```mermaid
flowchart TB
    USER[Users]
    CDN[CDN / Hosting]
    APP[Next.js Application]
    DB[(Managed MySQL)]
    STORAGE[Private Object Storage]
    CRON[External Scheduler]
    EMAIL[Email Provider]

    USER --> CDN
    CDN --> APP
    APP --> DB
    APP --> STORAGE
    APP --> EMAIL
    CRON --> APP
```

Komponen production:
- Hosting Next.js.
- Managed MySQL.
- Private object storage.
- Email provider.
- Scheduled job provider.
- Domain dan HTTPS.

Database tidak boleh diakses langsung dari browser.

## 18.3 Backup

Rekomendasi:
- Backup database harian.
- Backup file secara berkala.
- Retention backup.
- Uji pemulihan backup.
- Simpan backup terpisah dari server aplikasi.

---

# 19. DEVELOPMENT WORKFLOW

## 19.1 Git Branching

```text
main
  |
  |-- develop
        |
        |-- feature/auth
        |-- feature/property
        |-- feature/room
        |-- feature/booking
        |-- feature/payment
        |-- feature/invoice
        |-- feature/admin
```

Aturan:
- main selalu stabil.
- develop untuk integrasi.
- Feature branch untuk pekerjaan terpisah.
- Pull request sebelum merge.
- Hindari dua agent mengubah file yang sama secara bersamaan.

## 19.2 Coding Standards

- Gunakan TypeScript strict mode.
- Hindari `any`.
- Gunakan Zod untuk validasi.
- Gunakan service layer.
- Gunakan repository/data access layer jika diperlukan.
- Gunakan reusable components.
- Hindari duplikasi business logic.
- Gunakan Prisma transaction.
- Tambahkan test pada business logic kritis.
- Gunakan consistent naming convention.

## 19.3 AI Coding Agent Rules

AI coding agents wajib:

1. Membaca PRD dan TDD sebelum coding.
2. Memahami modul yang sedang dikerjakan.
3. Tidak mengubah business rules tanpa persetujuan.
4. Tidak mengubah schema tanpa migration.
5. Tidak menulis query yang melewati authorization.
6. Tidak membuat dummy success response.
7. Tidak menghapus kode agent lain tanpa review.
8. Menjalankan test setelah perubahan.
9. Melaporkan file yang diubah.
10. Melaporkan asumsi dan risiko yang ditemukan.

Setiap task agent harus mempunyai:
- Objective.
- Scope.
- Files yang boleh diubah.
- Acceptance criteria.
- Testing requirement.

---

# 20. IMPLEMENTATION ROADMAP

## Minggu 1 — Foundation

Target:
- Setup Next.js.
- Setup MySQL.
- Setup Prisma.
- Authentication.
- Role management.
- Database schema.
- Master kecamatan.
- Dashboard layout.

Definition of Done:
- Registrasi bekerja.
- Login bekerja.
- Session bekerja.
- Role protection bekerja.
- Database migration berjalan.

## Minggu 2 — Marketplace

Target:
- Homepage.
- Pencarian.
- Filter.
- Detail properti.
- Peta.
- Favorit.
- CRUD properti.
- CRUD kamar.
- Harga.
- Aturan kost.

Definition of Done:
- Owner dapat membuat properti.
- Tenant dapat mencari kost.
- Informasi properti tampil benar.

## Minggu 3 — Transaction Engine

Target:
- Booking.
- Approval.
- Reservation hold.
- Concurrency control.
- Payment proof.
- Payment verification.
- Lease.
- Invoice.

Definition of Done:
- Booking end-to-end berjalan.
- Tidak ada double booking pada tes concurrency.
- Pembayaran dapat diverifikasi.
- Tagihan dapat dibuat.

## Minggu 4 — Supporting Features

Target:
- Notification.
- Reminder.
- Review.
- Report.
- Admin.
- Audit log.
- Security testing.
- E2E testing.
- Bug fixing.
- Deployment.

Definition of Done:
- Semua role berjalan.
- Seluruh fitur MVP diuji.
- Tidak ada critical security issue yang diketahui.
- Aplikasi siap soft launch.

---

# 21. ENGINEERING DECISION RECORDS

Keputusan teknis yang digunakan:

| ID | Keputusan | Alasan |
|---|---|---|
| ADR-001 | Modular Monolith | Sesuai skala MVP |
| ADR-002 | Next.js App Router | Fullstack React |
| ADR-003 | MySQL | Database yang sudah dipilih |
| ADR-004 | Prisma | ORM dan migration |
| ADR-005 | Better Auth | Email/password dan database session |
| ADR-006 | UUID | Identifier yang tidak mudah ditebak |
| ADR-007 | Room Units | Inventaris fisik kamar |
| ADR-008 | Manual Payment | Tidak memakai payment gateway |
| ADR-009 | Row Locking | Mencegah double booking |
| ADR-010 | Private Object Storage | Melindungi bukti transfer |
| ADR-011 | RBAC | Pembatasan akses |
| ADR-012 | Audit Log | Akuntabilitas aktivitas |

---

# 22. FINAL TECHNICAL ACCEPTANCE CRITERIA

TDD dinyatakan berhasil diimplementasikan apabila:

- [ ] Aplikasi dapat berjalan di environment development.
- [ ] Database MySQL terkoneksi.
- [ ] Prisma migration berhasil.
- [ ] Authentication berjalan.
- [ ] Role-based access berjalan.
- [ ] Pemilik dapat mengelola multi-properti.
- [ ] Penghuni dapat mencari kost.
- [ ] Search filters bekerja.
- [ ] Booking state machine berjalan.
- [ ] Reservation hold berjalan.
- [ ] Concurrent booking test berhasil.
- [ ] Payment proof dapat diunggah dengan aman.
- [ ] Owner dapat memverifikasi pembayaran.
- [ ] Lease dapat dibuat.
- [ ] Invoice dapat dibuat.
- [ ] Notifikasi berjalan.
- [ ] Pengaduan berjalan.
- [ ] Admin hanya memiliki akses yang diizinkan.
- [ ] Audit log tersedia.
- [ ] E2E test lulus.
- [ ] Tidak ada celah otorisasi kritis yang diketahui.

---

# 23. ENGINEERING CONCLUSION

KostKU dibangun menggunakan arsitektur Modular Monolith berbasis Next.js dengan TypeScript, Prisma, dan MySQL.

Arsitektur ini dirancang untuk memberikan fondasi yang sederhana tetapi cukup kuat untuk marketplace kost dengan tiga jenis pengguna.

Fokus engineering utama adalah:

1. Separation of concerns.
2. Secure authentication dan authorization.
3. Data consistency.
4. Inventory locking.
5. Transaction integrity.
6. Privacy by design.
7. Maintainability.
8. Testability.

**Prinsip teknis utama:**

"Setiap transaksi harus konsisten, setiap pengguna hanya boleh mengakses data yang menjadi haknya, dan setiap perubahan penting harus dapat ditelusuri."

**Dokumen:** KostKU Technical Design Document  
**Versi:** 1.0  
**Status:** Engineering Baseline  
**Target:** MVP 4 Minggu
