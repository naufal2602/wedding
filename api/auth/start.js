import { OAuth2Client } from "google-auth-library";
import { redis, createToken, oauthConfig, siteUrl } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return res.status(405).send("Method tidak diizinkan.");
  try {
    const config = oauthConfig(req);
    const state = createToken(24);
    await redis.set(`wedding:oauth_state:${state}`, { created_at: Date.now() }, { ex: 600 });
    const client = new OAuth2Client(config.clientId, config.clientSecret, config.redirectUri);
    const url = client.generateAuthUrl({
      scope: ["openid", "email", "profile"],
      state,
      prompt: "select_account",
      response_type: "code"
    });
    return res.redirect(302, url);
  } catch (error) {
    return res.status(500).send(error.message || "Gagal memulai login Google.");
  }
}
