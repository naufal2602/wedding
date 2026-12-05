import { randomBytes } from "node:crypto";
import { redis, send, requireAdmin, cleanName } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method === "GET") {
    if (!(await requireAdmin(req, res))) return;
    try {
      const tokens = await redis.smembers("wedding:guest_tokens");
      const guests = await Promise.all(tokens.map((token) => redis.get(`wedding:guest:${token}`)));
      return send(res, 200, { guests: guests.filter(Boolean) });
    } catch {
      return send(res, 500, { error: "Gagal mengambil data tamu." });
    }
  }

  if (req.method === "POST") {
    if (!(await requireAdmin(req, res))) return;
    const name = cleanName(req.body?.name);
    if (!name) return send(res, 400, { error: "Nama tamu wajib diisi." });

    try {
      const token = randomBytes(9).toString("hex");
      const guest = {
        token,
        name,
        rsvp: "pending",
        attendance_count: 0,
        created_at: new Date().toISOString()
      };
      await redis.set(`wedding:guest:${token}`, guest);
      await redis.sadd("wedding:guest_tokens", token);
      const siteUrl = (process.env.SITE_URL || `https://${req.headers.host}`).replace(/\/$/, "");
      return send(res, 201, { guest, url: `${siteUrl}/?to=${token}` });
    } catch {
      return send(res, 500, { error: "Gagal membuat link. Periksa koneksi Redis." });
    }
  }

  res.setHeader("Allow", "GET, POST");
  return send(res, 405, { error: "Method tidak diizinkan." });
}
