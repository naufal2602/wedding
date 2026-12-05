import { OAuth2Client } from "google-auth-library";
import { redis, createToken, oauthConfig, siteUrl, send } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Method tidak diizinkan." });
  const base = siteUrl(req);
  try {
    if (req.query.error) return res.redirect(302, `${base}/admin.html?login=cancelled`);
    const code = String(req.query.code || "");
    const state = String(req.query.state || "");
    if (!code || !state) return res.redirect(302, `${base}/admin.html?login=invalid_state`);

    const stateKey = `wedding:oauth_state:${state}`;
    const savedState = await redis.get(stateKey);
    await redis.del(stateKey);
    if (!savedState) return res.redirect(302, `${base}/admin.html?login=expired_state`);

    const config = oauthConfig(req);
    const client = new OAuth2Client(config.clientId, config.clientSecret, config.redirectUri);
    const { tokens } = await client.getToken(code);
    if (!tokens.id_token) return res.redirect(302, `${base}/admin.html?login=missing_token`);
    const ticket = await client.verifyIdToken({ idToken: tokens.id_token, audience: config.clientId });
    const payload = ticket.getPayload();
    const email = (payload?.email || "").toLowerCase();
    const allowedEmail = (process.env.ADMIN_EMAIL || "c30109220094@aeu.edu.my").toLowerCase();

    if (!payload?.email_verified || email !== allowedEmail) {
      return res.redirect(302, `${base}/admin.html?login=denied`);
    }

    const sessionId = createToken(32);
    const maxAge = 60 * 60 * 24 * 7;
    await redis.set(`wedding:admin_session:${sessionId}`, {
      email,
      name: payload.name || email,
      created_at: new Date().toISOString()
    }, { ex: maxAge });

    res.setHeader("Set-Cookie", `wedding_admin_session=${sessionId}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=${maxAge}`);
    return res.redirect(302, `${base}/admin.html?login=success`);
  } catch (error) {
    console.error("Google OAuth callback error:", error);
    return res.redirect(302, `${base}/admin.html?login=failed`);
  }
}
