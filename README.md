# Wedding Invitation + Redis + Generate Link

Versi ini menambahkan backend API, Redis database, dashboard admin, link personal bertoken acak, dan penyimpanan RSVP.

## Arsitektur
- Frontend: HTML, CSS, JavaScript (website undangan dan admin).
- Backend: Vercel Serverless Functions (Node.js).
- Database: Upstash Redis.
- Hosting: Vercel.

## Setup Upstash Redis
1. Buat database Redis di https://console.upstash.com/.
2. Buka database → Details / REST API.
3. Salin REST URL dan REST Token.

## Environment Variables di Vercel
Tambahkan di Project Settings → Environment Variables:
- `UPSTASH_REDIS_REST_URL` = REST URL dari Upstash.
- `UPSTASH_REDIS_REST_TOKEN` = REST Token dari Upstash.
- `ADMIN_PASSWORD` = password dashboard admin yang kuat.
- `SITE_URL` = URL website, contoh `https://nama-project.vercel.app` (tanpa slash di akhir).

Redeploy setelah menambahkan environment variables.

## Deploy
1. Upload semua isi folder ini ke repository GitHub.
2. Import repository ke Vercel.
3. Framework Preset: Other.
4. Build Command: kosongkan; Output Directory: `.`.
5. Tambahkan environment variables di atas, lalu deploy.

## Menggunakan dashboard
Buka `https://domainkamu.vercel.app/admin.html`.
Masukkan `ADMIN_PASSWORD`.
Isi nama tamu lalu klik **Generate Link**. Link bisa disalin, dibuka, dan dikirim ke tamu.
Setiap tamu memiliki token acak yang disimpan di Redis. Nama tidak diekspos di URL.

## RSVP
Tamu membuka link personal dan mengonfirmasi kehadiran. Status RSVP dan jumlah tamu disimpan di Redis dan tampil di dashboard admin.

## Catatan konfigurasi
- Ubah nama pasangan, tanggal, detail acara, foto, dan teks di `index.html`.
- Ubah tanggal countdown di `script.js`.
- Ganti `WHATSAPP_NUMBER` tidak lagi diperlukan untuk RSVP versi Redis.
- Tambahkan foto ke `assets/`: `hero.jpg`, `gallery-1.jpg`, `gallery-2.jpg`, `gallery-3.jpg`.
- Musik opsional: `assets/music.mp3`.

## Catatan keamanan
Dashboard admin memakai password melalui header API. Jangan memasukkan password admin ke file frontend atau repository. Gunakan password kuat dan jangan membagikan URL `/admin.html` beserta password ke tamu.
