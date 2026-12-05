import { createHmac } from "node:crypto";
import { send, requireAdmin } from "./_lib.js";
export default async function handler(req,res) {
  if (req.method !== "POST") { res.setHeader("Allow","POST"); return send(res,405,{error:"Method tidak diizinkan."}); }
  if (!(await requireAdmin(req,res))) return;
  const { CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, CLOUDINARY_API_SECRET } = process.env;
  if (!CLOUDINARY_CLOUD_NAME || !CLOUDINARY_API_KEY || !CLOUDINARY_API_SECRET) return send(res,503,{error:"Konfigurasi Cloudinary belum lengkap di Vercel."});
  const timestamp = Math.floor(Date.now()/1000);
  const folder = "wedding-invitation";
  const toSign = `folder=${folder}&timestamp=${timestamp}${CLOUDINARY_API_SECRET}`;
  const signature = createHmac("sha1",CLOUDINARY_API_SECRET).update(toSign).digest("hex");
  return send(res,200,{cloudName:CLOUDINARY_CLOUD_NAME,apiKey:CLOUDINARY_API_KEY,timestamp,folder,signature});
}
