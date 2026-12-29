# Uji internal Nyambi Kerja Android

Gunakan APK preview yang disetujui koordinator. Catat versi, kode build, versi Android, tema dan waktu WIB. Setiap baris di bawah adalah skenario yang perlu dijalankan di HP. Tes otomatis tidak menggantikan hasil ini.

## Persiapan

Gunakan **Nyambi Kerja 1.0.0 Alpha 02** dengan package Android `com.devbyjvlian.nyambikerja`. Pasang sebagai pembaruan tanpa menghapus data. APK lama berlabel Dev menyimpan sesi dan data lokal terpisah. Pastikan Pengaturan dan draf laporan memuat Alpha 02. Tautan APK hanya untuk tim. Pendaftaran tetap terbuka.

### Fokus Alpha 02

- Buka Dompet dan pilih transaksi simulasi. Periksa nomor bukti, cetak atau simpan PDF lalu cocokkan nominal, status, dan waktu WIB. Saat saldo disembunyikan, tombol cetak harus hilang.
- Transaksi baru mengirim bukti ke email terverifikasi. Gunakan akun uji tim. Cocokkan nomor bukti dari noreply@nyambikerja.my.id dengan Dompet. Pesanan isi saldo yang gagal atau menunggu tidak menghasilkan bukti. Jangan meneruskan email atau PDF ke grup.

- Gunakan akun uji terpisah. P1 dan P2 adalah pekerja, E1 dan E2 pemberi kerja, A admin. Buka P1 dan E1 bersamaan di dua HP tim. Jika hanya ada satu HP, tandai uji simultan sebagai tertunda.
- Awali judul data dengan kode sesi, misalnya B01. Gunakan contoh gambar dan PDF buatan tim tanpa data pribadi. Jangan unggah identitas atau dokumen asli.
- Koordinator memastikan database khusus uji, Midtrans Sandbox, iklan demo, dan penarikan simulasi aktif. Hentikan skenario jika halaman mengarah ke transaksi nyata, tayangan iklan produksi, atau data pengguna di luar tim. Jangan membayar dari aplikasi bank.
- Catat saldo, transaksi, poin serta kredit awal masing-masing akun. Siapkan P1 tanpa Boost aktif, email terverifikasi, profil minimal 80% dan portofolio valid. Gunakan akun baru jika ingin mengukur poin dari nol.

## 10.4 Fitur antar akun

| ID | Tindakan | Hasil yang diperiksa |
| --- | --- | --- |
| A1 | E1 menerbitkan lowongan. P1 dan P2 melamar dengan CV contoh. E1 membuka kedua lamaran. | Setiap pekerja melihat lamarannya sendiri. E1 dapat membuka CV terkait. E2 tidak melihat pelamar atau dokumen E1. |
| A2 | E1 mengundang P1 wawancara. P1 menerima. E1 menerima P1 dan menolak P2. Buka ulang Lamaran. | Jadwal kedua pihak sama. Status akhir tiap pekerja sesuai keputusan E1 dan bertahan setelah aplikasi dibuka ulang. |
| A3 | P1 dan E1 bertukar pesan bertanda urut. Matikan internet P1, kirim pesan dari E1, lalu sambungkan P1. | Catat waktu sinkronisasi. Pesan muncul sekali dan berurutan. Status baca berubah saat dibuka. Ganti ke P2 dan pastikan percakapan P1 tidak muncul. |
| A4 | E1 menerbitkan tugas berkuota satu. P1 dan P2 mencoba mengambil bersamaan. Pemenang mengirim gambar bukti. E1 membuka Dompet → Verifikasi bukti tugas dan menolak bukti. | Hanya satu klaim aktif. E2 dan pekerja lain tidak melihat bukti. Penolakan mengembalikan kuota dan tidak mengubah saldo. |
| A5 | Pekerja lain mengambil tugas A4, mengirim bukti baru, lalu E1 menyetujui. Muat ulang kedua dompet dua kali. | Catat imbalan R. Saldo E1 turun R, saldo pekerja naik R, masing-masing tepat satu transaksi. Bukti keluar dari antrean dan kuota tetap habis. |
| A6 | P1 menerbitkan layanan dengan satu revisi. E1 memakai Cari freelancer → Ajukan penawaran. Negosiasikan harga dan tanda tangani kesepakatan. P1 menyelesaikan tahapan dan menyerahkan hasil contoh. E1 meminta revisi lalu menyetujui hasil kedua. | Kedua pihak melihat harga akhir, dua versi hasil dan status selesai yang sama. Ulasan tersimpan setelah dibuka ulang. E2 tidak melihat proyek privat ini. |
| A7 | Buat laporan atas konten uji milik tim. A meninjau dan mencatat keputusan. | Perubahan terlihat pada laporan terkait. Menu diagnostik admin dan antrean moderasi tidak tersedia bagi E1 dan P1. |

## 10.5 Dompet dan promosi

