import { cookieValue, redis, send } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") return send(res, 405, { error: "Method tidak diizinkan." });
  const sessionId = cookieValue(req, "wedding_admin_session");
  if (!sessionId) return send(res, 401, { error: "Belum login." });
  try {
    const session = await redis.get(`wedding:admin_session:${sessionId}`);
    const allowedEmail = (process.env.ADMIN_EMAIL || "c30109220094@aeu.edu.my").toLowerCase();
    if (!session || (session.email || "").toLowerCase() !== allowedEmail) return send(res, 401, { error: "Sesi tidak valid." });
    return send(res, 200, { email: session.email, name: session.name });
  } catch {
    return send(res, 500, { error: "Gagal memeriksa sesi admin." });
  }
}
