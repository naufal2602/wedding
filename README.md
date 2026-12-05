# Wedding Invitation + Upstash Redis + Google OAuth Admin

## Fitur
- Halaman undangan personal menggunakan token tamu.
- Dashboard admin di `/admin.html`.
- Login Google menggunakan OAuth 2.0 Authorization Code Flow di backend.
- Hanya email `c30109220094@aeu.edu.my` yang diizinkan.
- Session admin disimpan di Upstash Redis dan dikirim melalui cookie HttpOnly, Secure, SameSite=Lax.
- Generate/copy/hapus link tamu dan membaca RSVP.

## 1. Siapkan Upstash Redis
Buat Redis database di https://console.upstash.com/ dan salin REST URL serta REST Token.

## 2. Konfigurasi Google OAuth
1. Buka https://console.cloud.google.com/auth/clients dan pilih project Google Cloud yang benar.
2. Buka OAuth Client bertipe **Web application** yang digunakan website.
3. Pastikan Authorized redirect URIs berisi URL callback yang persis sama dengan `SITE_URL` di Vercel, ditambah `/api/auth/callback`.
   Contoh untuk domain saat ini:
   `https://wedding-nnvvt02im-naufal2602.vercel.app/api/auth/callback`
4. Authorized JavaScript origins tidak digunakan oleh flow server-side ini. Boleh tetap menyimpan origin yang sudah pernah ditambahkan.
5. Pada bagian Client secrets, buat secret baru jika secret lama tidak dapat ditampilkan lagi. Salin secret saat dibuat dan simpan dengan aman.
6. Pastikan OAuth Audience / User type mengizinkan akun admin. Jika aplikasi External berstatus Testing, tambahkan email admin sebagai Test User. Jika Internal, akun admin harus berada dalam organisasi Workspace tersebut.

**Penting:** Redirect URI harus sama persis, termasuk `https`, domain, dan path `/api/auth/callback`. Jangan menambahkan slash di akhir.

## 3. Environment Variables di Vercel
Project → Settings → Environment Variables. Tambahkan atau perbarui untuk Production:

- `UPSTASH_REDIS_REST_URL` = REST URL Upstash
- `UPSTASH_REDIS_REST_TOKEN` = REST Token Upstash
- `GOOGLE_CLIENT_ID` = OAuth Web Client ID
- `GOOGLE_CLIENT_SECRET` = Client Secret yang baru dibuat di Google Cloud
- `ADMIN_EMAIL` = `c30109220094@aeu.edu.my`
- `SITE_URL` = domain utama Vercel, tanpa slash di akhir. Contoh: `https://wedding-nnvvt02im-naufal2602.vercel.app`

Jangan pernah memasukkan `GOOGLE_CLIENT_SECRET` ke HTML, JavaScript frontend, atau repository GitHub. Secret hanya disimpan di Environment Variables Vercel.

Setelah mengubah Environment Variables, lakukan Redeploy.

## 4. Deploy
Upload seluruh isi folder project ke root repository GitHub, lalu deploy/redeploy di Vercel. Pastikan folder `api/` berada sejajar dengan `index.html`.

## 5. Login admin
Buka `https://domainkamu.vercel.app/admin.html`, lalu klik **Sign in with Google**. Backend akan menerima authorization code di `/api/auth/callback`, menukarnya menggunakan Client ID + Client Secret, memverifikasi email, lalu membuat session cookie.

Hanya `c30109220094@aeu.edu.my` yang dapat login. Akun lain akan ditolak oleh backend.

## 6. Link tamu
Admin masukkan nama tamu → Generate Link → Copy. Link berbentuk `/?to=<token-acak>`. Nama tamu dan RSVP disimpan di Redis.

## Catatan keamanan
- Jangan commit Client Secret atau Upstash REST Token ke GitHub.
- Cookie session bersifat HttpOnly, Secure, dan SameSite=Lax.
- Session aktif selama 7 hari; logout menghapus session dari Redis dan cookie browser.
- `SITE_URL` harus menunjuk ke domain yang digunakan untuk membuka website. Gunakan domain production Vercel yang stabil jika tersedia, bukan preview deployment yang berubah setiap deploy.
