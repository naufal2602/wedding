import { redis, send, requireAdmin } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "DELETE") {
    res.setHeader("Allow", "DELETE");
    return send(res, 405, { error: "Method tidak diizinkan." });
  }
  if (!(await requireAdmin(req, res))) return;
  const token = String(req.query.token || "");
  if (!/^[a-f0-9]{18}$/.test(token)) return send(res, 400, { error: "Token tidak valid." });

  try {
    await redis.del(`wedding:guest:${token}`);
    await redis.srem("wedding:guest_tokens", token);
    return send(res, 200, { success: true });
  } catch {
    return send(res, 500, { error: "Gagal menghapus tamu." });
  }
}
