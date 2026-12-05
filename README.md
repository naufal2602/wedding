# Wedding Invitation Website

Website undangan pernikahan sederhana, responsif, dan siap di-deploy ke GitHub Pages atau Vercel.

## Isi project
- `index.html` — struktur halaman dan konten undangan
- `style.css` — desain responsif
- `script.js` — countdown, menu mobile, dan RSVP WhatsApp

## Cara menjalankan lokal
Tidak membutuhkan backend atau proses build.
1. Ekstrak file ZIP.
2. Buka folder project.
3. Buka `index.html` di browser.

Disarankan menggunakan ekstensi **Live Server** di VS Code untuk preview lokal.

## Hal yang wajib diganti sebelum publish
Cari dan ubah data contoh berikut di `index.html`:
- `Alya & Raka` — nama pasangan
- `Minggu, 20 Desember 2026` — tanggal acara
- Nama orang tua
- Nama dan alamat venue
- Link Google Maps
- Foto-foto contoh (saat ini memakai URL Unsplash)

Di `script.js`:
- Ubah `weddingDate` agar countdown sesuai tanggal dan jam acara.
- Ubah `whatsappNumber` menjadi nomor WhatsApp penerima dengan format internasional, contoh `6281234567890`.

## Deploy ke GitHub dan Vercel
1. Buat repository baru di GitHub.
2. Ekstrak ZIP, lalu upload seluruh isi folder project ke repository (pastikan `index.html` berada di root repository).
3. Buka https://vercel.com/ dan login menggunakan GitHub.
4. Klik **Add New → Project**, lalu import repository tadi.
5. Framework Preset: **Other**.
6. Build Command dan Output Directory: kosongkan (atau gunakan default static site Vercel).
7. Klik **Deploy**.

Setiap kali melakukan `git push` ke branch yang terhubung, Vercel akan otomatis melakukan deployment ulang.

## Catatan
- Website ini hanya frontend statis. Form RSVP membuka WhatsApp dengan pesan yang sudah terisi; pengunjung tetap menekan tombol kirim di WhatsApp.
- Foto dan font menggunakan layanan eksternal (Unsplash dan Google Fonts), jadi perlu koneksi internet.
- Nomor WhatsApp pada project masih nomor contoh. Ganti sebelum website dipublikasikan.
