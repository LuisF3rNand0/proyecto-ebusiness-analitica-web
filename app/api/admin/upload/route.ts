import { NextRequest, NextResponse } from "next/server";
import { hasAdminSession } from "@/lib/admin-auth";

export const runtime = "nodejs";

export async function POST(request: NextRequest) {
  if (!hasAdminSession(request)) return NextResponse.json({ error: "Inicia sesión como administrador." }, { status: 401 });
  const form = await request.formData();
  const file = form.get("file");
  if (!(file instanceof File) || !file.type.startsWith("image/") || file.size > 4 * 1024 * 1024) {
    return NextResponse.json({ error: "Selecciona una imagen menor de 4 MB." }, { status: 400 });
  }
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) return NextResponse.json({ error: "Configura Supabase Storage para publicar imágenes." }, { status: 503 });
  const bucket = process.env.SUPABASE_STORAGE_BUCKET || "product-images";
  const ext = file.type.split("/")[1]?.replace(/[^a-z0-9]/gi, "") || "jpg";
  const objectPath = `products/${crypto.randomUUID()}.${ext}`;
  const response = await fetch(`${base.replace(/\/$/, "")}/storage/v1/object/${bucket}/${objectPath}`, {
    method: "POST",
    headers: { apikey: key, Authorization: `Bearer ${key}`, "Content-Type": file.type, "x-upsert": "true" },
    body: await file.arrayBuffer()
  });
  if (!response.ok) return NextResponse.json({ error: "No se pudo cargar la imagen en Supabase Storage." }, { status: 502 });
  const publicUrl = `${base.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${objectPath}`;
  return NextResponse.json({ url: publicUrl });
}
