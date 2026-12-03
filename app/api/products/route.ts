import { NextRequest, NextResponse } from "next/server";
import { demoProducts, Product } from "@/lib/products";
import { hasAdminSession, hasDatabase, supabaseRequest } from "@/lib/admin-auth";

const safe = (product: Product) => ({
  id: product.id,
  name: product.name,
  category: product.category,
  price: Number(product.price),
  stock: Number(product.stock),
  description: product.description,
  visual: product.visual || "phone",
  image: product.image || ""
});

export async function GET() {
  if (!hasDatabase()) return NextResponse.json({ mode: "demo", products: demoProducts });
  const response = await supabaseRequest("products?select=*&order=created_at.desc");
  if (!response.ok) return NextResponse.json({ error: "No se pudo leer el catálogo." }, { status: 502 });
  return NextResponse.json({ mode: "database", products: await response.json() });
}

export async function POST(request: NextRequest) {
  return writeProduct(request, "POST");
}

export async function PATCH(request: NextRequest) {
  return writeProduct(request, "PATCH");
}

export async function DELETE(request: NextRequest) {
  if (!hasDatabase() || !hasAdminSession(request)) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const { id } = await request.json();
  const response = await supabaseRequest(`products?id=eq.${encodeURIComponent(id)}`, { method: "DELETE" });
  if (!response.ok) return NextResponse.json({ error: "No se pudo eliminar el producto." }, { status: 502 });
  return NextResponse.json({ ok: true });
}

async function writeProduct(request: NextRequest, method: "POST" | "PATCH") {
  if (!hasDatabase() || !hasAdminSession(request)) return NextResponse.json({ error: "No autorizado." }, { status: 401 });
  const product = safe(await request.json() as Product);
  if (!product.name?.trim() || !product.category?.trim() || product.price < 0 || product.stock < 0) {
    return NextResponse.json({ error: "Revisa nombre, categoría, precio y stock." }, { status: 400 });
  }
  const path = method === "PATCH" ? `products?id=eq.${encodeURIComponent(product.id)}` : "products";
  const response = await supabaseRequest(path, {
    method,
    headers: { Prefer: "return=representation" },
    body: JSON.stringify(product)
  });
  if (!response.ok) return NextResponse.json({ error: "No se pudo guardar el producto." }, { status: 502 });
  return NextResponse.json({ product: (await response.json())[0] });
}
