# Wedding Invitation – Google OAuth Authorization Code Flow

## Deployment
1. Upload the contents of this folder directly to the root of your GitHub repository (the `api` folder must sit beside `index.html`).
2. In Vercel, set the Root Directory to the folder containing `index.html` and `api/`.
3. Add Production environment variables:
   - `GOOGLE_CLIENT_ID`
   - `GOOGLE_CLIENT_SECRET`
   - `ADMIN_EMAIL` (for example `c30109220094@aeu.edu.my`)
   - `SITE_URL` (the stable production domain, without a trailing slash)
   - `UPSTASH_REDIS_REST_URL`
   - `UPSTASH_REDIS_REST_TOKEN`
4. In Google Cloud OAuth client, add this exact Authorized redirect URI:
   `https://YOUR-STABLE-DOMAIN/api/auth/callback`
5. Redeploy after changing files or environment variables.

`GOOGLE_CLIENT_SECRET` must remain in Vercel Environment Variables only. Never commit it to GitHub or share it in chat.

## Diagnostics
The Redis client is initialized lazily during a request so a Redis configuration problem can be returned as an API error rather than crashing module initialization. Check Vercel Function Logs if an endpoint still returns 500.
