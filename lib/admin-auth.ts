import { createHmac, timingSafeEqual } from "node:crypto";
import { NextRequest } from "next/server";

const COOKIE_NAME = "nexo_admin";

function sessionToken(secret: string) {
  return createHmac("sha256", secret).update("nexo-admin-session-v1").digest("hex");
}

export function hasAdminSession(request: NextRequest) {
  const secret = process.env.ADMIN_API_KEY;
  const token = request.cookies.get(COOKIE_NAME)?.value;
  if (!secret || !token) return false;
  const expected = Buffer.from(sessionToken(secret));
  const received = Buffer.from(token);
  return expected.length === received.length && timingSafeEqual(expected, received);
}

export function getAdminCookie(secret: string) {
  return { name: COOKIE_NAME, value: sessionToken(secret) };
}

export function hasDatabase() {
  return Boolean(process.env.SUPABASE_URL && process.env.SUPABASE_SERVICE_ROLE_KEY);
}

export async function supabaseRequest(path: string, init: RequestInit = {}) {
  const base = process.env.SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!base || !key) throw new Error("Supabase no está configurado.");
  const headers = new Headers(init.headers);
  headers.set("apikey", key);
  headers.set("Authorization", `Bearer ${key}`);
  headers.set("Content-Type", "application/json");
  return fetch(`${base.replace(/\/$/, "")}/rest/v1/${path}`, {
    ...init,
    headers,
    cache: "no-store"
  });
}
