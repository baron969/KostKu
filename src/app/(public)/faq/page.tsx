import Link from "next/link";
import { Plus } from "lucide-react";

import {
  AsideCard,
  PageSection,
  PublicPage,
} from "@/components/layouts/public-page";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "Pertanyaan Umum",
  description:
    "Pertanyaan umum tentang KostKU: cakupan katalog, harga, akun pemilik, booking, keamanan data, dan pelaporan informasi.",
  path: "/faq",
});

const FAQS = [
  {
    question: "Apakah KostKU gratis?",
    answer:
      "Ya. Mencari kost dan membuat akun tidak dikenakan biaya. KostKU belum memproses pembayaran sewa di dalam situs.",
  },
  {
    question: "Apakah semua kost di Padang ada di KostKU?",
    answer:
      "Tidak. Katalog hanya memuat kost yang sudah dipublikasikan oleh pemilik yang terdaftar. Jika sebuah kost belum ada, berarti pemiliknya belum menambahkan listing.",
  },
  {
    question: "Bagaimana cara mencari kost berdasarkan kecamatan?",
    answer:
      "Gunakan formulir di halaman utama atau halaman Cari Kost. Pilih kecamatan, lalu tekan tombol pencarian. Anda juga bisa menambahkan kata kunci nama kost atau jalan.",
  },
  {
    question: "Apakah harga sudah termasuk listrik dan air?",
    answer:
      "Belum tentu. Harga yang ditampilkan adalah harga sewa yang dicatat pemilik. Fasilitas dan biaya tambahan perlu diperiksa pada deskripsi dan aturan kost. Jika belum tercantum, konfirmasikan sebelum menyewa.",
  },
  {
    question: "Apakah saya bisa booking atau membayar lewat KostKU?",
    answer:
      "Belum. Saat ini KostKU adalah katalog dan halaman detail. Fitur booking dan pembayaran belum aktif, dan kami tidak menampilkan tombol yang belum berfungsi.",
  },
  {
    question: "Bagaimana cara mendaftar sebagai pemilik kost?",
    answer:
      "Buat akun melalui halaman Daftar dan pilih peran Pemilik Kost. Pengelolaan properti dari dashboard masih dalam pengembangan, sehingga formulir listing belum tersedia.",
  },
  {
    question: "Apakah data saya aman?",
    answer:
      "Kata sandi disimpan sebagai hash, bukan teks biasa. Sesi login menggunakan cookie HttpOnly dengan SameSite Lax. Rincian data yang kami simpan ada di Kebijakan Privasi.",
  },
  {
    question: "Bagaimana melaporkan informasi kost yang tidak sesuai?",
    answer:
      "Kirim detail melalui halaman Kontak. Sertakan tautan halaman kost, nama kost, dan bagian informasi yang perlu diperbaiki agar kami bisa meninjaunya.",
  },
  {
    question: "Apakah KostKU tersedia di kota lain?",
    answer:
      "Belum. KostKU saat ini fokus pada 11 kecamatan di Kota Padang, Sumatera Barat.",
  },
  {
    question: "Bagaimana cara menghapus akun?",
    answer:
      "Hubungi kami melalui halaman Kontak dengan menyertakan email terdaftar. Kami akan memproses permintaan penghapusan sesuai ketentuan yang berlaku.",
  },
];

export default function FaqPage() {
  return (
    <PublicPage
      title="Pertanyaan umum"
      intro="Jawaban singkat tentang cara kerja KostKU, cakupan katalog, dan fitur yang tersedia saat ini."
      aside={
        <AsideCard
          title="Belum menemukan jawaban?"
          action={{ href: "/kontak", label: "Hubungi KostKU" }}
        >
          Kirim pertanyaan dengan menyertakan tautan halaman yang Anda maksud.
        </AsideCard>
      }
    >
      <div className="divide-y divide-border rounded-lg border border-border bg-surface">
        {FAQS.map((item) => (
          <details key={item.question} className="group">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 px-4 py-4 text-sm font-medium text-foreground transition-colors hover:bg-accent/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset [&::-webkit-details-marker]:hidden">
              {item.question}
              <Plus
                className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-open:rotate-45"
                aria-hidden="true"
              />
            </summary>
            <div className="px-4 pb-4 text-sm leading-relaxed text-muted-foreground">
              {item.answer}
            </div>
          </details>
        ))}
      </div>

      <PageSection id="lainnya" title="Tautan lain">
        <p>
          Baca{" "}
          <Link
            href="/cara-kerja"
            className="font-medium text-terra-text underline underline-offset-4"
          >
            cara kerja
          </Link>{" "}
          untuk alur pencarian, atau{" "}
          <Link
            href="/kebijakan-privasi"
            className="font-medium text-terra-text underline underline-offset-4"
          >
            kebijakan privasi
          </Link>{" "}
          untuk rincian data yang kami simpan.
        </p>
      </PageSection>
    </PublicPage>
  );
}
