# Audit beta Android · 09.1

Untuk beta internal, gunakan akun uji dan dana simulasi. Prioritaskan pemulihan akun, akses dokumen dan status pembayaran sebelum memperluas peserta.

## Cakupan

Pemeriksaan kode mencakup 55 file halaman di `src/app`, tanpa layout. Ada 19 di grup pekerja, 18 perusahaan, 4 admin, 3 autentikasi, 2 legal dan 9 di luar grup. Beberapa file mengarah ke komponen yang sama.

| Area | Alur yang ditelusuri | Temuan dan tindak lanjut |
| --- | --- | --- |
| Tamu | Landing → Masuk, Buat akun, Lupa kata sandi, halaman legal | `AuthForm.tsx` menggunakan Supabase dan kode 6 digit. Email pernah diterima. Verifikasi di aplikasi, pemulihan dan masuk kembali dengan sandi baru masih perlu uji 09.3. |
| Pekerja | Beranda → Lowongan → Lamaran, Sampingan → Tugas, Profil → CV, Portofolio dan Boost | Pendaftaran lamaran dan bukti tugas memakai alur server untuk akun terhubung. Di `(jobseeker)/profile.tsx`, Verifikasi KTP, Privasi dan keamanan, serta Pusat bantuan hanya memunculkan pemberitahuan. Hilangkan pintasan kosong atau sediakan fungsi dan jalur bantuan sebelum beta eksternal. |
| Perusahaan | Beranda → Lowongan, Pelamar, Tugas, Bukti, Cari jasa | Penawaran dari `ConnectedProjects.tsx` memanggil `offer_project`. Uji satu penawaran sintetis hingga diterima dan statusnya tetap benar setelah kedua akun masuk kembali di 09.9. |
| Pekerja dan perusahaan | Chat, notifikasi, proyek dan ulasan | `useChats.ts` berlangganan perubahan Supabase. `useEmployer.ts` juga menyegarkan data saat aplikasi aktif. Uji pesan, status baca dan sambung ulang di dua sesi. Penilaian pemberi tugas dan perusahaan melalui `addRating` masih lokal. Jangan gunakan sebagai reputasi lintas akun. |
| Dompet | Isi saldo → Midtrans, tarik saldo, Boost, imbalan | `WalletForm.tsx` membuka checkout sandbox. `nyambi-midtrans` memakai endpoint sandbox. Penarikan dan saldo masih simulasi. Uji pembayaran dalam WebView sampai lunas, batal, kedaluwarsa dan pemulihan setelah koneksi terputus. Pastikan tiap pembayaran hanya dikreditkan sekali di 09.5. |
| Admin | Moderasi, penarikan, paket Boost, pengaturan | Panel Boost Freelancer memakai RPC admin. Di `(admin)/settings.tsx` pengaturan selain tema dan pratinjau pengumuman tidak mengubah server. Jangan mengandalkan sakelar pemeliharaan atau pendaftaran di sana untuk mengatur beta. |

## Perbaikan saat audit

- Hapus formulir tawaran dari detail karya milik pekerja. Kode lama hanya menampilkan pesan sukses. Jalur perusahaan tetap melalui Cari jasa → Ajukan penawaran.
- Ubah tombol penilaian perusahaan menjadi **Simpan lokal** sesuai penyimpanan di `useAppStore.ts`.

## Pemeriksaan lanjutan

1. **09.2 selesai.** Pintasan KTP, keamanan dan bantuan disembunyikan selama fungsinya belum tersedia. Tombol kembali memakai riwayat, lalu beranda sesuai peran jika riwayat kosong. Uji navigasi dari tautan eksternal dengan sesi setiap peran pada 09.9.
2. **09.3–4** Uji OTP dan pemulihan bersama pemilik. Dengan data sintetis, periksa unggahan Cloudinary, penggantian gambar, PDF privat dan perpindahan akun. Uji pemisahan dev dan produksi.
3. **09.6** Pendaftaran token di `_layout.tsx` menyimpan token di store. Jalur pengiriman push dari server ke perangkat belum ditemukan. Verifikasi penerimaan saat aplikasi tertutup pada build Android.
4. **09.9** Periksa tautan lama. `(employer)/pelamar/[id]` membuka daftar pelamar, `freelancer/[id]` membuka pencarian. Keduanya tidak memilih orang berdasarkan ID. `(jobseeker)/gig/index` menduplikasi sebagian layar `gig/[id]`. Tentukan kompatibilitas tautan sebelum menghapus atau mengalihkan rute.

## Cara memeriksa ulang

Jalankan `node --test tests/navigationAudit.test.mjs`. Tiga tes memeriksa deklarasi tab dan file tujuan, path literal internal dan grup peran, serta pembagian layar di Stack utama. Tes statis tidak menjalankan handler, memeriksa data parameter dinamis, atau membuktikan otorisasi server. Uji navigasi per peran tetap diperlukan.
