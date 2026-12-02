import Link from "next/link";

import {
  AsideCard,
  PageSection,
  PublicPage,
} from "@/components/layouts/public-page";
import { publicPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = publicPageMetadata({
  title: "Syarat & Ketentuan",
  description:
    "Syarat dan ketentuan penggunaan KostKU, termasuk batasan layanan katalog, tanggung jawab akun, dan konten listing.",
  path: "/syarat-ketentuan",
});

export default function TermsPage() {
  return (
    <PublicPage
      title="Syarat & ketentuan"
      intro="Dengan menggunakan KostKU, Anda menyetujui ketentuan berikut. Bacalah sebelum membuat akun atau menggunakan informasi pada listing."
      meta="Berlaku sejak 1 Desember 2026"
      aside={
        <AsideCard
          title="Butuh klarifikasi?"
          action={{ href: "/kontak", label: "Hubungi KostKU" }}
        >
          Sertakan halaman atau ketentuan yang ingin Anda tanyakan.
        </AsideCard>
      }
    >
      <PageSection id="layanan" title="Layanan yang disediakan">
        <p>
          KostKU adalah katalog kost untuk Kota Padang. Kami menampilkan
          informasi listing yang dicatat pemilik, menyediakan pencarian
          berdasarkan kecamatan atau kata kunci, dan memungkinkan pembuatan
          akun pencari kost maupun pemilik kost.
        </p>
        <p>
          Fitur booking, pembayaran, dan pesan langsung belum tersedia. KostKU
          tidak memproses pembayaran sewa dan tidak menjadi pihak dalam
          perjanjian sewa antara pencari kost dan pemilik.
        </p>
      </PageSection>

      <PageSection id="akun" title="Akun dan tanggung jawab pengguna">
        <p>
          Anda bertanggung jawab menjaga kerahasiaan kata sandi dan seluruh
          aktivitas yang terjadi melalui akun Anda. Gunakan alamat email yang
          aktif dan informasi yang benar. Beri tahu kami segera jika Anda
          menduga akun disalahgunakan.
        </p>
        <p>
          Anda tidak boleh menggunakan layanan untuk menyebarkan informasi
          palsu, menipu, mengganggu pengguna lain, mengakses data secara tidak
          sah, atau melanggar hukum yang berlaku.
        </p>
      </PageSection>

      <PageSection id="listing" title="Informasi pada listing">
        <p>
          Informasi kost disediakan oleh pemilik. KostKU tidak menjamin bahwa
          harga, ketersediaan kamar, fasilitas, atau aturan selalu terbaru.
          Konfirmasikan detail penting sebelum menyewa.
        </p>
        <p>
          Pemilik bertanggung jawab atas kebenaran data properti yang
          ditambahkan dan wajib memperbarui informasi yang berubah. KostKU
          dapat meninjau, menyembunyikan, atau menghapus listing yang
          dilaporkan tidak sesuai.
        </p>
      </PageSection>

      <PageSection id="kekayaan-intelektual" title="Kekayaan intelektual">
        <p>
          Nama, tampilan, dan materi KostKU dilindungi oleh ketentuan yang
          berlaku. Anda tidak boleh menyalin atau menggunakan materi situs
          untuk kepentingan komersial tanpa izin, kecuali konten listing yang
          memang disediakan untuk dilihat.
        </p>
      </PageSection>

      <PageSection id="batasan" title="Batasan tanggung jawab">
        <p>
          Layanan disediakan sebagaimana adanya. Sejauh diizinkan oleh hukum,
          KostKU tidak bertanggung jawab atas kerugian yang timbul dari
          keputusan menyewa, ketidaksesuaian informasi listing, atau gangguan
          layanan di luar kendali kami.
        </p>
      </PageSection>

      <PageSection id="perubahan" title="Perubahan ketentuan">
        <p>
          Kami dapat memperbarui ketentuan ini seiring perubahan layanan atau
          kewajiban hukum. Versi terbaru akan tersedia di halaman ini dengan
          tanggal berlaku yang diperbarui. Penggunaan layanan setelah
          pembaruan berarti Anda menyetujui ketentuan yang berlaku.
        </p>
      </PageSection>

      <PageSection id="hukum" title="Hukum yang berlaku">
        <p>
          Ketentuan ini diatur oleh hukum Republik Indonesia. Sengketa akan
          diselesaikan melalui musyawarah terlebih dahulu, dan jika diperlukan
          melalui forum yang berwenang di Indonesia.
        </p>
      </PageSection>

      <PageSection id="kontak" title="Kontak">
        <p>
          Pertanyaan tentang ketentuan ini dapat dikirim ke{" "}
          <a
            href={`mailto:${SITE.contactEmail}`}
            className="font-medium text-terra-text underline underline-offset-4"
          >
            {SITE.contactEmail}
          </a>{" "}
          atau melalui{" "}
          <Link
            href="/kontak"
            className="font-medium text-terra-text underline underline-offset-4"
          >
            halaman Kontak
          </Link>
          .
        </p>
      </PageSection>
    </PublicPage>
  );
}
