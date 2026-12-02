import Link from "next/link";

import {
  AsideCard,
  PageSection,
  PublicPage,
} from "@/components/layouts/public-page";
import { publicPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = publicPageMetadata({
  title: "Kebijakan Privasi",
  description:
    "Kebijakan privasi KostKU: data yang dikumpulkan, cara penggunaannya, keamanan sesi, dan hak pengguna.",
  path: "/kebijakan-privasi",
});

export default function PrivacyPage() {
  return (
    <PublicPage
      title="Kebijakan privasi"
      intro="Halaman ini menjelaskan data apa yang dicatat KostKU, mengapa data itu diperlukan, dan pilihan yang tersedia untuk Anda."
      meta="Berlaku sejak 1 Desember 2026"
      aside={
        <AsideCard
          title="Pertanyaan tentang data"
          action={{ href: "/kontak", label: "Hubungi KostKU" }}
        >
          Sertakan email terdaftar jika pertanyaan Anda terkait akun.
        </AsideCard>
      }
    >
      <PageSection id="data" title="Data yang kami kumpulkan">
        <p>
          Saat Anda membuat akun, kami mencatat nama, alamat email, peran akun,
          dan kata sandi. Nomor telepon, foto profil, alamat, dan tanggal lahir
          hanya disimpan jika Anda mengisinya. Untuk akun pemilik, kami juga
          menyimpan data properti yang Anda tambahkan, termasuk alamat, kamar,
          harga, fasilitas, dan aturan.
        </p>
        <p>
          Saat Anda masuk, sistem autentikasi mencatat informasi sesi seperti
          waktu kedaluwarsa, alamat IP, dan user agent perangkat. Informasi ini
          digunakan untuk menjaga sesi dan mendeteksi penyalahgunaan akun.
        </p>
      </PageSection>

      <PageSection id="penggunaan" title="Cara kami menggunakan data">
        <p>
          Data digunakan untuk membuat dan mengamankan akun, menampilkan
          listing kost, memproses permintaan dukungan, serta menjaga
          kelangsungan layanan. Kami tidak menjual data pribadi dan tidak
          memasang iklan pihak ketiga di situs ini.
        </p>
      </PageSection>

      <PageSection id="keamanan" title="Penyimpanan dan keamanan">
        <p>
          Kata sandi disimpan dalam bentuk hash, bukan teks biasa. Sesi login
          menggunakan cookie yang bersifat HttpOnly dan SameSite Lax, dengan
          masa berlaku hingga tujuh hari. Koneksi ke situs menggunakan HTTPS
          pada lingkungan produksi.
        </p>
        <p>
          Tidak ada sistem yang sepenuhnya bebas risiko. Jika Anda menemukan
          celah keamanan atau aktivitas mencurigakan, hubungi kami melalui
          halaman Kontak.
        </p>
      </PageSection>

      <PageSection id="berbagi" title="Berbagi data">
        <p>
          Kami dapat membagikan data kepada penyedia infrastruktur yang
          diperlukan untuk menjalankan situs, seperti penyedia hosting dan basis
          data. Mereka hanya memproses data sesuai kebutuhan layanan. Kami juga
          dapat mengungkapkan data jika diwajibkan oleh hukum yang berlaku.
        </p>
      </PageSection>

      <PageSection id="hak" title="Hak Anda">
        <p>
          Anda dapat meminta akses, koreksi, atau penghapusan data akun dengan
          menghubungi kami melalui email terdaftar. Permintaan penghapusan
          dapat dibatasi jika data masih diperlukan untuk kewajiban hukum atau
          penyelesaian sengketa.
        </p>
      </PageSection>

      <PageSection id="cookie" title="Cookie">
        <p>
          KostKU menggunakan cookie untuk menjaga sesi login. Cookie sesi
          bersifat HttpOnly dan SameSite Lax. Kami tidak menggunakan cookie
          iklan atau pelacakan lintas situs. Menonaktifkan cookie sesi akan
          membuat Anda tidak bisa masuk ke akun.
        </p>
      </PageSection>

      <PageSection id="anak" title="Pengguna di bawah umur">
        <p>
          Layanan ini ditujukan untuk pengguna berusia 18 tahun ke atas. Jika
          Anda mengetahui adanya akun yang dibuat oleh anak di bawah umur,
          hubungi kami agar dapat ditinjau.
        </p>
      </PageSection>

      <PageSection id="perubahan" title="Perubahan kebijakan">
        <p>
          Kami dapat memperbarui kebijakan ini ketika fitur atau kewajiban
          hukum berubah. Versi terbaru akan selalu tersedia di halaman ini
          dengan tanggal berlaku yang diperbarui.
        </p>
      </PageSection>

      <PageSection id="kontak" title="Kontak">
        <p>
          Pertanyaan tentang kebijakan ini dapat dikirim ke{" "}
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
