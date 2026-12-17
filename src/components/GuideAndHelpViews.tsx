import {
  ChevronDown,
  ExternalLink,
  HelpCircle,
  ShieldCheck,
} from 'lucide-react';
import { useState } from 'react';
import { ADMIN_WHATSAPP_NUMBER, buildWhatsAppUrl } from '../utils/format.ts';
import { WhatsAppIcon } from './WhatsAppIcon.tsx';

interface GuideProps {
  onGoToCatalog: () => void;
}

export function HowToOrderView({ onGoToCatalog }: GuideProps) {
  const steps = [
    {
      num: '01.',
      title: 'Pilih Produk Digital',
      desc: 'Telusuri 21 layanan premium di MansyrStoree menggunakan pencarian, filter kategori, atau pengurutan harga.',
    },
    {
      num: '02.',
      title: 'Tentukan Paket & Durasi',
      desc: 'Klik kartu produk untuk membaca info akun, garansi, catatan khusus, lalu pilih jenis paket serta durasi yang diinginkan.',
    },
    {
      num: '03.',
      title: 'Isi Keranjang & Data Pembeli',
      desc: 'Tambahkan satu atau beberapa paket ke keranjang, atur jumlah pembelian, lalu masukkan nama dan nomor WhatsApp aktif Anda.',
    },
    {
      num: '04.',
      title: 'Checkout WhatsApp & Aktivasi',
      desc: 'Tekan tombol Checkout WhatsApp untuk mengirim rincian pesanan otomatis ke Admin MansyrStoree dan selesaikan pembayaran.',
    },
  ];

  const warrantyTerms = [
    {
      title: 'Full Garansi / Fullgar',
      detail: 'Dilindungi garansi penuh selama masa aktif paket sesuai ketentuan produk.',
    },
    {
      title: 'Garansi BF (Backfree)',
      detail: 'Garansi penggantian atau perbaikan apabila akun mengalami kendala backfree selama periode garansi berlaku.',
    },
    {
      title: 'Paket Nogar',
      detail: 'Harga paling hemat tanpa garansi (dijelaskan transparan pada detail paket sebelum Anda memilih).',
    },
    {
      title: 'Akun Seller vs Akun Pembeli',
      detail: 'Produk dengan keterangan Akun dari Seller disiapkan langsung oleh admin, sedangkan Akun dari Pembeli diaktifkan langsung ke email/akun Anda.',
    },
  ];

  return (
    <section className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <span className="inline-block rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-extrabold text-[#111111]">
          Panduan Transaksi
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#111111] dark:text-white sm:text-3xl">
          Cara Order di MansyrStoree
        </h1>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
          Proses pemesanan dirancang cepat, transparan, dan langsung terhubung ke WhatsApp Admin tanpa langkah yang rumit.
        </p>
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        {steps.map((step) => (
          <div
            key={step.num}
            className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824] p-6 transition-colors hover:border-[#1E45FB]"
          >
            <span className="inline-block rounded-lg bg-[#CDF22B] px-2.5 py-1 font-mono text-xs font-extrabold text-[#111111]">
              {step.num}
            </span>
            <h2 className="mt-3 text-base font-extrabold text-[#111111] dark:text-white">{step.title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">{step.desc}</p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-neutral-50 dark:bg-[#141824] p-6 sm:p-8">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="h-5 w-5 text-[#1E45FB] dark:text-[#CDF22B]" />
          <h2 className="text-lg font-extrabold text-[#111111] dark:text-white">Memahami Istilah Akun &amp; Garansi</h2>
        </div>
        <div className="mt-5 grid gap-5 sm:grid-cols-2">
          {warrantyTerms.map((term) => (
            <div key={term.title} className="border-t border-neutral-200 dark:border-neutral-800 pt-4">
              <h3 className="text-sm font-bold text-[#111111] dark:text-white">{term.title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-neutral-600 dark:text-neutral-400">{term.detail}</p>
            </div>
          ))}
        </div>
        <div className="mt-6 border-t border-neutral-200 dark:border-neutral-800 pt-5">
          <button
            type="button"
            onClick={onGoToCatalog}
            className="rounded-xl bg-[#1E45FB] px-5 py-2.5 text-sm font-bold text-white hover:bg-[#1638D6]"
          >
            Mulai Belanja Sekarang
          </button>
        </div>
      </div>
    </section>
  );
}

interface HelpFaqProps {
  adminWhatsapp: string;
}

const FAQ_LIST = [
  {
    q: 'Apakah harga di website sudah final sesuai daftar paket?',
    a: 'Ya, seluruh harga dan rincian paket di MansyrStoree tampil transparan dalam Rupiah (IDR) sesuai paket yang Anda pilih.',
  },
  {
    q: 'Bagaimana cara kerja akun dari seller dan akun dari pembeli?',
    a: 'Untuk produk berlabel Akun dari seller, kami menyiapkan akun siap login. Untuk produk Akun dari pembeli atau Via Invite Email (seperti Canva, Gemini AI, atau YouTube Premium), Anda cukup menyiapkan email/akun Anda saat konfirmasi di WhatsApp.',
  },
  {
    q: 'Apa perbedaan paket Sharing dan Private?',
    a: 'Paket Sharing digunakan bersama sesuai batas aturan profil (misal 1P1U = 1 Profil 1 User), sedangkan Private memberikan akses eksklusif satu akun penuh untuk Anda sendiri.',
  },
  {
    q: 'Bagaimana cara klaim garansi jika terjadi kendala?',
    a: 'Simpan bukti transaksi dan nomor pesanan Anda (format MS-...), lalu hubungi Customer Service WhatsApp kami dengan menyertakan kendala agar segera ditangani sesuai ketentuan garansi paket.',
  },
  {
    q: 'Apakah Meitu VIP+ dan Wink VIP+ bisa digunakan di iPhone / iOS?',
    a: 'Tidak. Sesuai catatan produk, Meitu VIP+ dan Wink VIP+ tidak support iOS.',
  },
];

export function HelpFaqView({ adminWhatsapp }: HelpFaqProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const csUrl = buildWhatsAppUrl(
    adminWhatsapp || ADMIN_WHATSAPP_NUMBER,
    'Halo Admin MansyrStoree, saya membutuhkan bantuan terkait produk digital di website.'
  );

  return (
    <section className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-neutral-200 dark:border-neutral-800 pb-6">
        <span className="inline-block rounded-lg bg-[#CDF22B] px-2.5 py-1 text-xs font-extrabold text-[#111111]">
          Pusat Bantuan
        </span>
        <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-[#111111] dark:text-white sm:text-3xl">
          Pertanyaan Umum (FAQ) &amp; Customer Service
        </h1>
        <p className="mt-2 text-sm text-neutral-600 dark:text-neutral-400">
          Temukan jawaban cepat seputar pemesanan, aktivasi akun, dan klaim garansi di MansyrStoree.
        </p>
      </div>

      <div className="space-y-3">
        {FAQ_LIST.map((item, idx) => {
          const open = openIndex === idx;
          return (
            <div key={item.q} className="rounded-2xl border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-[#141824]">
              <button
                type="button"
                onClick={() => setOpenIndex(open ? null : idx)}
                aria-expanded={open}
                className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left"
              >
                <span className="inline-flex items-center gap-2.5 text-sm font-bold text-[#111111] dark:text-white">
                  <HelpCircle className="h-4 w-4 text-[#1E45FB] dark:text-[#CDF22B] shrink-0" />
                  <span>{item.q}</span>
                </span>
                <ChevronDown
                  className={`h-4 w-4 text-neutral-500 transition-transform duration-150 shrink-0 ${
                    open ? 'rotate-180 text-[#1E45FB] dark:text-[#CDF22B]' : ''
                  }`}
                />
              </button>
              {open && (
                <div className="border-t border-neutral-100 dark:border-neutral-800 px-5 py-4 text-sm leading-relaxed text-neutral-600 dark:text-neutral-300">
                  {item.a}
                </div>
              )}
            </div>
          );
        })}
      </div>

      <div className="flex flex-col gap-4 rounded-2xl border border-[#1E45FB] bg-[#1E45FB] p-6 text-white sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-extrabold text-white">Masih Butuh Bantuan Admin?</h2>
          <p className="mt-1 text-sm text-white/85">
            Hubungi tim Customer Service MansyrStoree melalui WhatsApp untuk konsultasi paket atau klaim garansi.
          </p>
        </div>

        <a
          href={csUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-[#1EBE5D] whitespace-nowrap shrink-0"
        >
          <WhatsAppIcon className="h-4 w-4" />
          <span>Chat Customer Service</span>
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>
    </section>
  );
}
