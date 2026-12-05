import { redis, send, requireAdmin } from "./_lib.js";
const KEY = "wedding:site_settings";
const DEFAULTS = {
  bride_name: "Nurul", groom_name: "Husni", wedding_date: "2027-10-20", akad_time: "08.00 WIB – Selesai",
  reception_time: "11.00 WIB – Selesai", venue: "Nama Gedung / Lokasi Acara", address: "Alamat Lengkap",
  intro: "Dengan memohon rahmat dan ridho Allah SWT, kami bermaksud menyelenggarakan pernikahan putra-putri kami.",
  story: "Setiap pertemuan memiliki cerita. Dengan izin Allah, dua hati dipertemukan untuk melangkah bersama dalam ikatan suci pernikahan.",
  bride_parents: "Putri dari Bapak [Nama Ayah] & Ibu [Nama Ibu]", groom_parents: "Putra dari Bapak [Nama Ayah] & Ibu [Nama Ibu]",
  map_url: "https://maps.google.com/?q=Indonesia", whatsapp: "", instagram: "", hero_image: "", gallery_1: "", gallery_2: "", gallery_3: "", music_url: ""
};
export default async function handler(req,res) {
  res.setHeader("Cache-Control", "no-store");
  if (req.method === "GET") {
    try { const saved = await redis.get(KEY); return send(res,200,{settings:{...DEFAULTS,...(saved || {})}}); }
    catch { return send(res,500,{error:"Gagal mengambil pengaturan website. Periksa koneksi Upstash Redis."}); }
  }
  if (req.method === "PUT") {
    if (!(await requireAdmin(req,res))) return;
    const incoming = req.body || {};
    const clean = {};
    for (const key of Object.keys(DEFAULTS)) {
      const value = incoming[key];
      if (typeof value === "string") clean[key] = value.trim().slice(0, key.includes("image") || key.startsWith("gallery_") || key === "music_url" || key === "map_url" ? 2000 : 1000);
    }
    try { const previous = await redis.get(KEY) || {}; await redis.set(KEY,{...DEFAULTS,...previous,...clean}); return send(res,200,{success:true,settings:{...DEFAULTS,...previous,...clean}}); }
    catch { return send(res,500,{error:"Gagal menyimpan pengaturan."}); }
  }
  res.setHeader("Allow","GET, PUT"); return send(res,405,{error:"Method tidak diizinkan."});
}
