import { cookieValue, redis, send } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") return send(res, 405, { error: "Method tidak diizinkan." });
  const sessionId = cookieValue(req, "wedding_admin_session");
  if (sessionId) {
    try { await redis.del(`wedding:admin_session:${sessionId}`); } catch { /* cookie tetap dihapus */ }
  }
  res.setHeader("Set-Cookie", "wedding_admin_session=; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=0");
  return send(res, 200, { success: true });
}
