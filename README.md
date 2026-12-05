# Website Undangan Pernikahan – Nurul & Husni

Website undangan digital statis, responsif, dan siap di-deploy ke GitHub Pages atau Vercel.

## Menjalankan lokal
Buka `index.html` di browser, atau jalankan local server:
```bash
python -m http.server 8000
```
Lalu buka `http://localhost:8000/?to=Amri`.

## Personalisasi nama tamu
Tambahkan query parameter `to` pada URL:
- `https://domainkamu.vercel.app/?to=Amri`
- `https://domainkamu.vercel.app/?to=Budi`
- `https://domainkamu.vercel.app/?to=Keluarga%20Budi`

Tombol **Buka Undangan** menutup halaman cover dan membuka halaman isi undangan. Nama tamu yang sama ditampilkan pada form RSVP.

## Bagian yang perlu diganti sebelum dipublikasikan
Edit `index.html`:
- Nama mempelai, tanggal, nama orang tua.
- Jam akad/resepsi.
- Nama gedung dan alamat.

Edit `script.js`:
- `weddingDate` sesuai tanggal dan jam acara.
- `WHATSAPP_NUMBER` menjadi nomor WhatsApp tuan rumah (format 62..., tanpa +).

## Foto dan musik
Letakkan foto sendiri di folder `assets/` dengan nama:
- `hero.jpg`
- `gallery-1.jpg`
- `gallery-2.jpg`
- `gallery-3.jpg`

Opsional, tambahkan `music.mp3` ke folder `assets/`. Gunakan musik yang memang Anda punya hak untuk menggunakannya. Jika file foto/musik belum ditambahkan, area foto menampilkan warna latar cadangan.

## Deploy ke Vercel
1. Ekstrak ZIP.
2. Upload folder project ke repository GitHub.
3. Di Vercel pilih **Add New → Project**, lalu import repository tersebut.
4. Framework Preset pilih **Other**; Build Command dan Output Directory dikosongkan/default.
5. Klik Deploy.

Tidak membutuhkan database atau environment variable.
