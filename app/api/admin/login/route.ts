import { NextRequest, NextResponse } from "next/server";
import { getAdminCookie, hasDatabase } from "@/lib/admin-auth";

export async function POST(request: NextRequest) {
  if (!hasDatabase()) return NextResponse.json({ error: "El modo de demostración no requiere inicio de sesión." }, { status: 400 });
  const { password } = await request.json();
  const secret = process.env.ADMIN_API_KEY;
  if (!secret || typeof password !== "string" || password !== secret) {
    return NextResponse.json({ error: "Clave incorrecta." }, { status: 401 });
  }
  const cookie = getAdminCookie(secret);
  const response = NextResponse.json({ ok: true });
  response.cookies.set(cookie.name, cookie.value, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 8
  });
  return response;
}

export async function DELETE() {
  const response = NextResponse.json({ ok: true });
  response.cookies.delete("nexo_admin");
  return response;
}
