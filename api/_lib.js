import { Redis } from "@upstash/redis";
import { OAuth2Client } from "google-auth-library";

export const redis = Redis.fromEnv();
const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

export function send(res, status, data) {
  res.status(status).json(data);
}

export async function requireAdmin(req, res) {
  const header = req.headers.authorization || "";
  const match = header.match(/^Bearer\s+(.+)$/i);
  if (!match || !process.env.GOOGLE_CLIENT_ID) {
    send(res, 401, { error: "Silakan login menggunakan akun Google admin." });
    return false;
  }

  try {
    const ticket = await googleClient.verifyIdToken({
      idToken: match[1],
      audience: process.env.GOOGLE_CLIENT_ID
    });
    const payload = ticket.getPayload();
    const allowedEmail = (process.env.ADMIN_EMAIL || "c30109220094@aeu.edu.my").toLowerCase();
    const email = (payload?.email || "").toLowerCase();

    if (!payload?.email_verified || email !== allowedEmail) {
      send(res, 403, { error: "Akun Google ini tidak memiliki akses admin." });
      return false;
    }
    return true;
  } catch {
    send(res, 401, { error: "Login Google tidak valid atau sudah kedaluwarsa. Silakan login kembali." });
    return false;
  }
}

export function cleanName(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, 100);
}
