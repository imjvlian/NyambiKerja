# Nyambi Kerja — catatan untuk melanjutkan sesi

Di akun baru, buka repository ini dan kirim pesan berikut.

> Baca AGENTS.md, HANDOFF.md, dan ROADMAP.md. Cek Git untuk pekerjaan yang terpotong, lalu lanjutkan dari posisi terakhir. Uji di HP fisik saya dan push setiap task selesai.

## Posisi terakhir

- Identitas Android pilihan pemilik untuk preview dan produksi adalah Nyambi Kerja, package com.devbyjvlian.nyambikerja. Preview 0.9.9, skema nyambikerja-beta. APK lama com.imjvlian.nyambikerja.dev tetap terpisah. Sesi, izin dan saldo promo lokal lama tidak berpindah. Nama dan package ini menggantikan petunjuk lama. Jangan hapus APK lama. Jangan campur backend beta dan produksi meski package sama.
- google-services.json cocok, diabaikan Git dan sudah dimuat ke EAS preview sebagai GOOGLE_SERVICES_JSON tipe file. Belum ada konfirmasi kunci FCM V1 untuk package baru atau izin build tambahan. Jangan minta kunci privat di chat. Tes push admin hanya mengirim ke perangkat sendiri melalui Expo. Pengiriman otomatis lintas akun saat aplikasi tertutup dan pemeriksaan receipt belum tersedia.
- [Privasi beta baru](https://nyambi-kerja--nq8po185d3.expo.app/) terbit terpisah. HTTP 200, isi cocok dan layout 390 piksel diperiksa. Perlu mengganti URL di AdMob. Pemilik memilih masukan manual dari Pengaturan, tanpa Sentry untuk tes pertama. 238 tes, lint, typecheck dan ekspor Android lulus. Belum uji UI APK baru.

- Tahap 10. Pemilik memilih APK privat dengan registrasi terbuka. Gunakan akun uji dan [skenario tim](BETA-TEST.md). Pertahankan perubahan lokal eas.json milik pengguna. Jangan kirim APK ke tim tanpa izin.
- Pemilik mengonfirmasi nyambi-kerja-dev khusus uji meskipun cabang berlabel production. Migrasi 20261229050000_beta_promo sudah dipasang setelah rollback, diuji ulang lalu diaktifkan. Skrip profiles, profile_media, media_lifecycle, conversations, sim_wallet dan freelancer_boost_flow lulus dengan rollback. Tetap 3 akun dan 3 profil. Uji berkas aktual, OTP langsung, transaksi sandbox dan sinkronisasi dua HP masih tertunda. Poin lama diimpor dari perangkat pertama hingga 50 poin dan 5 kredit. Iklan demo tanpa verifikasi server Google hanya untuk beta.
- Verifikasi ulang dari halaman masuk kini menerima OTP tanpa kolom sandi tersembunyi. HP dengan APK sebelumnya berhasil ke Beranda dalam tema gelap. Smoke tanpa Metro gagal sebelum bundling. Jangan jalankan smoke yang memulai build lokal otomatis.

- Ajakan notifikasi setelah login siap di kode. Tampil juga untuk sesi lama yang dipulihkan jika izin belum aktif dan preferensi instan menyala. Pilihan disimpan per akun dan perangkat. 226 tes lulus. Izin HP sudah aktif sehingga alur baru diuji dengan simulasi. APK lama tetap terpasang. Smoke tanpa server otomatis memulai build lokal, dihentikan sebelum instalasi. Perubahan paket dipulihkan dan hasil sementara dipindahkan ke .expo/tmp. Untuk pemeriksaan APK preview gunakan ADB dan smoke --no-start --no-reload bila Metro aktif.

- Empat tugas AdMob untuk beta sudah terverifikasi di HP. Gunakan [build perbaikan Android](https://expo.dev/accounts/devbyjvlians-team/projects/nyambi-kerja/builds/e40263c0-1111-442d-ba5b-117b231dcddc). APK terbuka, ID perangkat uji terpasang lewat SDK, Ad Inspector menampilkan Fill, iklan demo selesai dan 10 poin diterima satu kali. Membuka ulang Sampingan → Poin promo mempertahankan 10 poin, 0 kredit dan 1/5 tayangan. Sesi terakhir pekerja uji di APK. Jangan keluarkan sesi atau gunakan poin tanpa koordinasi. Lanjut checklist 09.10. Belum ada distribusi ke tim, iklan berbayar atau penarikan uang.

- Kebijakan Privasi beta sudah terbit di https://nyambi-kerja--2vfuyot1zd.expo.app/ melalui Expo Hosting. HTTP 200, isi HTML cocok dan tampilan 390 piksel diperiksa. Sumber bersama ada di src/utils/privacy.ts. Jalankan node scripts/privacy-page.mjs untuk menghasilkan .expo/tmp/privacy-beta/index.html. URL ini khusus deployment tersebut. Jika isi berubah, perbarui URL di AdMob setelah menerbitkan versi baru. Pemilik berhasil menerbitkan pesan di AdMob. Google UMP sudah menerima konfigurasi privasi. App ID respons Google cocok dengan APK. Perangkat terdaftar secara lokal via SDK. Ad Inspector berhasil dibuka oleh admin di APK perbaikan dan menunjukkan Fill dari AdMob Network untuk unit demo Rewarded. Expo smoke tidak dapat terhubung ke debugger APK release.

- 09.10 konfigurasi AdMob Android beta. Pemilik menyetujui pemasangan HP uji, build, Ad Inspector dan uji poin. Build acafed17-33a9-4ef2-a70f-118881830ba0 gagal membuka WorkDatabase di HP dua kali meski instal ulang. Jangan pasang APK itu. Pemilik mengizinkan satu build perbaikan e40263c0-1111-442d-ba5b-117b231dcddc. APK perbaikan selesai, diverifikasi dan dipasang di HP tanpa menghapus data melalui adb install -r. Login admin dan halaman diagnostik sudah dibuka di APK. Gunakan build perbaikan ini untuk pengujian. Gunakan build:view sebelum memulai build lain. EAS gagal membuat arsip di subfolder proyek, gunakan TEMP, TMP dan TMPDIR khusus proses pengarsipan di F:\DevData\nyambi-eas-tmp. ADMOB_ANDROID_APP_ID dan ADMOB_ANDROID_REWARDED_ID sudah terpasang di .env.local dan EAS preview. Keduanya cocok dengan ID yang diberikan pemilik. Expo config introspect dengan EAS_BUILD_PROFILE=preview memverifikasi metadata App ID Android, paket com.imjvlian.nyambikerja.dev dan extra.admobPreview.rewarded. Jangan masukkan nilai ke Git. 221 tes, lint dan typecheck lulus. Verifikasi AdMob dilanjutkan di APK native.
- Pasang APK preview sebagai pembaruan tanpa menghapus data. Dari akun admin pilih Pengaturan → AdMob → Muat iklan uji. Gunakan ID perangkat uji dari log SDK aplikasi tersebut untuk Atur perangkat uji, lalu Buka Ad Inspector. Jangan salin ID perangkat ke Git atau catatan. Periksa unit Rewarded melalui menu diagnostik. ID akun yang tercantum dalam konfigurasi belum membuktikan koneksi. Penayangan pekerja selalu menggunakan TestIds.REWARDED dan tidak menghasilkan pendapatan. Persetujuan iklan dan hasil tayangan perlu diuji di APK.

- 09.10 sedang berjalan. Masuk dan Daftar mewajibkan persetujuan di akhir dokumen setiap membuka formulir, tanpa catatan persetujuan server. Tes notifikasi, informasi sinkronisasi dan simulasi peran hanya untuk admin. Uji HP pemberi kerja pada Pengaturan dan S&K berhasil. Sesuai permintaan pemilik, sesi dipertahankan dan alur autentikasi diuji lewat simulasi. Smoke Android --no-reload, 211 tes, typecheck dan lint lulus. Uji langsung formulir dan menu admin masih tertunda.

- Pemilik menyetujui AdMob demo dengan saldo promosi yang tidak dapat dicairkan. Untuk beta Android, buka Sampingan → Poin promo atau Buat CV dari profil sebagai pekerja. Nilai awal 10 poin per iklan selesai, maksimal 5 per hari WIB. Tukar 10 poin menjadi 1 kredit untuk satu PDF Navy. Klasik gratis. Data lokal per akun di perangkat, tanpa transfer, tanpa RPC dompet. Imbalan tugas pemberi kerja tetap fleksibel. Kebijakan https://support.google.com/admob/answer/7313578.
- SDK react-native-google-mobile-ads memakai ID demo Google. UI iklan hanya aktif pada Android nonproduksi dengan modul native. Uji persetujuan Google, iklan dan ekspor PDF di APK preview sebelum distribusi. Jangan mengganti sesi HP tanpa koordinasi. Smoke Expo Go kode 22 karena modul native tidak tersedia. Pengaturan tetap dapat dibuka. Ekspor bundel Android, manifest ID demo, 216 tes, lint dan typecheck lulus. Jangan aktifkan iklan produksi dengan penyimpanan lokal ini.

- 09.9 selesai untuk versi uji. Pertahankan perubahan lokal eas.json milik pemilik. Sesi terakhir di Expo Go adalah pemberi kerja uji. Jangan keluar tanpa koordinasi. Tes lintas akun di tests/roleRegression.test.mjs menggunakan data sintetis. Penilaian perusahaan baru memakai ID lamaran. Penilaian lama berdasarkan nama tetap tersimpan tanpa dikaitkan otomatis. Lint, typecheck dan 207 tes lulus. Smoke --no-reload lulus untuk pekerja dan pemberi kerja. Di HP, periksa ulang /gig/qa-missing-099, /gig?id=qa-missing-099, /pelamar/qa-missing-099 dan /freelancer/qa-missing-099 sesuai peran. Tema pekerja dikembalikan ke terang. Reload CLI kode 22, data aktif lintas akun dan pemulihan render masih perlu diuji terpisah. Tidak ada lamaran atau transaksi sungguhan.

- 09.8 selesai untuk versi uji. Di Pengaturan, buka Sinkronisasi untuk melihat hasil antrean otomatis per sumber. Pengukuran hanya di memori sesi, tanpa layanan eksternal. Admin memuat dua sumber, peran lain enam. Typecheck, lint dan 202 tes lulus. HP Android admin menampilkan Dompet dan Laporan. Expo CLI gagal memastikan reload dalam 8 detik (kode 22). Setelah membuka ulang Expo Go, smoke --no-reload /settings lulus. Uji ulang reload, peran lain, tema gelap dan pemulihan render di lingkungan uji pada 09.9.

- 09.7 selesai untuk versi uji. Cache v2 menyimpan pilihan dan pekerjaan lokal. Cache lama setiap akun diperkecil saat akun tersebut dibuka kembali. Jangan hapus draf pengguna. Di HP admin, smoke Android lulus. Pengaturan, daftar isi, Kebijakan Privasi dan tautan ke Syarat & Ketentuan diperiksa tanpa mengubah akun. Lint, typecheck dan 200 tes aplikasi lulus. PDF diuji secara sintetis. Uji berkas contoh lewat pembaca Android dan iOS masih tertunda. Pemilik akan membuat email publik nanti. Lihat BACKEND.md sebelum rilis. Pertahankan eas.json milik pemilik di luar commit.

- 09.6 notifikasi lokal saat aplikasi aktif dan preferensi per peran selesai. HP sedang di sesi admin. Smoke Pengaturan lulus, izin notifikasi belum aktif dan tidak diubah. 196 tes aplikasi, typecheck dan lint lulus. Pengiriman dan ketukan nyata, tampilan pekerja dan perusahaan, serta push saat aplikasi tertutup belum diverifikasi. Lihat BACKEND.md sebelum mengatur layanan push. Pertahankan perubahan lokal eas.json.

- 09.5 selesai untuk Midtrans Sandbox dan saldo simulasi. Perubahan mencakup validasi checkout, pencarian pesanan, pemisahan pengembalian saldo dari pemasukan, konfirmasi penarikan dan Boost serta penanganan ketukan ganda. Typecheck, lint, 188 tes aplikasi dan 17 skrip SQL dengan rollback lulus. Tidak ada pembayaran, penarikan atau pembelian Boost nyata. HP akun uji pekerja menampilkan Dompet, detail pesanan Midtrans, formulir tarik saldo dan Boost Freelancer. Saat koneksi ADB macet karena port 8081 belum aktif, jalankan Metro terpisah dengan npx @expo/agent-cli start --no-agent-skills --localhost --port 8081. Uji peran perusahaan dan admin di perangkat masih terbuka. Pertahankan perubahan lokal pemilik di eas.json.

- 09.3.2–09.3.4 selesai untuk simulasi. Pemilik memilih tinjauan admin dan pembatalan saat menunggu, serta menunda uji Auth langsung. Jangan mengirim OTP, mengubah sandi atau keluar dari sesi pekerja di HP. Migrasi 20261229040000 terpasang di dev. Seluruh 17 tes SQL dan pemeriksaan inventaris sintetis lulus dengan rollback. HP membuka Hapus akun tanpa mengirim permintaan. Persetujuan admin hanya memasukkan akun ke antrean operator. Penghapusan permanen harus diuji terpisah dengan akun sekali pakai. Lihat BACKEND.md. Sisa 08.9b tetap terbuka.

- 09.4 selesai di dev. Lihat BACKEND.md untuk konfigurasi baru. Supabase produksi belum dibuat. Uji unggahan aktual dan akses PDF privat tetap di 08.9b. Jangan gunakan data atau sesi pemilik untuk uji tulis.

- 09.3.1 selesai. Pengaturan ketiga peran membuka /change-password untuk sesi aktif. Pemulihan meminta konfirmasi sandi baru, memakai klien terpisah dan menyembunyikan OTP setelah verifikasi. Keluar dari Pengaturan pekerja dan perusahaan kini memakai closeAccount seperti Profil. HP tetap di sesi pekerja. Formulir ubah sandi dan pratinjau pemulihan sintetis diperiksa tanpa mengirim email, menyimpan sandi atau keluar. Lihat BACKEND.md sebelum uji akun khusus. Jangan kirim OTP atau mengganti sesi pemilik tanpa izin. Sisa 08.9b tetap terbuka.

- Bagian teks 09.2 sudah dikerjakan. Gunakan bahasa Indonesia profesional, singkat dan konsisten. Menu cukup dengan nama tindakan. Hindari deskripsi yang mengulang judul atau tombol. Pertahankan informasi biaya, privasi, simulasi, batasan, status dan konfirmasi penting.

- 08.10 selesai. Uji SQL lintas akun sintetis dan pratinjau tampilan peran terpisah lulus. Pembayaran Boost tetap simulasi.

- Pemilik hanya memiliki satu HP. Sesi pekerja dipulihkan setelah Expo Go dibuka ulang. Saldo, riwayat dan daftar pesanan tertunda konsisten. Uji dua perangkat ditunda sampai tersedia, bukan syarat memulai 08.10. Jangan mengganti sesi akun tanpa izin. Uji media, OTP dan pemulihan sandi masih terbuka.

- 08.9b berjalan. Tiga peran memiliki profil terverifikasi di dev. Delapan skrip SQL rollback lulus, termasuk alur lamaran ke chat dan alur saldo perusahaan ke imbalan tugas hingga persetujuan penarikan admin. Typecheck, lint, 141 tes dan smoke Dompet Android lulus. Hanya satu HP terdeteksi dengan sesi pekerja. Uji perangkat kedua ditunda. Jangan meminta sandi atau OTP. Boost Freelancer dapat berjalan selama pengujian perangkat kedua tertunda.

- Midtrans Sandbox sudah tersambung di dev. Migrasi 20261229013000 dan fungsi nyambi-midtrans sudah diterapkan. Snap mengembalikan URL v4/redirection yang sebelumnya ditolak. Uji checkout sintetis Rp10.000 dari server menghasilkan halaman HTTP 200 tanpa pembayaran atau kredit. Jalur pratinjau admin dan diagnosis sementara sudah dihapus. Lihat BACKEND.md.
- Snap kini memakai react-native-webview 14.0.1 dalam aplikasi, bukan browser. Fungsi nyambi-midtrans sudah diperbarui di dev. Di HP Android pekerja, checkout baru dan Lanjut bayar menampilkan QRIS dan nomor VA BCA dalam bahasa Indonesia. Dua pesanan uji dibiarkan pending tanpa kredit. GoPay simulator pernah berhasil mengkreditkan satu kali pada alur browser lama. Pembayaran hingga lunas di WebView dan iOS belum diuji. Periksa nama merchant sebelum rilis.
- Typecheck, lint, 141 tes dan smoke Android lulus. Expo Go mendukung WebView. Buat ulang build native lama sebelum distribusi. Lanjut 08.9b. Jangan melakukan pembayaran sungguhan atau keluar dari akun aktif tanpa izin. Temp dan cache pengujian di drive F sesuai AGENTS.md.

- Form pendaftaran kedua peran mewajibkan nomor HP 8–15 digit dan konfirmasi kata sandi yang sama persis. Validasi dilakukan aplikasi sebelum menghubungi Supabase. OTP tetap lewat email. Formulir dan tombol mata diuji di HP melalui pratinjau sementara yang sudah dihapus. Tidak ada pendaftaran atau OTP baru. Typecheck, lint, 136 tes dan smoke Android lulus.

- Tema Dompet dan panel terkait sudah mengikuti tema terang dan gelap. Di HP pekerja, periksa ulang Beranda dan Dompet jika warna berubah. Kedua tema Dompet diperiksa, tema dikembalikan ke terang. Layar perusahaan dan admin belum diverifikasi pada akun masing-masing. Typecheck, lint dan 134 tes lulus.

- Prioritas sebelum akun uji 08.9b dari pemilik. Landing, splash dan ikon aplikasi sudah diterapkan. Data contoh sudah dilepas dari aplikasi. Di HP fisik tombol Buat akun membuka pilihan peran dan formulir kosong. Aset logo dari assets/icon/web/icon-512.png. Expo Go dapat menampilkan layar pembuka JS, konfirmasi splash dan ikon launcher native pada build rilis.

- Tahap 01–07 selesai dalam simulasi lokal. Tahap 08.1–08.8 selesai di kode. Baca BACKEND.md dan ROADMAP.md. Pemilik mengonfirmasi pemasangan templat OTP 6 digit.
- Migrasi 20261228215400 diterapkan di nyambi-kerja-dev. Cocokkan --remote=<ref> dengan .env.local. Login, registrasi, pemulihan dan sesi memakai Supabase. Penyimpanan tamu terpisah dari sesi demo lama. Jangan logout atau mengirim email untuk pengujian. Setelah logout perlu akun Supabase.
- Typecheck, lint, 134 tes dan smoke Android lulus. Perbaikan layar putih setelah masuk memakai Stack.Protected langsung ke grup peran. Landing hanya untuk tamu. Beranda pekerja tampil setelah pemulihan sesi di HP dan saat simulasi transisi dari layar masuk dengan sesi yang sama. Simulasi sementara sudah dihapus. Login ulang dengan sandi belum diuji.
- **Sisa 08.9b** — Lihat BACKEND.md untuk uji dua perangkat, media dan pemulihan. Jangan keluar atau mengirim OTP tanpa izin baru. Jangan meminta kode atau sandi.
- Semua migrasi hingga 20261229034000 diterapkan di dev. Lima belas skrip SQL lulus dalam transaksi rollback. Satu profil terverifikasi yang dipilih pemilik telah diubah dari job_seeker menjadi admin di dev. Peran sudah dibaca ulang dari public.profiles. Panel admin tampil setelah sesi dipulihkan di HP fisik. Tidak ada tindakan moderasi atau transaksi. Dompet dan boost tetap simulasi. Layar dompet dan moderasi diperiksa lewat HP fisik dengan data demo atau sintetis. Uji lintas perangkat, unggahan Cloudinary nyata, akses PDF privat serta pemulihan masih tertunda.
- Profil, media, rekrutmen, tugas, proyek dan percakapan sudah terhubung. Akun baru bersaldo nol. Satu saldo otomatis tanpa aktivitas dihapus. Akun dan profil uji tetap ada. Periksa peran di server untuk setiap aksi sensitif.
- Dompet simulasi memakai src/utils/wallet.ts dan src/store/useAppStore.ts. Cache akun terhubung dipisahkan menurut ID Auth dan peran. Jangan menguji transaksi pada akun pengguna.
- Chat kedua peran menggunakan `src/hooks/useChats.ts`, `src/utils/chats.ts` dan `src/store/useAppStore.ts`. Jangan kirim pesan atau ubah data pengguna untuk menguji. Gunakan data terisolasi.
- Proyek freelance tersedia dari Pelamar dan Sampingan. Gunakan dua akun untuk pengujian. Lihat `tests/projectFlow.test.mjs` untuk alur dari paket hingga ulasan.

## Kondisi aplikasi

- Expo SDK 58, React Native, Expo Router, NativeWind, Zustand dan AsyncStorage. Periksa versi aktual di `package.json`. Proyek menggunakan npm dan `package-lock.json`. Gunakan Node 24 untuk tes yang mengimpor TypeScript.
- Katalog contoh hanya untuk tes di `tests/fixtures/catalog.ts`. Periksa `src/store/useAppStore.ts`, `src/types/index.ts`, dan `src/utils/recruitment.ts` untuk status dan aturan alur. Backend produksi belum tersedia.
- Lamaran lokal terlihat oleh akun employer di perangkat yang sama. Keluar akun menghapus profil sesi dan salinan CV profil. Jangan logout dari akun pengguna untuk mencoba peran lain.
- Pemeriksaan terakhir Tahap 03 lulus typecheck, lint, 37 tes, dan smoke Android. Tampilan undangan dan penawaran diperiksa dengan data uji sementara yang sudah dihapus. Izin notifikasi Expo Go belum aktif saat diuji sehingga pengiriman pengingat belum terverifikasi. Berbagi PDF ke aplikasi lain juga belum diuji.

## Mulai ulang setelah sesi terputus

1. Ikuti pemeriksaan Git dalam [AGENTS.md](AGENTS.md). Repository acuan adalah `github.com/imjvlian/NyambiKerja`, branch `main`. Jika ada commit lokal yang belum dipush, periksa isinya dan status remote sebelum melanjutkan. Jika checkout bersih dan tertinggal, gunakan `git pull --ff-only origin main` di branch main.
2. Akun baru memerlukan akses sendiri ke repository dan izin push. Perubahan belum di-commit hanya tersedia di folder kerja lama. Bila pindah mesin, pulihkan perubahan tersebut dari workspace lama jika ada. Jangan menyalin token atau konfigurasi akun ke proyek.
3. Untuk pekerjaan Expo, mulai dari skill `expo-overview` dan aturan dokumentasi di AGENTS.md. Periksa `adb devices -l` dan `npx @expo/agent-cli status`. HP fisik sebelumnya terdeteksi sebagai `CPH2387`. Sesuaikan nama jika perangkat berubah. Gunakan server proyek yang sudah aktif bila tersedia.
4. Untuk memulai Metro dan menguji aplikasi di HP fisik, jalankan perintah yang relevan dari root proyek. Ganti `/applications` dengan rute task yang sedang diuji.

```powershell
npx @expo/agent-cli dev --android --device CPH2387 --localhost --detach --wait-ready
npx @expo/agent-cli typecheck
npx @expo/agent-cli lint --no-cache
node --test tests/*.test.mjs
npx @expo/agent-cli smoke --android --route /applications
```

Jika reload memerlukan waktu lama, tunggu aplikasi tersambung kembali. Opsi `--no-reload` dapat membaca bundle lama. Pastikan perubahan terbaru benar-benar terlihat pada tangkapan layar sebelum menyimpulkan hasil.

## Pemeliharaan catatan

Ganti bagian **Posisi terakhir** setiap task. Cantumkan nomor task, perubahan yang sudah dibuat, pekerjaan tersisa, hasil uji, dan kendala. Gunakan `git log` untuk melihat hash terbaru sesudah commit. Jika sesi terhenti mendadak, periksa kondisi Git dan file lokal terlebih dahulu karena catatan mungkin belum sempat diperbarui.
