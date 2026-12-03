"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";

type Role = "cliente" | "administrador";
type DemoAccount = { username: string; salt: string; hash: string };
const ACCOUNT_KEY = "nexo-demo-client-accounts";

async function hashPassword(password: string, salt: string) {
  const data = new TextEncoder().encode(`${salt}:${password}`);
  const digest = await crypto.subtle.digest("SHA-256", data);
  return Array.from(new Uint8Array(digest), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

export default function AccessPage() {
  const [role, setRole] = useState<Role>("cliente");
  const [register, setRegister] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      if (role === "administrador") {
        const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
        if (!response.ok) throw new Error("Usuario o clave de administrador incorrectos. Revisa las variables ADMIN_USER y ADMIN_API_KEY.");
        localStorage.setItem("nexo-demo-session", JSON.stringify({ role: "administrador", username: username.trim() }));
        window.location.assign("/admin"); return;
      }
      const normalized = username.trim().toLowerCase();
      const accounts: DemoAccount[] = JSON.parse(localStorage.getItem(ACCOUNT_KEY) || "[]");
      const existing = accounts.find((account) => account.username === normalized);
      if (register) {
        if (existing) throw new Error("Ese usuario ya tiene una cuenta. Inicia sesión.");
        const salt = crypto.randomUUID();
        accounts.push({ username: normalized, salt, hash: await hashPassword(password, salt) });
        localStorage.setItem(ACCOUNT_KEY, JSON.stringify(accounts));
        localStorage.setItem("nexo-demo-session", JSON.stringify({ role: "cliente", username: normalized }));
        window.location.assign("/"); return;
      }
      if (!existing || existing.hash !== await hashPassword(password, existing.salt)) throw new Error("Usuario o clave incorrectos. Puedes crear una cuenta de demostración.");
      localStorage.setItem("nexo-demo-session", JSON.stringify({ role: "cliente", username: normalized }));
      window.location.assign("/");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "No se pudo iniciar sesión.");
    } finally { setBusy(false); }
  }

  return <main className="access-page"><header className="admin-top"><Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link><Link href="/">Volver a la tienda ↗</Link></header>
    <section className="access-card"><p className="eyebrow">CUENTA NEXO</p><h1>Bienvenido.</h1><p className="access-lead">Ingresa como cliente o administra el catálogo de la tienda.</p>
      <div className="access-role-tabs"><button className={role === "cliente" ? "selected" : ""} onClick={() => { setRole("cliente"); setMessage(""); }}>Cliente</button><button className={role === "administrador" ? "selected" : ""} onClick={() => { setRole("administrador"); setRegister(false); setMessage(""); }}>Administrador</button></div>
      <form className="access-form" onSubmit={submit}><label>Usuario<input autoComplete="username" value={username} onChange={(e) => setUsername(e.target.value)} required maxLength={80} placeholder={role === "cliente" ? "Tu correo o nombre de usuario" : "Usuario administrador"} /></label><label>Contraseña<input autoComplete={register ? "new-password" : "current-password"} type="password" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={8} maxLength={72} placeholder="Mínimo 8 caracteres" /></label>
        {role === "cliente" && <p className="access-note">{register ? "Cuenta de demostración: se guarda solo en este navegador." : "¿Aún no tienes cuenta?"} {!register && <button type="button" className="text-button" onClick={() => { setRegister(true); setMessage(""); }}>Regístrate rápido</button>}</p>}
        {role === "cliente" && register && <p className="access-note">Las cuentas de clientes son de prueba y no se sincronizan entre dispositivos.</p>}
        {role === "administrador" && <p className="access-note">El administrador inicia sesión con credenciales privadas configuradas por el propietario; el registro público de administradores está desactivado.</p>}
        {message && <p role="alert" className="access-error">{message}</p>}<button className="button button-dark access-submit" disabled={busy}>{busy ? "Verificando…" : register && role === "cliente" ? "Crear cuenta de cliente →" : "Iniciar sesión →"}</button>
      </form><small className="access-demo">Proyecto académico · No ingreses información sensible.</small>
    </section>
  </main>;
}
