export const supportEmail = 'help@nyambikerja.my.id';
export const sections = [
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
    text: 'Dengan izin Anda, aplikasi memakai lokasi untuk mencari pekerjaan di sekitar Anda. Pencarian tersimpan di perangkat. Untuk notifikasi Android, Supabase menyimpan token perangkat, sesi akun dan kategori yang dipilih. Token dihapus saat sesi berakhir di server atau setelah 30 hari tanpa pembaruan. Riwayat pengiriman disimpan hingga 24 jam. Expo dan Firebase Cloud Messaging memproses token, pengenal penerima dan pemberitahuan umum tanpa isi chat. Anda dapat mengubah kategori di aplikasi dan izin di pengaturan perangkat.',
  },
  {
    heading: 'Masukan selama uji internal',
    text: 'Aplikasi menyiapkan draf laporan berisi versi, kategori, halaman, dan keterangan Anda. Anda menentukan apakah laporan dikirim. Jika dikirim melalui email, tim bantuan menerima alamat pengirim dan isi laporan untuk menindaklanjuti masalah. Jangan sertakan sandi, OTP, atau dokumen pribadi.',
  },
  {
    heading: 'Data di perangkat',
    text: 'Draf pesan, surat lamaran, lowongan tersimpan, dan penilaian lokal dapat tetap ada setelah Anda keluar. Aplikasi membuat salinan sementara saat membuka PDF. Jika memakai perangkat bersama, keluar dari akun setelah selesai.',
  },
  {
    heading: 'Iklan uji dan poin',
    text: 'Saat Anda memilih iklan uji atau membuka privasi iklan, Google Mobile Ads dapat memproses informasi perangkat, jaringan, dan interaksi iklan. Kami meminta iklan nonpersonal. Pilihan privasi tersedia di bagian Tema CV. Supabase menyimpan riwayat poin, kredit CV dan penukaran Boost per akun. Saldo promo lama di perangkat disinkronkan satu kali.',
  },
  {
    heading: 'Dompet simulasi',
    text: 'Midtrans Sandbox menerima nomor pesanan dan nominal isi saldo. Supabase menyimpan riwayat transaksi. Brevo memproses alamat email terverifikasi, jenis transaksi, nominal, waktu, status, dan nomor bukti untuk mengirim bukti transaksi. Admin dapat melihat nominal dan tujuan tersamarkan saat meninjau penarikan. Gunakan data uji.',
  },
  {
    heading: 'Perubahan dan penghapusan',
    text: 'Perbarui profil di aplikasi. Untuk mengajukan penghapusan, buka Pengaturan lalu pilih Hapus akun atau Penghapusan akun. Anda dapat membatalkan selama menunggu tinjauan. Setelah disetujui, penghapusan diproses terpisah. Salinan yang diunduh dapat tetap ada di perangkat penerima.',
  },
  {
    heading: 'Kontak bantuan',
    text: 'Untuk bantuan akun, laporan bug, atau pertanyaan privasi, hubungi ' + supportEmail + '.',
  },
];
