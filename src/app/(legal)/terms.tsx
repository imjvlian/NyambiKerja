import LegalScreen from '@/components/LegalScreen';

const sections = [
  {
    heading: 'Penerimaan Layanan',
    text: 'Dengan mengakses atau menggunakan Nyambi Kerja, Anda menyatakan bahwa Anda telah membaca, memahami, dan setuju untuk mematuhi syarat dan ketentuan ini.',
  },
  {
    heading: 'Akun pengguna',
    text: 'Nyambi Kerja menyediakan platform untuk mencari pekerjaan, mengelola pekerjaan sampingan, dan mengelola portofolio. Anda bertanggung jawab atas akun yang Anda gunakan dan atas informasi yang Anda masukkan ke aplikasi.',
  },
  {
    heading: 'Kegunaan Layanan',
    text: 'Layanan tersedia untuk penggunaan pribadi. Beberapa fitur memerlukan akun, dan tidak semua fitur tersedia setiap saat.',
  },
  {
    heading: 'Perubahan Syarat',
    text: 'Kami dapat memperbarui syarat ini dari waktu ke waktu. Perubahan akan berlaku secepatnya setelah dipublikasikan di aplikasi, dan penggunaan layanan setelah perubahan berarti Anda menerima syarat baru.',
  },
  {
    heading: 'Kontak',
    text: 'Untuk pertanyaan tentang syarat ini, silakan hubungi administrator aplikasi melalui menu Pusat Bantuan.',
  },
];

export default function TermsScreen() {
  return <LegalScreen title="Syarat & Ketentuan" sections={sections} />;
}
