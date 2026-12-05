import { Redis } from "@upstash/redis";
import { randomBytes } from "node:crypto";

// Initialize Redis lazily inside the request, not while Vercel imports the
// function module. This prevents a missing/misconfigured env var from causing
// an opaque FUNCTION_INVOCATION_FAILED before the handler can return an error.
let redisClient;
function getRedisClient() {
  if (!redisClient) redisClient = Redis.fromEnv();
  return redisClient;
}
export const redis = new Proxy({}, {
  get(_target, property) {
    const client = getRedisClient();
    const value = client[property];
    return typeof value === "function" ? value.bind(client) : value;
  }
});

export function send(res, status, data) {
  res.status(status).json(data);
}

export function siteUrl(req) {
  return (process.env.SITE_URL || `${req.headers["x-forwarded-proto"] || "https"}://${req.headers.host}`).replace(/\/$/, "");
}

export function oauthConfig(req) {
  const { GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET } = process.env;
  if (!GOOGLE_CLIENT_ID || !GOOGLE_CLIENT_SECRET) {
    throw new Error("GOOGLE_CLIENT_ID dan GOOGLE_CLIENT_SECRET belum diatur di Vercel.");
  }
  return {
    clientId: GOOGLE_CLIENT_ID,
    clientSecret: GOOGLE_CLIENT_SECRET,
    redirectUri: `${siteUrl(req)}/api/auth/callback`
  };
}

export function cookieValue(req, name) {
  const cookieHeader = req.headers.cookie || "";
  const part = cookieHeader.split(";").map(v => v.trim()).find(v => v.startsWith(`${name}=`));
  return part ? decodeURIComponent(part.slice(name.length + 1)) : "";
}

export async function requireAdmin(req, res) {
  const sessionId = cookieValue(req, "wedding_admin_session");
  if (!sessionId) {
    send(res, 401, { error: "Sesi admin tidak ditemukan. Silakan login kembali." });
    return false;
  }

  try {
    const session = await redis.get(`wedding:admin_session:${sessionId}`);
    const email = (session?.email || "").toLowerCase();
    const allowedEmail = (process.env.ADMIN_EMAIL || "c30109220094@aeu.edu.my").toLowerCase();
    if (!session || email !== allowedEmail) {
      send(res, 401, { error: "Sesi tidak valid atau sudah kedaluwarsa. Silakan login kembali." });
      return false;
    }
    return true;
  } catch {
    send(res, 500, { error: "Tidak dapat memverifikasi sesi admin. Periksa koneksi Upstash Redis." });
    return false;
  }
}

export function createToken(bytes = 32) {
  return randomBytes(bytes).toString("hex");
}

export function cleanName(value) {
  if (typeof value !== "string") return "";
  return value.trim().replace(/\s+/g, " ").slice(0, 100);
}
