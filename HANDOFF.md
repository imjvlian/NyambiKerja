# Nyambi Kerja — catatan untuk melanjutkan sesi

Di akun baru, buka repository ini dan kirim pesan berikut.

> Baca AGENTS.md, HANDOFF.md, dan ROADMAP.md. Cek Git untuk pekerjaan yang terpotong, lalu lanjutkan dari posisi terakhir. Uji di HP fisik saya dan push setiap task selesai.

## Posisi terakhir

- Tahap 01–03 dan 04.1 selesai dalam simulasi lokal. Tab Pelamar memiliki akses pencarian freelancer dengan filter kota dan rating. Kartu menampilkan tarif layanan yang sesuai. Profil menampilkan layanan dan portofolio.
- Typecheck, lint, 42 tes dan smoke Android lulus. Pencarian, filter, hasil kosong, reset dan detail diperiksa di HP melalui rute sementara yang sudah dihapus. Navigasi penuh dari akun employer dan tema terang belum diuji di HP.
- **Berikutnya 04.2 — paket layanan.** Audit data layanan di `src/data/mock.ts`, tipe dan profil freelancer. Pertahankan kecocokan layanan dan harga di `src/utils/searchFreelancers.ts`. Bedakan satuan harga sebelum membandingkan paket. Pengajuan penawaran masuk 04.3.
- Referensi awal ada di `src/app/(employer)/applicants.tsx`, `src/app/(employer)/freelancers.tsx`, `src/app/(employer)/freelancer/[id].tsx`, `src/app/(employer)/post-gig.tsx`, `src/app/(jobseeker)/gigs.tsx`, dan `src/app/(jobseeker)/gig/[id].tsx`. Di PowerShell gunakan `Get-Content -LiteralPath` untuk nama file dengan kurung siku.
- Checklist utama dan urutan tahap ada di [ROADMAP.md](ROADMAP.md). Daftar pekerjaan Tahap 04 masih perlu divalidasi lewat audit.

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
