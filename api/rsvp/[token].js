import { redis, send } from "../_lib.js";

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return send(res, 405, { error: "Method tidak diizinkan." });
  }
  const token = String(req.query.token || "");
  if (!/^[a-f0-9]{18}$/.test(token)) return send(res, 400, { error: "Token tidak valid." });

  const attendance = req.body?.attendance;
  const count = Number(req.body?.count);
  if (!["Hadir", "Tidak dapat hadir"].includes(attendance) || !Number.isInteger(count) || count < 1 || count > 4) {
    return send(res, 400, { error: "Data RSVP tidak valid." });
  }

  try {
    const key = `wedding:guest:${token}`;
    const guest = await redis.get(key);
    if (!guest) return send(res, 404, { error: "Undangan tidak ditemukan." });
    guest.rsvp = attendance;
    guest.attendance_count = attendance === "Hadir" ? count : 0;
    guest.rsvp_updated_at = new Date().toISOString();
    await redis.set(key, guest);
    return send(res, 200, { success: true });
  } catch {
    return send(res, 500, { error: "Gagal menyimpan RSVP." });
  }
}
