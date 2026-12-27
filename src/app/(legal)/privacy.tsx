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
    text: 'Anda dapat mengakses, memperbarui, atau menghapus data akun Anda melalui menu Akun & Bantuan.',
  },
  {
    heading: 'Kontak',
    text: 'Untuk pertanyaan tentang data pribadi, hubungi administrator aplikasi.',
  },
];

export default function PrivacyScreen() {
  return <LegalScreen title="Kebijakan Privasi" sections={sections} />;
}
