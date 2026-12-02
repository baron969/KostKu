import Link from "next/link";
import { Mail, MapPin, MessageSquare } from "lucide-react";

import {
  AsideCard,
  CheckList,
  PageSection,
  PublicPage,
} from "@/components/layouts/public-page";
import { publicPageMetadata } from "@/lib/seo";
import { SITE } from "@/lib/site";

export const metadata = publicPageMetadata({
  title: "Kontak",
  description:
    "Hubungi KostKU untuk pertanyaan umum, laporan informasi listing, atau permintaan terkait akun.",
  path: "/kontak",
});

export default function ContactPage() {
  return (
    <PublicPage
      title="Hubungi KostKU"
      intro="Gunakan halaman ini untuk pertanyaan umum, laporan informasi yang tidak sesuai, atau permintaan terkait akun Anda."
      aside={
        <AsideCard
          title="Mungkin sudah ada jawabannya"
          action={{ href: "/faq", label: "Baca pertanyaan umum" }}
        >
          Pertanyaan tentang cakupan katalog, harga, dan akun pemilik dijawab
          di halaman FAQ.
        </AsideCard>
      }
    >
      <div className="grid gap-3 sm:grid-cols-3">
        <div className="rounded-lg border border-border bg-surface p-4">
          <Mail
            className="size-5 text-primary"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-foreground">Email</p>
          <a
            href={`mailto:${SITE.contactEmail}`}
            className="mt-1 block text-sm text-terra-text underline underline-offset-4"
          >
            {SITE.contactEmail}
          </a>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <MessageSquare
            className="size-5 text-primary"
            aria-hidden="true"
          />
          <p className="mt-3 text-sm font-semibold text-foreground">
            Waktu respons
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Pada hari kerja. Waktu balasan bergantung pada volume pesan.
          </p>
        </div>

        <div className="rounded-lg border border-border bg-surface p-4">
          <MapPin className="size-5 text-primary" aria-hidden="true" />
          <p className="mt-3 text-sm font-semibold text-foreground">Lokasi</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {SITE.city}, {SITE.region}
          </p>
        </div>
      </div>

      <PageSection id="detail" title="Agar pesan cepat ditindaklanjuti">
        <CheckList
          items={[
            "Untuk laporan listing: sertakan tautan halaman kost, nama kost, dan bagian yang perlu diperbaiki.",
            "Untuk masalah akun: sertakan email terdaftar. Jangan pernah mengirim kata sandi.",
            "Untuk pertanyaan umum: tuliskan kecamatan atau halaman yang Anda maksud.",
            "Untuk permintaan penghapusan akun: gunakan email yang terdaftar agar kami dapat memverifikasi kepemilikan.",
          ]}
        />
      </PageSection>

      <PageSection id="belum-tersedia" title="Kanal yang belum tersedia">
        <p>
          KostKU belum menyediakan nomor telepon, chat langsung, atau pesan
          antara pencari kost dan pemilik di dalam situs. Halaman detail saat
          ini berfungsi sebagai katalog informasi, bukan kanal transaksi.
        </p>
        <p>
          Jika Anda menemukan informasi yang tidak sesuai, gunakan email di
          atas. Kami akan meninjau laporan berdasarkan data yang tercatat pada
          listing.
        </p>
      </PageSection>

      <p className="text-sm text-muted-foreground">
        Sebelum mengirim pesan, Anda juga bisa membaca{" "}
        <Link
          href="/syarat-ketentuan"
          className="font-medium text-terra-text underline underline-offset-4"
        >
          syarat & ketentuan
        </Link>{" "}
        dan{" "}
        <Link
          href="/kebijakan-privasi"
          className="font-medium text-terra-text underline underline-offset-4"
        >
          kebijakan privasi
        </Link>
        .
      </p>
    </PublicPage>
  );
}
