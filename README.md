# Wedding Invitation + Upstash Redis + Google Admin Login

## Fitur
- Halaman undangan personal menggunakan token tamu.
- Dashboard admin di `/admin.html`.
- Login admin menggunakan Google Identity Services.
- Hanya akun `c30109220094@aeu.edu.my` yang diizinkan.
- Generate/copy/hapus link tamu.
- RSVP tersimpan di Upstash Redis.

## 1. Siapkan Upstash Redis
Buat Redis database di https://console.upstash.com/ dan salin:
- REST URL
- REST Token

## 2. Buat Google OAuth Client ID
1. Buka https://console.cloud.google.com/.
2. Buat atau pilih Google Cloud project.
3. Buka Google Auth Platform / OAuth consent screen dan lengkapi konfigurasi aplikasi.
4. Pada Audience/Test users (jika aplikasi masih Testing), tambahkan `c30109220094@aeu.edu.my` sebagai test user. Jika akun berada di Google Workspace, kebijakan organisasi juga dapat memengaruhi login.
5. Buat OAuth Client ID dengan tipe **Web application**.
6. Pada Authorized JavaScript origins, tambahkan origin website Vercel, misalnya `https://nama-project.vercel.app` (tanpa path).
7. Jika memakai domain sendiri, tambahkan juga origin domain sendiri.
8. Salin Client ID yang berakhiran `.apps.googleusercontent.com`.

Client ID yang kamu berikan sudah dipasang di `admin.html`:
`524507112622-s1ndd67tgf9jfgoev5onm052anch5t9k.apps.googleusercontent.com`

Pastikan nilai `GOOGLE_CLIENT_ID` di Vercel sama persis. Client ID bukan rahasia; jangan menaruh Client Secret di frontend.

## 3. Environment Variables di Vercel
Project → Settings → Environment Variables, tambahkan:
- `UPSTASH_REDIS_REST_URL` = REST URL Upstash
- `UPSTASH_REDIS_REST_TOKEN` = REST Token Upstash
- `GOOGLE_CLIENT_ID` = OAuth Web Client ID yang sama dengan di admin.html
- `ADMIN_EMAIL` = `c30109220094@aeu.edu.my`
- `SITE_URL` = URL deployment, misalnya `https://nama-project.vercel.app`

Redeploy setelah menyimpan environment variables.

## 4. Deploy
Upload seluruh isi folder project ke root repository GitHub, lalu import/redeploy di Vercel. Pastikan folder `api/` berada sejajar dengan `index.html`.

## 5. Login admin
Buka `https://domainkamu.vercel.app/admin.html`, lalu login dengan Google `c30109220094@aeu.edu.my`. Akun Google lain ditolak oleh backend. Pembatasan email dilakukan di server setelah verifikasi ID token Google, bukan hanya pemeriksaan di browser.

## 6. Link tamu
Admin masukkan nama tamu → Generate Link → Copy. Link berbentuk `/?to=<token-acak>`. Nama tamu dan RSVP disimpan di Redis.

## Catatan
- Jangan memasukkan Google Client Secret, Redis REST Token, atau rahasia lain ke file frontend atau GitHub.
- `GOOGLE_CLIENT_ID` di Vercel harus sama persis dengan Client ID di `admin.html`.
- Jika OAuth consent screen masih Testing, akun admin harus ditambahkan sebagai test user.
- Jika pernah menggunakan versi password admin, hapus `ADMIN_PASSWORD` dari Vercel karena versi Google login ini tidak menggunakannya.
- Foto: tambahkan `assets/hero.jpg`, `gallery-1.jpg`, `gallery-2.jpg`, `gallery-3.jpg`; musik opsional `assets/music.mp3`.


## Tombol Admin di landing page
Landing page publik menampilkan tombol **Admin** di pojok kanan atas. Tombol tersebut membuka `admin.html`, yang meminta login Google. Hanya `c30109220094@aeu.edu.my` yang diterima; akun Google lain akan melihat pesan akses ditolak. Pemeriksaan email dilakukan kembali oleh backend saat mengakses endpoint admin.

## Konfigurasi Vercel
File `vercel.json` sengaja hanya berisi `{}` agar Vercel mendeteksi runtime Node.js secara otomatis. Jangan menambahkan `runtime: nodejs20.x` pada konfigurasi `functions`; format tersebut menyebabkan error `invalid_function_runtime`.
