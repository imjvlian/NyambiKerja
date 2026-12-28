# Nyambi Kerja — catatan untuk melanjutkan sesi

Di akun baru, buka repository ini dan kirim pesan berikut.

> Baca AGENTS.md, HANDOFF.md, dan ROADMAP.md. Cek Git untuk pekerjaan yang terpotong, lalu lanjutkan dari posisi terakhir. Uji di HP fisik saya dan push setiap task selesai.

## Posisi terakhir

- Tahap 01–07 selesai dalam simulasi lokal. Tahap 08.1–08.7 selesai di kode. Baca BACKEND.md dan ROADMAP.md. Pemilik mengonfirmasi pemasangan templat OTP 6 digit.
- Migrasi 20261228215400 diterapkan di nyambi-kerja-dev. Cocokkan --remote=<ref> dengan .env.local. Login, registrasi, pemulihan dan sesi memakai Supabase. Sesi demo lama di HP dipertahankan sampai pemilik keluar sendiri. Jangan logout atau mengirim email untuk pengujian. Setelah logout perlu akun Supabase.
- Typecheck, lint, 132 tes dan smoke Android lulus. Formulir diperiksa lewat rute sementara yang sudah dihapus. Supabase menerima satu permintaan OTP untuk akun uji pencari kerja tanpa kata sandi atas izin pemilik. Jangan kirim lagi tanpa izin baru. Login lintas perangkat dan pemulihan sesi belum diuji. Uji dengan akun khusus bila diizinkan.
- **Posisi lanjut** — 08.8 dompet simulasi, boost, moderasi dan admin. Migrasi chat 20261229000000 diterapkan, tes SQL rollback dan tampilan inbox demo di HP lulus. Pemilik sudah menghubungkan Brevo. Host SMTP terdeteksi di dev. Uji OTP dengan izin dan dua akun khusus pada 08.9. Migrasi 20261228234500 diterapkan dan uji SQL freelance lulus. Tampilan pencarian proyek diperiksa dengan data sintetis. Tidak ada unggahan, lamaran atau transaksi nyata selama tes. Akun demo HP tetap aktif. Layar Sampingan dan detail tugas diperiksa. Jangan tampilkan profil privat di direktori tanpa persetujuan pekerja. Migrasi 20261228232500 dan Edge Function nyambi-images diterapkan di dev. Tes SQL tugas dan pratinjau dengan Cloudinary simulasi lulus. Lihat BACKEND.md untuk batasan saldo dan akses bukti. Migrasi 20261228231000 dan 20261228231500 diterapkan. Tes SQL rekrutmen dengan rollback lulus. Halaman Lamaran saya dan Lowongan diperiksa di HP demo. Uji salinan CV dan sinkronisasi dua akun nyata masih tertunda. Profil, preferensi, perusahaan, portofolio dan CV terhubung. Formulir unggah portofolio dan daftar lowongan diperiksa pada HP demo. Ketiga nama konfigurasi Cloudinary tersedia. Migrasi 20261228225000 dan Edge Function nyambi-images diterapkan di dev. Uji SQL lulus, fungsi menolak permintaan kosong tanpa sesi dengan 401. Belum menguji kredensial Cloudinary dengan unggahan langsung. Baca BACKEND.md. Jangan mengunggah data akun pengguna untuk pengujian.
- Dompet simulasi memakai src/utils/wallet.ts dan src/store/useAppStore.ts. Cache akun terhubung dipisahkan menurut ID Auth dan peran. Jangan menguji transaksi pada akun pengguna.
- Chat kedua peran menggunakan `src/hooks/useChats.ts`, `src/utils/chats.ts` dan `src/store/useAppStore.ts`. Jangan kirim pesan atau ubah data pengguna untuk menguji. Gunakan data terisolasi.
- Proyek freelance tersedia dari Pelamar dan Sampingan. Tombol Simulasikan pihak lain hanya mengganti peran dalam proyek lokal. Lihat `tests/projectFlow.test.mjs` untuk alur dari paket hingga ulasan.

## Kondisi aplikasi

- Expo SDK 58, React Native, Expo Router, NativeWind, Zustand dan AsyncStorage. Periksa versi aktual di `package.json`. Proyek menggunakan npm dan `package-lock.json`. Gunakan Node 24 untuk tes yang mengimpor TypeScript.
- Sumber data contoh ada di `src/data/mock.ts`. Periksa `src/store/useAppStore.ts`, `src/types/index.ts`, dan `src/utils/recruitment.ts` untuk status dan aturan alur. Backend produksi belum tersedia.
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
