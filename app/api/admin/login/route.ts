import { NextRequest, NextResponse } from "next/server";
import { getAdminCookie, hasAdminSession } from "@/lib/admin-auth";

export function GET(request: NextRequest) {
  return NextResponse.json({ authenticated: hasAdminSession(request) });
}

export async function POST(request: NextRequest) {
  const { username, password } = await request.json();
  const secret = process.env.ADMIN_API_KEY;
  const adminUser = process.env.ADMIN_USER || "admin";
  if (!secret || typeof username !== "string" || username !== adminUser || typeof password !== "string" || password !== secret) {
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
