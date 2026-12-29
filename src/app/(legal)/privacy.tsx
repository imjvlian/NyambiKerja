import LegalScreen from '@/components/LegalScreen';

const sections = [
  {
    heading: 'Data yang Kami Kumpulkan',
    text: 'Nama, email, nomor HP, foto profil, keahlian, portofolio, serta data aktivitas aplikasi seperti lamaran, penyediaan kerja, dan penyimpanan kerja.',
  },
  {
    heading: 'Penggunaan Data',
    text: 'Data digunakan untuk menampilkan profil, mencocokkan Anda dengan pekerjaan, mengirim notifikasi penting, dan menjaga keamanan akun.',
  },
  {
    heading: 'Penyimpanan Data',
    text: 'Data disimpan pada akun Anda dan di perangkat sebagai preferensi lokal.',
  },
  {
    heading: 'Hak Anda',
    text: 'Perbarui data melalui Profil. Untuk mengajukan penghapusan akun, buka Pengaturan lalu pilih Hapus akun. Anda dapat membatalkan selama menunggu persetujuan admin.',
  },
  {
    heading: 'Kontak',
    text: 'Untuk pertanyaan tentang data pribadi, hubungi administrator aplikasi.',
  },
];

export default function PrivacyScreen() {
  return <LegalScreen document="privacy" sections={sections} />;
}