| ID | Tindakan | Hasil yang diperiksa |
| --- | --- | --- |
| M1 | P1 memilih Dompet → Isi saldo → Rp10.000 → Tinjau transaksi → Pilih metode pembayaran. Pilih QRIS. Tutup layar tanpa membayar dan buka Lanjut bayar. E1 mengulangi dengan VA. | QR atau VA tampil di aplikasi. Selama menunggu, saldo tidak berubah. Pesanan lama terbuka kembali dan hanya muncul di akun pemilik. |
| M2 | Koordinator menyelesaikan setiap pesanan M1 melalui simulator Midtrans Sandbox. Muat ulang, tutup, lalu buka ulang aplikasi. | Saldo tiap akun bertambah Rp10.000 sekali per pesanan. Riwayat menampilkan satu kredit dan pesanan selesai keluar dari daftar tertunda. |
| M3 | Buat pesanan terpisah untuk gagal, batal dan kedaluwarsa melalui lingkungan sandbox. | Catat status akhir dari penyedia dan aplikasi. Tidak ada kredit. Menutup tampilan pembayaran saja belum membuktikan pesanan batal. Jika status belum dapat disimulasikan, tandai tertunda. |
| M4 | Gunakan data tujuan sintetis untuk dua pengajuan Tarik saldo simulasi. A menolak satu lalu menyetujui satu. | Cocokkan nominal, biaya dan saldo dengan pratinjau. Dana pengajuan ditolak kembali tersedia. Persetujuan tidak memotong saldo dua kali. Tidak ada transfer sungguhan. |
| M5 | Setelah koordinator memastikan promo aktif, buka Beranda P1. Tutup iklan uji sebelum hadiah. Selesaikan iklan berikutnya. Lihat Sampingan dan buka ulang aplikasi. | Penutupan dini tidak memberi poin. Satu hadiah memberi 10 poin. Kedua halaman konsisten dan saldo dompet tetap. P2 tidak mewarisi poin P1. |
| M6 | Lengkapi hingga lima hadiah pada hari yang sama. Saat poin cukup, tukar 50 poin untuk Boost layanan P1. E1 mencari layanan sesuai judulnya. | Batas harian berlaku di kedua halaman. Boost aktif 24 jam dan muncul sebagai promosi pada hasil yang sesuai. Saldo dompet tetap. Muat ulang tidak mengurangi poin lagi. |
| M7 | Dengan P2, kumpulkan 10 poin dan tukar menjadi kredit CV Navy. Ekspor PDF contoh, lalu ekspor CV Klasik. | Hanya ekspor Navy yang berhasil memakai satu kredit. Klasik tetap gratis. Bandingkan kembali saldo dompet. |

## 10.3 dan 10.6–10.7 Pemeriksaan APK

- Lakukan instalasi baru. Uji Daftar, baca Syarat dan Ketentuan sampai akhir, periksa kirim ulang OTP dari Masuk dan pemulihan sandi dengan akun sekali pakai. Verifikasi persetujuan, tombol kembali dan keyboard pada tema terang dan gelap.
- Coba Nanti saja, masuk ulang dan periksa bahwa ajakan tidak berulang. Aktifkan izin dari Pengaturan. Pada akun lain uji Aktifkan dari ajakan awal. Ketuk pemberitahuan dan periksa tujuan sesuai peran.
- Dengan akun admin, bedakan Tes notifikasi lokal dari Tes push di HP ini. Penerimaan permintaan oleh Expo belum memastikan pesan tiba. Periksa panel notifikasi, ketuk pesan dan pastikan Pengaturan admin terbuka.
- Setelah izin aktif dan perangkat tersambung, tutup aplikasi penerima tanpa Paksa berhenti. Kirim chat uji atau ubah tahap lamaran dari HP lain dengan izin penerima. Untuk admin gunakan laporan sintetis. Tunggu dua menit dan pastikan hanya pemberitahuan umum yang tampil. Ketuk dan periksa tujuan. Ulangi setelah mematikan kategori terkait saat daring. Pastikan pemberitahuan berikutnya tidak muncul.
- Pastikan menu diagnostik dan tes notifikasi tidak muncul untuk pekerja dan pemberi kerja. Putuskan jaringan saat menyimpan data contoh, sambungkan lagi dan periksa pemulihan tanpa entri ganda.
- Di Pengaturan, pilih Laporkan bug atau beri masukan. Periksa draf email ke help@nyambikerja.my.id, versi dan halaman. Batalkan draf uji. Untuk bug nyata, sertakan langkah reproduksi, hasil aktual, hasil yang diharapkan, versi Android dan tema. Periksa kembali sebelum mengirim.

## Catatan hasil

Gunakan status **Lulus**, **Gagal** atau **Tertunda** per ID. Tulis alasan jika langkah tidak bisa dijalankan. Gunakan menu **Laporkan bug atau beri masukan** atau salin format laporan berikut ke kanal privat tim.

| Build | Android | ID | Peran | Waktu WIB | Status | Hasil aktual dan langkah reproduksi |
| --- | --- | --- | --- | --- | --- | --- |
| … | … | … | … | … | … | … |

Hentikan uji dan beri tahu koordinator jika data privat terlihat oleh akun lain, saldo tercatat ganda, atau aplikasi meminta dana nyata. Samarkan identitas, detail pesanan, QR, VA dan saldo pada tangkapan layar. Jangan bagikan sandi, OTP, tautan privat, atau isi berkas. Setelah pengujian, pemilik menonaktifkan publikasi uji yang masih aktif.
