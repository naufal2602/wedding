import { redis, send } from "./_lib.js";

export default async function handler(req, res) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return send(res, 405, { error: "Method tidak diizinkan." });
  }
  const token = String(req.query.token || "").trim();
  if (!/^[a-f0-9]{18}$/.test(token)) return send(res, 400, { error: "Token undangan tidak valid." });

  try {
    const guest = await redis.get(`wedding:guest:${token}`);
    if (!guest) return send(res, 404, { error: "Undangan tidak ditemukan." });
    return send(res, 200, { name: guest.name, token: guest.token });
  } catch {
    return send(res, 500, { error: "Tidak dapat mengakses data undangan." });
  }
}
