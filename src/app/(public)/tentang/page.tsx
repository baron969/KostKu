import Link from "next/link";

import {
  AsideCard,
  CheckList,
  PageSection,
  PublicPage,
} from "@/components/layouts/public-page";
import { publicPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = publicPageMetadata({
  title: "Tentang KostKU",
  description:
    "KostKU adalah katalog kost untuk Kota Padang yang menampilkan lokasi, harga kamar, fasilitas, dan aturan dari pemilik kost.",
  path: "/tentang",
  absoluteTitle: true,
});

export default function AboutPage() {
  return (
    <PublicPage
      title="Tentang KostKU"
      intro="KostKU adalah katalog kost untuk Kota Padang. Kami mengumpulkan informasi yang biasanya tersebar di banyak tempat — lokasi, harga, fasilitas, dan aturan — ke dalam satu halaman yang bisa dibandingkan."
      aside={
        <AsideCard
          title="Mulai mencari"
          action={{ href: "/search", label: "Cari kost di Padang" }}
        >
          Pilih kecamatan, lalu buka detail kost yang ingin Anda periksa.
        </AsideCard>
      }
    >
      <PageSection id="apa-itu" title="Apa yang kami kerjakan">
        <p>
          KostKU menghubungkan pencari kost dengan pemilik kost di Kota Padang
          melalui listing yang terstruktur. Setiap listing mencatat alamat,
          kecamatan, tipe kost, fasilitas, aturan, serta tipe kamar dan harga
          sewa yang tersedia.
        </p>
        <p>
          Kami tidak menampilkan harga atau fasilitas yang tidak dicatat
          pemilik. Jika sebuah informasi belum tersedia, halaman detail akan
          mengatakannya secara terbuka.
        </p>
      </PageSection>

      <PageSection id="mengapa" title="Mengapa kami membuatnya">
        <p>
          Mencari kost sering berarti membuka banyak pesan, poster, dan unggahan
          media sosial yang formatnya berbeda-beda. Informasi penting seperti
          harga per durasi, DP, aturan tamu, atau fasilitas bersama mudah
          terlewat.
        </p>
        <p>
          KostKU mencoba membuat proses itu lebih tenang: satu format untuk
          semua listing, pencarian berdasarkan kecamatan, dan halaman detail
          yang bisa dibaca sebelum Anda datang.
        </p>
      </PageSection>

      <PageSection id="sekarang" title="Yang bisa Anda lakukan sekarang">
        <CheckList
          items={[
            "Mencari kost berdasarkan kecamatan atau kata kunci nama jalan.",
            "Melihat detail kost, termasuk fasilitas, aturan, dan daftar kamar.",
            "Membandingkan harga tiap durasi sewa serta nominal DP.",
            "Membuat akun pencari kost atau akun pemilik kost.",
          ]}
        />
      </PageSection>

      <PageSection id="prinsip" title="Prinsip kami">
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="rounded-lg border border-border bg-surface p-4">
            <h3 className="text-sm font-semibold text-foreground">
              Fokus di Padang
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Kami memulai dari 11 kecamatan di Kota Padang agar pencarian
              tetap relevan dan tidak melebar ke kota lain.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-4">
            <h3 className="text-sm font-semibold text-foreground">
              Data dari pemilik
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Listing dikelola oleh akun pemilik kost. Informasi yang belum
              dicatat tidak kami lengkapi dengan tebakan.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-4">
            <h3 className="text-sm font-semibold text-foreground">
              Bahasa yang jelas
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Kami menyebut harga, DP, dan aturan apa adanya supaya Anda bisa
              menilai kesesuaiannya.
            </p>
          </div>
          <div className="rounded-lg border border-border bg-surface p-4">
            <h3 className="text-sm font-semibold text-foreground">
              Tidak mengklaim lebih
            </h3>
            <p className="mt-1 text-sm text-muted-foreground">
              Fitur yang belum aktif tidak kami tampilkan sebagai fitur yang
              sudah bisa dipakai.
            </p>
          </div>
        </div>
      </PageSection>

      <PageSection id="keterbatasan" title="Keterbatasan saat ini">
        <p>
          KostKU masih berada pada tahap awal. Katalog hanya memuat kost yang
          sudah dipublikasikan pemilik, dan fitur booking, pembayaran, serta
          pesan langsung belum tersedia. Kami mencantumkan batasan ini agar
          Anda tidak mengharapkan alur yang belum ada.
        </p>
        <p>
          Untuk pertanyaan umum, gunakan halaman{" "}
          <Link
            href="/kontak"
            className="font-medium text-terra-text underline underline-offset-4"
          >
            Kontak
          </Link>
          . Untuk mengetahui alur pencarian, buka{" "}
          <Link
            href="/cara-kerja"
            className="font-medium text-terra-text underline underline-offset-4"
          >
            Cara Kerja
          </Link>
          .
        </p>
      </PageSection>

      <p className="text-xs text-muted-foreground">
        {SITE.name} dikelola untuk {SITE.city}, {SITE.region}.
      </p>
    </PublicPage>
  );
}
