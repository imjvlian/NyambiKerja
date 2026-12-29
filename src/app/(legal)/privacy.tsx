import LegalScreen from '@/components/LegalScreen';

const sections = [
  {
    heading: 'Akun dan profil',
    text: 'Nyambi Kerja menggunakan nama, email, nomor HP, dan peran untuk mengelola akun. Supabase menangani autentikasi dan penyimpanan data. Brevo mengirim kode verifikasi dan pemulihan ke email Anda.',
  },
  {
    heading: 'Informasi publik',
    text: 'Foto profil, logo perusahaan, dan gambar portofolio di Cloudinary dapat diakses oleh siapa pun yang memiliki tautannya. PDF portofolio disimpan secara privat di Supabase. Hindari menampilkan dokumen rahasia dalam gambar publik.',
  },
  {
    heading: 'Lamaran dan CV',
    text: 'Perusahaan tujuan menerima nama, email, keahlian, dan surat lamaran Anda. Jika Anda melampirkan CV, perusahaan juga menerima salinannya. Mengganti CV di profil tidak mengubah salinan yang sudah dikirim.',
  },
  {
    heading: 'Pesan, proyek, dan tugas',
    text: 'Supabase menyimpan percakapan dan perkembangan proyek untuk pihak yang terlibat. Bukti tugas disimpan secara privat di Cloudinary agar perusahaan pemberi tugas dapat memeriksanya. Admin meninjau laporan yang Anda kirim.',
  },
  {
    heading: 'Lokasi dan notifikasi',
    text: 'Dengan izin Anda, aplikasi menggunakan lokasi perangkat untuk mencari pekerjaan di sekitar Anda. Pencarian dan preferensi notifikasi tersimpan di perangkat. Anda dapat mengubah izin melalui pengaturan perangkat.',
  },
  {
    heading: 'Data di perangkat',
    text: 'Draf pesan, surat lamaran, lowongan tersimpan, dan penilaian lokal dapat tetap ada setelah Anda keluar. Aplikasi membuat salinan sementara saat membuka PDF. Jika memakai perangkat bersama, keluar dari akun setelah selesai.',
  },
  {
    heading: 'Iklan uji dan poin',
    text: 'Saat Anda memilih iklan uji atau membuka privasi iklan, Google Mobile Ads dapat memproses informasi perangkat, jaringan, dan interaksi iklan. Kami meminta iklan nonpersonal. Pilihan privasi tersedia di bagian Tema CV. Poin serta kredit simulasi disimpan per akun di perangkat dan dapat hilang jika data aplikasi dihapus.',
  },
  {
    heading: 'Dompet simulasi',
    text: 'Midtrans Sandbox menerima nomor pesanan dan nominal isi saldo. Supabase menyimpan riwayat transaksi. Admin dapat melihat nominal dan tujuan tersamarkan saat meninjau penarikan. Gunakan data uji.',
  },
  {
    heading: 'Perubahan dan penghapusan',
    text: 'Perbarui profil di aplikasi. Untuk mengajukan penghapusan, buka Pengaturan lalu pilih Hapus akun atau Penghapusan akun. Anda dapat membatalkan selama menunggu tinjauan. Setelah disetujui, penghapusan diproses terpisah. Salinan yang diunduh dapat tetap ada di perangkat penerima.',
  },
];

export default function PrivacyScreen() {
  return <LegalScreen document="privacy" sections={sections} />;
}
