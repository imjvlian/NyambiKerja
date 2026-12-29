# Tahap 08 — Supabase terkelola dan Cloudinary

## Keputusan dan status integrasi

Pemilik memilih Supabase terkelola. PostgreSQL cocok untuk hubungan perusahaan, lowongan, lamaran, klaim, dan mutasi saldo. Gunakan Auth untuk identitas, Cloudinary untuk semua gambar, Supabase Storage untuk dokumen non-gambar privat, dan Realtime untuk pembaruan chat. Login, registrasi, konfirmasi dan pemulihan menggunakan Supabase Auth. Tamu memakai penyimpanan baru yang mengabaikan sesi demo lama. Masuk kembali memerlukan akun Supabase. Profil dan dokumen tersinkron saat masuk dan menyimpan. Lowongan dan rekrutmen memakai Supabase. Transaksi akun terhubung memakai saldo simulasi di Supabase. Migrasi 20261228215400 diterapkan di nyambi-kerja-dev. Data simulasi tetap terpisah.

## Privasi perangkat dan dokumen 09.7

Cache aplikasi versi 2 hanya memuat tema untuk tamu dan admin. Akun pekerja dan perusahaan juga dapat menyimpan kota, ID lowongan tersimpan, penilaian lokal, draf serta referensi pengingat. Riwayat pesan, detail lamaran, koordinat GPS, profil, token push, saldo dan transaksi dimuat kembali sesuai sumbernya atau hanya berada di memori. Cache lama akun lain tidak ditulis ulang sampai akun tersebut dibuka. Pencarian dan preferensi notifikasi berada di penyimpanan terpisah. Draf lokal dapat memuat informasi pribadi dan tetap ada setelah keluar.

Salinan PDF untuk pratinjau dihapus saat gagal, saat layar ditinggalkan, saat membuka pratinjau lain dalam komponen yang sama, atau saat kembali dari pembaca eksternal Android. Sistem dapat menutup aplikasi sebelum pembersihan selesai. Salinan di luar aplikasi tidak berada dalam kendali Nyambi Kerja.

