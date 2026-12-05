# Wedding Invitation CMS — Google OAuth + Vercel + Upstash + Cloudinary

## Isi fitur
- Login Google khusus satu email admin.
- Dashboard CMS untuk nama pasangan, tanggal, teks, orang tua, detail acara, Google Maps, WhatsApp, Instagram.
- Upload foto utama, 3 foto galeri, dan musik melalui Cloudinary (atau isi URL file secara manual).
- Konten publik dibaca dari `/api/settings` dan tersimpan di Upstash Redis.
- Generate/hapus link tamu dan melihat RSVP.

## Deploy ke GitHub dan Vercel
1. Extract ZIP ini.
2. Upload **isi folder** ini ke root repository GitHub (jangan membuat folder project bersarang).
3. Import repository ke Vercel. Pada Settings > General, pastikan Root Directory menunjuk folder yang berisi `index.html`, `admin.html`, dan folder `api` (biasanya `.`).
4. Framework Preset: Other. Build Command dan Output Directory kosong/default.
5. Tambahkan Environment Variables berikut di Vercel (Production, dan Preview bila diperlukan):

### Wajib
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`
- `ADMIN_EMAIL` — email Google yang boleh menjadi admin.
- `SITE_URL` — domain utama, contoh `https://nama-project.vercel.app`, tanpa slash di akhir.
- `UPSTASH_REDIS_REST_URL`
- `UPSTASH_REDIS_REST_TOKEN`

### Untuk upload file dari dashboard (Cloudinary)
- `CLOUDINARY_CLOUD_NAME`
- `CLOUDINARY_API_KEY`
- `CLOUDINARY_API_SECRET`

Buat akun Cloudinary, ambil tiga nilai tersebut dari Dashboard > API Keys. API Secret hanya disimpan di Vercel, jangan ditaruh di frontend atau GitHub. Jika belum mengisi Cloudinary, dashboard tetap bisa menyimpan URL gambar/audio yang sudah di-host di tempat lain.

## Google OAuth
Di Google Cloud Console, buat OAuth Client ID dengan Application type `Web application`.
- Authorized JavaScript origins: `https://nama-project.vercel.app`
- Authorized redirect URI: `https://nama-project.vercel.app/api/auth/callback`

Ganti domain contoh dengan domain yang sama persis seperti `SITE_URL`. Setelah mengubah environment variables atau domain OAuth, lakukan Redeploy di Vercel.

## Tes setelah deployment
1. Buka `https://DOMAIN-KAMU/api/auth/callback` secara langsung. Endpoint ini seharusnya bukan Vercel 404; tanpa parameter OAuth akan mengarahkan ke `/admin.html?login=invalid_state`.
2. Buka `/api/settings`; harus mengembalikan JSON pengaturan default.
3. Buka `/admin.html`, login dengan email yang sama persis dengan `ADMIN_EMAIL`.
4. Simpan pengaturan, lalu buka halaman undangan utama untuk melihat perubahan.

## Jika callback masih Vercel 404
Ini biasanya berarti fungsi tidak masuk deployment. Pastikan `api/auth/callback.js` benar-benar berada di root project yang dipakai Vercel, bukan di subfolder ZIP/repository lain. Periksa Deployment > Source dan Root Directory. Pastikan `vercel.json` tetap ada dan tidak ada Output Directory statis yang mengabaikan fungsi `api`. Redirect URI Google yang salah biasanya menghasilkan error OAuth, bukan Vercel 404.

## Catatan keamanan
- Hanya `ADMIN_EMAIL` yang dapat mengakses dashboard dan endpoint perubahan.
- Jangan pernah mengunggah `GOOGLE_CLIENT_SECRET`, `UPSTASH_REDIS_REST_TOKEN`, atau `CLOUDINARY_API_SECRET` ke GitHub.
- Untuk perubahan data, endpoint menggunakan sesi HttpOnly dan verifikasi admin.
