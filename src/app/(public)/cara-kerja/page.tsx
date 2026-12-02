import Link from "next/link";

import {
  AsideCard,
  CheckList,
  PageSection,
  PublicPage,
  StepList,
} from "@/components/layouts/public-page";
import { publicPageMetadata } from "@/lib/seo";

export const metadata = publicPageMetadata({
  title: "Cara Kerja",
  description:
    "Panduan mencari kost di KostKU: memilih kecamatan, membuka detail, memeriksa kamar dan harga, lalu membandingkan pilihan.",
  path: "/cara-kerja",
});

export default function HowItWorksPage() {
  return (
    <PublicPage
      title="Cara kerja KostKU"
      intro="KostKU membantu Anda menemukan kost berdasarkan lokasi, lalu membaca detail yang menentukan sebelum datang. Berikut alur yang bisa Anda gunakan sekarang."
      aside={
        <AsideCard
          title="Siap mulai?"
          action={{ href: "/search", label: "Cari kost sekarang" }}
        >
          Masukkan nama kost atau pilih kecamatan untuk melihat listing yang
          sudah dipublikasikan.
        </AsideCard>
      }
    >
      <PageSection id="pencari-kost" title="Untuk pencari kost">
        <StepList
          steps={[
            {
              title: "Tentukan wilayah",
              description:
                "Pilih kecamatan di Kota Padang, atau masukkan nama kost dan jalan jika Anda sudah punya kandidat.",
            },
            {
              title: "Buka detail kost",
              description:
                "Halaman detail memuat alamat, tipe kost, fasilitas, aturan, serta daftar kamar yang dicatat pemilik.",
            },
            {
              title: "Periksa kamar dan harga",
              description:
                "Lihat harga untuk setiap durasi sewa dan nominal DP. Harga yang berbeda untuk durasi berbeda akan ditampilkan terpisah.",
            },
            {
              title: "Bandingkan pilihan",
              description:
                "Bandingkan lokasi, fasilitas, aturan, dan total biaya awal sebelum memilih. Catat informasi yang belum tercantum untuk dikonfirmasi.",
            },
          ]}
        />
      </PageSection>

      <PageSection id="periksa" title="Yang perlu diperiksa sebelum memilih">
        <CheckList
          items={[
            "Alamat dan kecamatan, termasuk jarak ke tempat aktivitas Anda.",
            "Harga per durasi sewa, bukan hanya harga bulan pertama.",
            "Nominal DP dan kapan pembayaran berikutnya jatuh tempo.",
            "Fasilitas yang termasuk dan yang dikenakan biaya tambahan.",
            "Aturan tamu, jam malam, kebersihan, dan penggunaan dapur.",
          ]}
        />
      </PageSection>

      <PageSection id="pemilik" title="Untuk pemilik kost">
        <p>
          Akun pemilik sudah bisa dibuat melalui halaman pendaftaran. Saat ini
          pengelolaan properti dari dashboard masih dalam pengembangan, jadi
          listing belum bisa ditambahkan sendiri lewat antarmuka.
        </p>
        <p>
          Jika Anda ingin menyiapkan akun lebih awal, buat akun pemilik dengan
          alamat email aktif. Kami akan memperbarui halaman ini ketika formulir
          properti sudah tersedia.
        </p>
        <Link
          href="/register"
          className="inline-flex text-sm font-medium text-terra-text underline underline-offset-4"
        >
          Buat akun pemilik
        </Link>
      </PageSection>

      <PageSection id="batasan" title="Fitur yang belum tersedia">
        <p>
          KostKU belum menyediakan booking, pembayaran, atau pesan langsung di
          dalam situs. Halaman detail saat ini berfungsi sebagai katalog untuk
          membantu Anda memeriksa informasi dan membandingkan pilihan.
        </p>
      </PageSection>
    </PublicPage>
  );
}