Sebelum rilis, konfirmasi pengelola, kontak privasi publik dan ketentuan retensi. Siapkan halaman web kebijakan privasi serta jalur permintaan penghapusan dari luar aplikasi. Cocokkan dengan [kebijakan data pengguna Google Play](https://support.google.com/googleplay/android-developer/answer/10144311?hl=id) dan tinjau isi dokumen dengan pengelola. Pengujian teknis belum mencakup penilaian kepatuhan hukum.

## Notifikasi 09.6

Preferensi tersimpan per akun, peran, lingkungan dan perangkat. Pemuatan pertama setiap kategori menjadi acuan. Saat aplikasi aktif, perubahan dari sinkronisasi menghasilkan paling banyak satu pemberitahuan per kategori setiap kali daftar diperbarui. Riwayat di aplikasi tidak mengikuti sakelar instan. Pengingat wawancara dijadwalkan terpisah dan dibatalkan saat keluar. Notifikasi lama tanpa penanda penerima tidak membuka halaman.

Admin menerima pembaruan pengajuan penarikan dan laporan baru. Pekerja dan perusahaan menerima pembaruan pesan, lamaran, proyek, tugas dan dompet. Pencarian tersimpan khusus pekerja memakai alur tersendiri.

Push jarak jauh saat aplikasi tertutup belum terhubung. Sebelum rilis, siapkan kredensial platform melalui EAS, registrasi dan pencabutan perangkat per akun serta pengirim server yang mematuhi preferensi. Uji dengan build native dan akun uji. Jangan menyimpan token perangkat di Git.

## Pembayaran dan monetisasi 09.5

Isi saldo tetap menggunakan Midtrans Sandbox di dalam aplikasi. Buka riwayat lalu cari nomor pesanan dengan awalan NK- atau enam karakter terakhir. Mutasi pengembalian penarikan yang ditolak tetap muncul di Semua dan tidak menambah Total masuk. Pengajuan menunggu mengurangi saldo tersedia. Penarikan dan pembelian Boost memakai saldo simulasi.

Tes formulir memakai klien dalam memori. Periksa pengiriman ganda, pergantian akun, perubahan saldo serta kegagalan sinkronisasi dengan `node --test tests/walletForm.test.mjs`. Tes SQL memakai transaksi rollback. Pengujian ini tidak menjalankan pembayaran Midtrans atau transfer dana.

## Sesi dan penghapusan akun 09.3

Gangguan koneksi saat memulihkan akun mempertahankan sesi untuk dicoba lagi. Jika sesi sudah berakhir, aplikasi menutup halaman privat. Tes di `tests/accountSession.test.mjs` dan `tests/authFlow.test.mjs` memakai penyimpanan serta klien sintetis. Uji email dan pemulihan langsung ditunda sesuai arahan pemilik.

Migrasi 20261229040000 sudah diterapkan di nyambi-kerja-dev. Pengguna membuka Pengaturan lalu Hapus akun. Admin membuka Pengaturan lalu Penghapusan akun. Permintaan dapat dibatalkan selama menunggu. Admin lain meninjau permintaan admin. Penolakan mengizinkan pengajuan ulang. Persetujuan memindahkan permintaan ke antrean operator. Tidak ada penghapusan otomatis atau kunci layanan di aplikasi.

### Prosedur operator

1. Operator berwenang menjalankan `supabase/operations/account_deletion_inventory.sql` di proyek yang sesuai. Cocokkan ID dan waktu pengajuan. Periksa klaim, pembayaran, proyek, lamaran, percakapan, pesanan tertunda serta saldo sebelum persetujuan. Angka proyek dan percakapan meliputi riwayat. Jangan menyetujui bila kewajiban terbuka atau dampak kepada pihak lain belum diselesaikan.
2. Sebelum eksekusi, pastikan permintaan yang sama masih disetujui. Cegah aktivitas baru, akhiri sesi, periksa ulang inventaris dan tinjau data bersama yang ikut terhapus melalui relasi basis data. Hentikan proses bila data masih diperlukan atau izin pemrosesan belum jelas.
3. Selama metadata masih ada, cocokkan aset Cloudinary dengan profile_images dan berkas milik pemohon di bucket documents serta applications. Gunakan layanan masing-masing untuk membersihkan aset. Jangan menghapus baris storage.objects secara langsung. Pastikan salinan milik pengguna lain tetap utuh.
4. Operator menghapus identitas melalui Supabase Auth setelah verifikasi. Periksa profil, relasi, antrean, berkas, dan akses ulang. Uji juga pembersihan cache lokal pada perangkat uji. Penghapusan jarak jauh atas salinan di perangkat tidak tersedia. Validasi seluruh prosedur dengan akun sekali pakai sebelum rilis.

## Lingkungan dan verifikasi 09.4

- Lokal dan preview memakai `EXPO_PUBLIC_APP_ENV=development` secara default. Gunakan URL dan publishable key nyambi-kerja-dev. Nama aplikasi native berakhiran Dev, scheme berakhiran -dev dan ID paket Android serta iOS berakhiran .dev. Data lokal proyek dev lama tetap terbaca.
- Untuk produksi, siapkan proyek Supabase terpisah. Tetapkan `EXPO_PUBLIC_APP_ENV=production`, URL dan publishable key proyek tersebut serta `SUPABASE_PRODUCTION_REF` dari proyek yang disetujui di lingkungan build dan update produksi. Jangan menyalin .env.local dev. Profil build EAS produksi harus bernama production. Periksa hasil `npx expo config --type public` sebelum build. Validasi konfigurasi mencocokkan URL dengan ref dan memeriksa format kunci. Koneksi aktual tetap perlu diuji.
- Pisahkan konfigurasi Auth, bucket privat documents, kredensial Cloudinary dan fungsi server per proyek. Produksi belum disiapkan. Jangan aktifkan pembayaran produksi dari konfigurasi sandbox.
- Saat aplikasi aktif kembali atau Realtime tersambung, antrean memuat ulang percakapan, rekrutmen, proyek, tugas, dompet dan moderasi. Pembaruan berdekatan digabung per jenis selama 200 ms. Pemeriksaan berkala berjalan setiap 60 detik saat aplikasi aktif.
- `supabase/tests/media_lifecycle.sql` menguji metadata sintetis di dev dengan rollback. Uji berkas terpisah tetap diperlukan dengan akun uji dan contoh gambar serta PDF. Periksa unggah, buka ulang, ganti dan hapus. Jika konfirmasi penyimpanan portofolio gagal dan profil tidak dapat dibaca ulang, PDF dapat tertinggal agar dokumen yang masih digunakan tidak terhapus.

## Koneksi 08.2

Salin .env.example ke .env.local bila menyiapkan lingkungan baru. Buka Connect di [Dashboard](https://supabase.com/dashboard) dan isi kedua nilai publik. Muat ulang Metro setelah mengganti lingkungan. Verifikasi pengaturan publik Auth tanpa membuat akun. URL dan publishable key cukup untuk klien. Migrasi memerlukan akses pengelolaan tersendiri melalui plugin, CLI terautentikasi atau SQL Editor. Jangan kirim password database, token akses, service_role atau sb_secret ke chat, aplikasi, atau Git.

Sebelum migrasi, jalankan `npx supabase projects list` dan cocokkan referensi proyek dengan subdomain URL di .env.local. Jika tidak cocok, gunakan [login CLI](https://supabase.com/docs/reference/cli/supabase-login) dengan akun yang memiliki akses ke proyek dev, atau hubungkan plugin ke organisasi yang sesuai. Jangan menerapkan migrasi ke proyek lain. Periksa skema dan riwayat migrasi tujuan sebelum membuat tabel profil dan menguji kebijakan akses.

## Profil privat 08.2b

Migrasi `supabase/migrations/20261228215400_create_profiles.sql` membuat public.profiles dengan ID Auth sebagai kunci utama. Trigger setelah pendaftaran membaca display_name dan role dari metadata awal. Hanya employer yang menghasilkan peran pemberi kerja. Semua nilai lain menghasilkan job_seeker. Penetapan admin memerlukan proses tepercaya. Ambil peran dari profiles setelah sesi terverifikasi.

RLS membatasi pembacaan dan pembaruan ke pemilik. Pengguna hanya mendapat izin memperbarui display_name. Profil publik untuk pencarian perlu dipisahkan dari tabel ini. Penghapusan akun Auth ikut menghapus profil.

Uji SQL di lingkungan pengembangan dengan `npx supabase db query --remote=<ref> --file supabase/tests/profiles.sql` setelah mencocokkan ref. Skrip membuat dua identitas sintetis dalam transaksi, memeriksa izin, lalu melakukan rollback. Periksa jumlah akun dan profil sebelum dan sesudah. Panduan [profil pengguna](https://supabase.com/docs/guides/auth/managing-user-data) dan [RLS](https://supabase.com/docs/guides/database/postgres/row-level-security).

## Email 08.3

Proyek dev memakai konfirmasi email. Panjang OTP email sudah diubah dari 8 menjadi 6 digit sesuai permintaan pemilik dan diverifikasi lewat config diff. Pemilik mengonfirmasi pemasangan templat di Dashboard. Alur di Expo Go memakai kode yang diketik di aplikasi. Untuk kedua templat, CLI 3.8.0 hanya menampilkan perubahan subject di config diff untuk dua templat. Isi HTML di Git perlu dipasang di [Email Templates](https://supabase.com/dashboard/project/_/auth/templates) pada proyek nyambi-kerja-dev. Jangan mengirim config push hanya untuk mengubah judul.

| Menu | Subject | Isi Body |
| --- | --- | --- |
| Confirm signup | Konfirmasi akun Nyambi Kerja | [confirmation.html](supabase/templates/confirmation.html) |
| Reset password | Atur ulang kata sandi Nyambi Kerja | [recovery.html](supabase/templates/recovery.html) |

Salin HTML mentah setiap file ke Body, pertahankan `{{ .Token }}` dan simpan masing-masing. Jangan membagikan kode email. Pemilik mengonfirmasi domain dan integrasi Brevo. Pratinjau konfigurasi Supabase dev memperlihatkan host SMTP Brevo. Satu permintaan OTP tanpa kata sandi untuk akun uji pencari kerja diterima Supabase dengan izin pemilik. Pemilik menerima email berisi tepat enam digit. Akun belum terverifikasi saat pengecekan. Izin tersebut sudah digunakan.

Panduan [templat proyek terkelola](https://supabase.com/docs/guides/auth/auth-email-templates), [konfigurasi lokal](https://supabase.com/docs/guides/local-development/customizing-email-templates) dan [batas SMTP bawaan](https://supabase.com/docs/guides/auth/auth-smtp).

## Sesi 08.3b

Formulir di src/components/AuthForm.tsx memanggil SDK Supabase. Peran dipilih saat mendaftar. Ambil peran dari public.profiles setelah getUser memverifikasi identitas. Akun yang belum terkonfirmasi dapat meminta ulang kode. Pemulihan memakai klien terpisah dalam memori dan meminta pengguna masuk kembali.

src/lib/accountSession.ts menyimpan token penyegaran di SecureStore per proyek. Saat memulai aplikasi, perbarui sesi lalu muat profil sebelum membuka navigasi akun. Penyegaran berjalan saat aplikasi aktif. src/store/useAppStore.ts memisahkan cache berdasarkan ID Auth dan peran. Pencarian, preferensi notifikasi dan proyek tetap mendukung kunci email untuk data demo lama.

Uji lanjutan menggunakan akun khusus yang diizinkan menerima email. Periksa pendaftaran, kode salah, kirim ulang, kode benar, pemulihan, buka ulang aplikasi, keluar dan ganti akun. Jangan gunakan sesi atau kotak masuk pribadi pemilik untuk pengujian. Lihat [verifikasi OTP](https://supabase.com/docs/reference/javascript/auth-verifyotp), [penyegaran sesi](https://supabase.com/docs/reference/javascript/auth-startautorefresh) dan [keluar perangkat ini](https://supabase.com/docs/reference/javascript/auth-signout).

## Gambar di Cloudinary

Semua gambar yang diunggah atau disajikan dari backend masuk Cloudinary, termasuk foto profil, logo, portofolio, sertifikat gambar, bukti tugas dan lampiran percakapan. Ikon aplikasi dan splash bawaan tetap dalam bundel. Dokumen seperti CV PDF masuk bucket privat Supabase Storage.

Konfigurasi Cloudinary pengembangan ada di [Edge Function Secrets](https://supabase.com/docs/guides/functions/secrets). Simpan CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY dan CLOUDINARY_API_SECRET pada konfigurasi server Supabase Edge Functions. Jangan menaruh API secret di aplikasi, Git, atau chat. Server memeriksa sesi, tujuan, kepemilikan, batas ukuran dan format. Edge Function nyambi-images memakai autentikasi server Cloudinary lewat header Basic melalui HTTPS. Simpan ID aset, public_id, versi, tipe akses dan pemilik di PostgreSQL. Jangan simpan URI lokal sebagai referensi lintas perangkat.

Gambar publik mengikuti pilihan publikasi pemilik. Untuk bukti, sertifikat privat dan chat gunakan tipe authenticated, termasuk turunannya. Periksa izin sebelum setiap pengiriman lewat server. Uji akses lintas akun, penggantian, pembatalan, penghapusan dan pembersihan unggahan yang gagal ditautkan.

## Backend media 08.4a

Migrasi 20261228225000 menambahkan profiles.details dan save_profile_fields(patch) untuk mengubah sebagian kolom profil pemilik. Bucket documents dibatasi ke PDF 5 MB dengan direktori pertama berupa ID Auth. Aturan izin ada di supabase/migrations dan uji transaksi di supabase/tests/profile_media.sql.

Fungsi nyambi-images di nyambi-kerja-dev memeriksa token pengguna melalui /auth/v1/user sebelum membaca atau menulis data. Konfigurasi verify_jwt pada gateway dinonaktifkan untuk mendukung JWT asimetris. Pertahankan pemeriksaan identitas di handler. Gambar JPEG, PNG atau WebP maksimal 5 MB. Avatar, logo dan gambar karya memakai URL publik. Bukti tugas memakai tipe authenticated dan hanya mengembalikan ID. Relasi tugas 08.6a membatasi pembacaan bukti privat.

## Integrasi aplikasi 08.4b

Akun terhubung memuat profil saat sesi dibuka. useProfileSave menunggu konfirmasi save_profile_fields sebelum mengubah cache. Email mengikuti akun Auth. Avatar, logo dan karya gambar diunggah melalui nyambi-images. CV dan karya PDF memakai bucket documents dengan batas 5 MB dan tautan baca 60 detik. Salinan CV di perangkat dipisahkan berdasarkan akun dan waktu penyimpanan.

Uji lanjutan dengan akun khusus perlu mencakup penggantian logo, unggah dan hapus karya, unduhan CV di perangkat kedua serta pemeriksaan sisa berkas jika koneksi putus antara unggahan dan penyimpanan profil.

## Lowongan dan rekrutmen 08.5

Migrasi 20261228231000 dan 20261228231500 diterapkan di dev. jobs dan submissions menggunakan RLS. Publikasi, visibilitas, pengiriman dan tahapan seleksi memakai RPC. Batas hari server menggunakan WIB. Pencarian dan filter berjalan di perangkat atas publikasi yang dapat dibaca akun. Perbarui saat akun aktif, kembali dari latar belakang dan tiap menit. Draf, favorit dan pengingat tetap lokal.

CV yang dipilih disalin ke bucket privat applications untuk lamaran terkait. Tautan pratinjau berlaku 60 detik. Menarik lamaran menghentikan akses baru perusahaan ke data dan PDF. Salinan yang sudah diunduh tidak dapat ditarik kembali. Rencanakan pembersihan salinan tanpa relasi jika pengiriman terputus.

Jalankan supabase/tests/recruitment.sql dalam transaksi rollback. Empat identitas sintetis menguji isolasi, penutupan, duplikasi, revisi status, wawancara, tawaran dan penarikan. Uji Storage dan perpindahan antarperangkat melalui akun uji terpisah masih diperlukan.

## Backend tugas 08.6a

Migrasi 20261228232500 mengunci tugas saat klaim dan pengiriman bukti. Kuota menghitung klaim yang masih berlaku, bukti terkirim dan keputusan terverifikasi. Hanya perusahaan pemilik dapat menyetujui. task_payments mencatat pembayaran simulasi sekali per klaim. Saldo tersedia mengikuti sim_entries sejak 08.8. Jangan gunakan untuk uang nyata.

nyambi-images melayani pratinjau dengan x-action preview, x-purpose proof dan x-image-id. Gambar authenticated hanya dibaca untuk klaim submitted oleh pekerja atau perusahaan yang terkait. Tautan pengiriman tetap di server. Uji SQL di supabase/tests/tasks.sql memakai data sintetis dengan rollback. Uji paralel nyata, pengiriman Cloudinary dan pembersihan bukti tanpa relasi masih diperlukan.

## Aplikasi tugas 08.6b

Akun Supabase memuat task_feed dan task_claims. Sisa kuota mengikuti server. Kode tugas di src/lib/tasks.ts dan src/utils/taskSync.ts memisahkan simulasi perangkat serta mencocokkan ID pembayaran. Pratinjau bukti hanya diminta ketika dibuka. Belum diuji dengan aset nyata. Waspadai batas baris API saat volume tugas bertambah. Imbalan tugas masuk ke sim_entries melalui trigger saat pembayaran disetujui.

Untuk pengujian lintas akun perlu identitas uji pekerja dan perusahaan yang berbeda. SMTP Brevo dikelola lewat Dashboard. Jangan menyimpan kredensial SMTP di aplikasi atau repositori.

## Proyek freelance 08.6c

Migrasi 20261228234500 menambahkan project_posts dan freelance_projects. Publikasi bersifat pilihan. Hanya nama tampilan dan rincian yang diterbitkan tersedia untuk akun lain. Pekerja menawarkan jasa dan perusahaan menerbitkan kebutuhan. Menutup publikasi menghentikan penawaran baru. Hanya kedua peserta proyek dapat membaca rincian, bernegosiasi, menyetujui kontrak simulasi, menyerahkan hasil, meminta revisi dan memberi ulasan privat. Aksi server memeriksa peran dan versi sebelum mencatat perubahan. Pembayaran tetap simulasi.

Tes rollback supabase/tests/freelance.sql meliputi tiga identitas. Verifikasi penerimaan pembaruan antarperangkat masih diperlukan.

## Percakapan dan notifikasi 08.7

Migrasi 20261229000000 menambahkan percakapan per lowongan dan pasangan akun atau per proyek. send_chat mengurutkan pesan dan mencegah duplikasi per ID operasi. read_chat membatasi tanda baca ke nomor pesan yang sudah ada. RLS membatasi data percakapan ke kedua peserta dan notice_reads ke pemilik. Supabase Realtime memberi sinyal perubahan percakapan, lamaran, proyek, klaim dan status baca. Aplikasi memuat ulang saat tersambung dan setiap menit selama aktif. Draf tetap lokal. Pembaruan berfungsi dalam aplikasi, pengiriman push saat aplikasi ditutup belum diuji. Saat jumlah pesan tumbuh, ganti pemuatan ulang riwayat penuh dengan sinkronisasi bertahap.

Tes transaksi supabase/tests/conversations.sql memakai tiga pengguna sintetis dan rollback. Uji perangkat kedua dan sambung ulang jaringan masih diperlukan.

## Dompet, boost dan moderasi 08.8

Migrasi 20261229001500 menyatukan saldo simulasi, pembayaran tugas, iklan, pengisian, penarikan, pengembalian dan boost. Migrasi 20261229005500 menghapus pemicu saldo otomatis dan saldo contoh yang belum dipakai. Semua peran mulai dengan Rp0. Tes SQL mengisi saldo dalam transaksi yang dibatalkan. Server menetapkan harga dan masa boost. Operasi ulang memakai token yang sama, imbalan iklan diberikan sekali per ID. Penarikan hanya menerima tujuan tersamarkan dengan empat digit. Penarikan tetap simulasi.

### Midtrans Snap Sandbox

Migrasi 20261229013000 menutup isi saldo langsung melalui simulate_wallet. Fungsi nyambi-midtrans menggunakan MIDTRANS_SANDBOX_SERVER_KEY dari Supabase Secrets. Jangan menyimpannya dalam variabel Expo. Pekerja dan perusahaan dapat membuat pesanan Rp10.000–Rp10.000.000. Snap sandbox dimuat di WebView aplikasi dalam bahasa Indonesia dengan mode QR. Pesanan baru dan Lanjut bayar menggunakan komponen SnapCheckout yang sama. Tautan di luar halaman sandbox yang didukung tidak dibuka di browser. Otorisasi oleh bank atau dompet digital bisa tetap dibutuhkan secara terpisah. Tidak ada uang nyata.

Fungsi memeriksa sesi melalui Auth dan membaca peran dengan hak akun. X-Override-Notification mengarahkan notifikasi pesanan ke fungsi yang sama. Pesan masuk hanya memicu pemeriksaan GET Status Midtrans. Cocokkan order, jumlah, IDR, status dan identitas transaksi sebelum mengubah pesanan pending menjadi paid. Trigger mencatat satu kredit simulasi dalam transaksi yang sama. Selama checkout aktif, aplikasi memeriksa status pesanan milik akun setiap 10 detik dengan action status. Saat kembali ke Dompet, aplikasi memeriksa tiga pesanan tertunda terbaru dan memperbarui saldo.

Uji dengan akun khusus melalui Dompet → Isi saldo → Tinjau transaksi → Pilih metode pembayaran. Gunakan simulator Midtrans dan periksa satu kredit meskipun status dimuat ulang. Pembatalan dan kedaluwarsa tidak boleh menghasilkan kredit. Rekonsiliasi refund dan pembayaran produksi belum didukung.

Migrasi 20261229002500 membatasi tinjauan laporan dan pemblokiran ke peran admin pada public.profiles. Membuka blokir tetap memerlukan pemilik menerbitkan ulang konten. Tidak ada promosi admin otomatis. Pengaturan tarif dan pengumuman masih pratinjau lokal. Gunakan supabase/tests/sim_wallet.sql dan moderation.sql di dev untuk memeriksa otorisasi dan rollback.

## Perubahan kata sandi 09.3.1

Pengaturan membuka formulir yang sama untuk pekerja, perusahaan dan admin. Aplikasi mengirim `current_password` dan `password` melalui [Supabase Auth](https://supabase.com/docs/guides/auth/passwords) setelah mencocokkan pemilik sesi dan konfirmasi sandi baru. Pemulihan melalui email menggunakan klien sementara tanpa penyimpanan sesi. Jika sandi baru ditolak setelah verifikasi, pengguna dapat memperbaikinya selama sesi pemulihan masih berlaku.

Uji 09.3.4 memakai akun khusus. Pastikan server menolak sandi lama yang salah. Periksa perubahan berhasil, keluar melalui Pengaturan, buka ulang aplikasi, lalu masuk dengan sandi baru. Uji OTP pemulihan yang valid, salah dan kedaluwarsa. Pastikan sesi pemulihan tidak membuka beranda dan keluar dari formulir tidak meninggalkan sesi aktif. Jangan catat sandi, kode atau token.

## Pembayaran Boost Freelancer 08.10.3

Migrasi `20261229023000` menambahkan `buy_freelancer_boost` dan `current_freelancer_boost`. Server mengunci profil pekerja, memeriksa verifikasi email, kelengkapan minimal 80%, portofolio, paket, harga, durasi dan saldo. Debit simulasi di `sim_entries` dan bukti di `freelancer_boosts` disimpan dalam satu transaksi. Tidak ada tagihan Midtrans.

Permintaan ulang dengan kunci dan paket yang sama mengembalikan bukti sebelumnya. Satu pekerja hanya dapat memiliki satu Boost aktif. Setelah koneksi terputus, periksa status sebelum membeli lagi. Skrip `supabase/tests/freelancer_boost_purchase.sql` memakai akun sintetis dan membatalkan perubahan dengan rollback.

## Pencarian dan pengujian Boost 08.10.4–9

- `boost_search_window` memberi aplikasi perusahaan daftar pekerja yang memiliki layanan terbit dan Boost aktif, giliran 15 menit dan waktu pemeriksaan ulang. Server memakai batas awal inklusif dan akhir eksklusif. Aplikasi memfilter semua kata pencarian pada judul, nama dan deskripsi publik sebelum memilih satu layanan per giliran. Keahlian dan kota berasal dari teks publikasi. Lokasi pribadi tidak dibagikan.
- `record_boost_event` menghitung tayangan, kunjungan profil layanan dan konfirmasi chat per perusahaan, kampanye, jenis dan hari UTC. Tayangan adalah estimasi ketika slot pertama berada dekat bagian atas layar selama 800 ms. `my_boost_stats` menjumlahkan kampanye milik pekerja. Server memeriksa kelayakan layanan dan peran, tetapi tidak membuktikan visibilitas layar. Jangan memakai statistik ini untuk penagihan.
- Admin dapat mengatur harga dan ketersediaan untuk pembelian mendatang. Penjualan simulasi memakai nilai saat pembelian. `admin_boost_plans` dan `admin_update_boost_plan` hanya untuk admin.
- Jalankan `supabase/tests/freelancer_boost_flow.sql` di dev setelah semua migrasi. Transaksi rollback menguji pekerja, dua perusahaan dan admin hingga pembelian ulang. `freelancer_service_chat.sql` menguji pembukaan ruang chat dari layanan terbit dan isolasi peserta. Uji ini tidak menggantikan pengujian UI dengan beberapa sesi perangkat.

## Pengujian 08.9

- Brevo mengirim email pendaftaran dengan enam digit menurut pemilik. Permintaan dilakukan tanpa kata sandi. Penerimaan kode belum menyelesaikan verifikasi Supabase. Jangan minta OTP atau kata sandi di chat.
- Siapkan dua akun uji berbeda melalui aplikasi, satu pencari kerja dan satu perusahaan. Pemilik memasukkan kode langsung di aplikasi. Hindari akun pribadi.
- Gunakan gambar dan dokumen sintetis untuk menguji unggahan, akses privat, sinkronisasi chat, sambung ulang, notifikasi dan pergantian akun. Jangan mengirim lamaran sungguhan atau melakukan transaksi nyata.
- Uji admin dengan akun khusus yang disetujui pemilik. Jangan mengubah peran akun aktif tanpa instruksi eksplisit.

## Peta migrasi dan kriteria penerimaan

| Area dan sumber saat ini | Target dan pemeriksaan |
| --- | --- |
| Login dan daftar di src/app/(auth) memanggil login lokal. Lupa sandi menampilkan dialog. src/app/_layout.tsx memilih layar dari peran lokal. | Auth memverifikasi sesi dan pemulihan email. Profil memakai ID Auth yang stabil. Batasi pendaftaran ke pencari kerja dan pemberi kerja. Penetapan admin hanya lewat proses tepercaya. Uji keluar, kedaluwarsa sesi dan masuk kembali. |
| useAppStore, useSearchStore dan notificationSettings menyimpan data di perangkat. ownerKey memakai peran dan email. | Pisahkan cache berdasarkan ID akun. Saat ganti akun bersihkan data sesi dan langganan. Uji perubahan email dan pergantian akun. Jangan mengimpor otomatis identitas, CV, saldo atau riwayat simulasi. |
| useEmployer, catalog, recruitment dan resumeFile menghubungkan publikasi, pelamar dan PDF lokal. | Pencari kerja membaca publikasi aktif. Hanya pemilik mengedit publikasi. Batasi lamaran ke pelamar dan pemilik lowongan terkait. Simpan CV privat dengan akses sementara. Uji satu lamaran per akun per lowongan serta batas waktu server. |
| tasks dan projects menghitung kuota, bukti dan progres lokal. | Klaim terakhir harus berhasil untuk satu pekerja saja ketika dua permintaan bersamaan. Periksa pemilik tugas saat verifikasi. Batasi berkas bukti dan proyek ke pihak terkait. Hapus aksi simulasi pihak lain dari mode terhubung. |
| useChats dan useNotices mengolah percakapan serta notifikasi lokal. | Hanya anggota boleh membaca, menulis dan menerima pembaruan percakapan. Uji sambung ulang tanpa pesan ganda dan periksa izin saat membuka notifikasi. |
| wallet, boost dan penarikan memakai saldo simulasi. | Tetap simulasi hingga keputusan pembayaran terpisah. Mutasi melalui transaksi server dengan ID operasi unik. Uji pengulangan permintaan, saldo tidak cukup, keputusan admin dan pengembalian satu kali. |

Aktifkan Row Level Security pada tabel yang terpapar API sejak migrasi pertama. Uji aturan menggunakan akun uji terpisah untuk tamu, dua pekerja, dua perusahaan dan admin. Gunakan berkas sintetis. Tampilkan galat bila koneksi gagal.

## Panduan resmi

- [Unggahan Cloudinary](https://cloudinary.com/documentation/upload_images)
- [Akses gambar Cloudinary](https://cloudinary.com/documentation/control_access_to_media)
- [Expo React Native dan Supabase](https://supabase.com/docs/guides/getting-started/quickstarts/expo-react-native)
- [API keys](https://supabase.com/docs/guides/getting-started/api-keys)
- [Row Level Security](https://supabase.com/docs/guides/database/postgres/row-level-security)
- [Bucket privat](https://supabase.com/docs/guides/storage/buckets/fundamentals)
- [Wilayah proyek](https://supabase.com/docs/guides/platform/regions)
