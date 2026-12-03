"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { categories, demoProducts, formatPrice, Product } from "@/lib/products";
import { LogoutButton } from "@/app/components/logout-button";

type Mode = "demo" | "database";
const KEY = "nexo-products";
const blank = (): Omit<Product, "id"> => ({ name: "", category: "iPhone", price: 0, stock: 0, description: "", visual: "phone", image: "" });

export default function AdminPage() {
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [mode, setMode] = useState<Mode>("demo");
  const [form, setForm] = useState(blank());
  const [editing, setEditing] = useState<string | null>(null);
  const [adminReady, setAdminReady] = useState(false);
  const [password, setPassword] = useState("");
  const [username, setUsername] = useState("");
  const [imageBusy, setImageBusy] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    fetch("/api/admin/login").then((response) => response.json()).then((data) => {
      if (data.authenticated) setAdminReady(true);
    }).catch(() => setAdminReady(false));
    fetch("/api/products").then((r) => r.json()).then((data) => {
      setMode(data.mode);
      setProducts(data.mode === "demo" && localStorage.getItem(KEY) ? JSON.parse(localStorage.getItem(KEY)!) : data.products);
    }).catch(() => setProducts(demoProducts));
  }, []);

  async function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ username, password }) });
    if (!response.ok) { setMessage("Usuario o clave incorrectos. Revisa ADMIN_USER y ADMIN_API_KEY en Vercel."); return; }
    localStorage.setItem("nexo-demo-session", JSON.stringify({ role: "administrador", username: username.trim() }));
    setAdminReady(true); setPassword(""); setMessage("");
  }

  function startEdit(product: Product) {
    setEditing(product.id);
    setForm({ name: product.name, category: product.category, price: product.price, stock: product.stock, description: product.description, visual: product.visual, image: product.image || "" });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function chooseImage(file?: File) {
    if (!file) return;
    if (!file.type.startsWith("image/") || file.size > 4 * 1024 * 1024) { setMessage("Elige una imagen de hasta 4 MB."); return; }
    setImageBusy(true); setMessage("");
    try {
      let image: string;
      if (mode === "database") {
        const body = new FormData(); body.append("file", file);
        const response = await fetch("/api/admin/upload", { method: "POST", body });
        const data = await response.json();
        if (!response.ok) throw new Error(data.error || "No se pudo cargar la imagen.");
        image = data.url;
      } else {
        image = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader(); reader.onload = () => resolve(String(reader.result)); reader.onerror = () => reject(new Error("No se pudo leer la imagen.")); reader.readAsDataURL(file);
        });
      }
      setForm((current) => ({ ...current, image })); setMessage("Imagen lista para guardar.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "No se pudo cargar la imagen."); }
    finally { setImageBusy(false); }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const product: Product = { ...form, id: editing || `nexo-${Date.now()}` };
    if (mode === "demo") {
      const next = editing ? products.map((p) => p.id === editing ? product : p) : [product, ...products];
      setProducts(next); localStorage.setItem(KEY, JSON.stringify(next));
      setMessage("Producto guardado en este navegador.");
    } else {
      const response = await fetch("/api/products", { method: editing ? "PATCH" : "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(product) });
      if (!response.ok) { setMessage("No se pudo guardar. Inicia sesión como administrador y revisa la configuración."); return; }
      const data = await response.json();
      const next = editing ? products.map((p) => p.id === editing ? data.product : p) : [data.product, ...products];
      setProducts(next); setMessage("Producto guardado en Supabase.");
    }
    setForm(blank()); setEditing(null);
  }

  async function deleteProduct(id: string) {
    if (!window.confirm("¿Eliminar este producto del catálogo?")) return;
    if (mode === "demo") {
      const next = products.filter((product) => product.id !== id);
      setProducts(next); localStorage.setItem(KEY, JSON.stringify(next)); setMessage("Producto eliminado de este navegador.");
    } else {
      const response = await fetch("/api/products", { method: "DELETE", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ id }) });
      if (!response.ok) { setMessage("No se pudo eliminar. Revisa tu sesión y permisos."); return; }
      setProducts(products.filter((product) => product.id !== id)); setMessage("Producto eliminado de Supabase.");
    }
  }

  return <main className="admin-page"><header className="admin-top"><Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link><div><Link href="/dashboard">Dashboard</Link><Link href="/">Volver a la tienda ↗</Link><LogoutButton isAdmin className="admin-logout-button" /></div></header>
    <section className="admin-intro"><p className="eyebrow">CENTRO DE CONTROL · {mode === "demo" ? "MODO DEMOSTRACIÓN" : "SUPABASE"}</p><h1>Administra tu catálogo.</h1><p>Agrega, edita y actualiza productos de la colección Nexo Select.</p></section>
    {!adminReady && <form className="admin-login" onSubmit={login}><div><p className="eyebrow">ACCESO DE ADMINISTRADOR</p><h2>Inicia sesión para gestionar</h2><p>Usa el usuario y la clave configurados por el propietario.</p></div><div><input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="Usuario administrador" required /><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Clave de administrador" required /><button className="button button-dark">Entrar →</button>{message && <p className="admin-message">{message}</p>}</div></form>}
    {adminReady && <div className="admin-layout"><section className="admin-form-card"><div className="admin-card-heading"><div><p className="eyebrow">{editing ? "EDITAR PRODUCTO" : "NUEVO PRODUCTO"}</p><h2>{editing ? "Actualiza los detalles." : "Añade a la colección."}</h2></div><span>01 / CRUD</span></div><form onSubmit={save} className="product-form"><label>Nombre del producto<input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required maxLength={90} placeholder="Ej. iPhone 16" /></label><div className="form-two"><label>Categoría<select value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>{categories.filter((c) => c !== "Todos").map((c) => <option key={c}>{c}</option>)}</select></label><label>Precio referencial (S/)<input type="number" min="0" step="1" value={form.price} onChange={(e) => setForm({ ...form, price: Number(e.target.value) })} required /></label></div><div className="form-two"><label>Stock<input type="number" min="0" step="1" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} required /></label><label>Ilustración<select value={form.visual} onChange={(e) => setForm({ ...form, visual: e.target.value })}><option value="phone">Teléfono</option><option value="laptop">Laptop</option><option value="tablet">Tablet</option><option value="audio">Audio</option><option value="watch">Reloj</option></select></label></div><label>Imagen del producto<input type="file" accept="image/*" onChange={(e) => chooseImage(e.target.files?.[0])} disabled={imageBusy} /><small>Hasta 4 MB. {mode === "demo" ? "Se conserva en este navegador." : "Se almacena en Supabase Storage."}</small></label>{form.image && <div className="admin-image-preview"><img src={form.image} alt="Vista previa de imagen del producto" /><button type="button" className="text-button" onClick={() => setForm({ ...form, image: "" })}>Quitar imagen</button></div>}<label>Descripción<textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={3} maxLength={220} placeholder="Describe brevemente el producto" /></label><div className="form-actions"><button className="button button-dark" disabled={imageBusy}>{editing ? "Guardar cambios" : "Crear producto"} <span>→</span></button>{editing && <button type="button" className="button button-outline" onClick={() => { setEditing(null); setForm(blank()); }}>Cancelar</button>}</div>{message && <p className="admin-message">{message}</p>}</form></section>
      <section className="admin-list-card"><div className="admin-card-heading"><div><p className="eyebrow">INVENTARIO</p><h2>{products.length} productos</h2></div><span>02 / CATÁLOGO</span></div><div className="inventory-list">{products.map((product) => <article key={product.id} className="inventory-row"><div className="inventory-icon visual-phone">{product.image ? <img src={product.image} alt="" /> : <span>{product.visual.includes("laptop") ? "▰" : product.visual.includes("audio") ? "◖◗" : product.visual.includes("watch") ? "◉" : "▯"}</span>}</div><div className="inventory-info"><b>{product.name}</b><small>{product.category} · {product.stock} disponibles</small></div><strong>{formatPrice(product.price)}</strong><div className="inventory-actions"><button onClick={() => startEdit(product)}>Editar</button><button className="delete-action" onClick={() => deleteProduct(product.id)}>Eliminar</button></div></article>)}</div><p className="inventory-foot">{mode === "demo" ? "Los cambios de demostración se guardan en el navegador actual." : "Los cambios se guardan en la tabla products de Supabase."}</p></section></div>}
    <p className="admin-disclaimer">Nexo es un proyecto académico independiente. No está afiliado, patrocinado ni autorizado por Apple Inc. Este sistema no procesa pagos reales.</p>
  </main>;
}
