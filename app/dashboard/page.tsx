"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatPrice, Product } from "@/lib/products";
import { LogoutButton } from "@/app/components/logout-button";

type EventRow = { event: string; at: string };
type Order = {
  id: string;
  total: number;
  createdAt: string;
  quantity: number;
  customerName?: string;
  email?: string;
  address?: string;
  district?: string;
  reference?: string;
  phone?: string;
  status?: number;
};

export default function DashboardPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [inventoryStatus, setInventoryStatus] = useState("Cargando inventario…");
  const [ga, setGa] = useState<Record<string, number> | null>(null);
  const [sourceFile, setSourceFile] = useState("");
  const [importError, setImportError] = useState("");
  async function importCsv(file: File) {
    try {
      const text = await file.text();
      const rows = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter(line => line.trim() && !line.startsWith("#"));
      const split = (line: string) => (line.match(/("(?:[^"\n]|"")*"|[^,;]+)([,;]|$)/g) || []).map(cell => cell.replace(/[,;]$/, "").replace(/^"|"$/g, "").replace(/""/g, '"').trim());
      const headerIndex = rows.findIndex(line => /Event name|Nombre del evento/i.test(line) && /Event count|Número de eventos|Recuento de eventos/i.test(line));
      if (headerIndex < 0) throw new Error("Exporta el informe de eventos de GA4 con Nombre del evento y Número de eventos.");
      const header = split(rows[headerIndex]);
      const nameIndex = header.findIndex(x => /^(Event name|Nombre del evento)$/i.test(x));
      const countIndex = header.findIndex(x => /^(Event count|Número de eventos|Recuento de eventos)$/i.test(x));
      if (nameIndex < 0 || countIndex < 0) throw new Error("No se reconocen las columnas del CSV.");
      const counts: Record<string, number> = {};
      for (const row of rows.slice(headerIndex + 1)) {
        const cells = split(row);
        const name = cells[nameIndex];
        if (!name || !/^[a-z][a-z0-9_]*$/.test(name)) continue;
        const value = Number(cells[countIndex]);
        if (!Number.isSafeInteger(value) || value < 0) throw new Error("Los recuentos deben ser enteros sin separadores de miles.");
        counts[name] = (counts[name] || 0) + value;
      }
      if (!Object.keys(counts).length) throw new Error("El archivo no contiene eventos válidos.");
      setGa(counts); setSourceFile(file.name); setImportError("");
    } catch (error) { setImportError(error instanceof Error ? error.message : "No se pudo leer el CSV."); }
  }

  useEffect(() => {
    fetch("/api/admin/login").then((response) => response.json()).then((data) => {
      if (!data.authenticated) window.location.replace("/acceso");
    }).catch(() => window.location.replace("/acceso"));
    setEvents(JSON.parse(localStorage.getItem("nexo-events") || "[]"));
    setOrders(JSON.parse(localStorage.getItem("nexo-orders") || "[]"));
    fetch("/api/products", { cache: "no-store" }).then(async response => {
      if (!response.ok) throw new Error();
      const data = await response.json();
      setProducts(data.products);
      setInventoryStatus(data.mode === "database" ? "Inventario de Supabase" : "Catálogo de demostración");
    }).catch(() => setInventoryStatus("No se pudo consultar el inventario. Recarga para reintentar."));
  }, []);

  function updateOrderStatus(id: string, status: number) {
    const next = orders.map((order) => order.id === id ? { ...order, status } : order);
    setOrders(next);
    localStorage.setItem("nexo-orders", JSON.stringify(next));
  }

  const metrics = useMemo(() => {
    const count = (name: string) => ga ? (ga[name] || 0) : events.filter((event) => event.event === name).length;
    const views = count("view_item");
    const adds = count("add_to_cart");
    const checkouts = count("begin_checkout");
    const purchases = count("demo_purchase");
    const conv = views ? Math.round((purchases / views) * 1000) / 10 : 0;
    const stock = products.reduce((sum, product) => sum + Number(product.stock || 0), 0);
    const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    return { views, adds, checkouts, purchases, conv, stock, revenue };
  }, [events, orders, products, ga]);

  const max = Math.max(metrics.views, metrics.adds, metrics.checkouts, metrics.purchases, 1);
  const funnel = [
    { label: "Vistas de producto", value: metrics.views, color: "#bba7ff" },
    { label: "Añadidos a bolsa", value: metrics.adds, color: "#9274ec" },
    { label: "Inicio de checkout", value: metrics.checkouts, color: "#6c4ecb" },
    { label: "Pedidos registrados", value: metrics.purchases, color: "#37246f" }
  ].map((step, index, stages) => ({
    ...step,
    rate: index === 0 || !stages[index - 1].value
      ? null
      : Math.round((step.value / stages[index - 1].value) * 100)
  }));
  const stageRates = [
    { label: "Vistas → bolsa", rate: funnel[1].rate },
    { label: "Bolsa → checkout", rate: funnel[2].rate },
    { label: "Checkout → pedido", rate: funnel[3].rate }
  ];
  const lowStockProducts = products.filter((product) => product.stock <= 5);
  const sortedProducts = [...products].sort((a, b) => a.stock - b.stock);
  const maxStock = Math.max(...products.map((product) => Number(product.stock || 0)), 1);
  const recommendations: { title: string; detail: string; href: string; tone: "warning" | "info" }[] = [];

  if (lowStockProducts.length) {
    recommendations.push({
      title: `Revisar ${lowStockProducts.length} producto${lowStockProducts.length === 1 ? "" : "s"} con stock bajo`,
      detail: "Prioriza la reposición antes de impulsar su promoción.",
      href: "/admin",
      tone: "warning"
    });
  }
  if (metrics.checkouts > metrics.purchases && metrics.checkouts > 0) {
    recommendations.push({
      title: "Hay inicios de compra sin pedido registrado",
      detail: "Revisa la claridad de los pasos de compra, pagos y entrega.",
      href: "/",
      tone: "info"
    });
  } else if (metrics.adds > 0 && metrics.checkouts === 0) {
    recommendations.push({
      title: "Los productos añadidos no avanzan al checkout",
      detail: "Comprueba que el acceso al carrito y las condiciones de entrega sean fáciles de encontrar.",
      href: "/",
      tone: "info"
    });
  }
  if (!metrics.views) {
    recommendations.push({
      title: "Aún no hay vistas de producto registradas",
      detail: "Explora el catálogo para verificar la medición o importa un informe de GA4.",
      href: "#fuente-datos",
      tone: "info"
    });
  }

  const eventLabels: Record<string, string> = {
    view_item: "Vista de producto",
    add_to_cart: "Añadido a bolsa",
    begin_checkout: "Inicio de checkout",
    demo_purchase: "Pedido de prueba",
    intencion_compra: "Intención de compra"
  };

  return <main className="dashboard-page dashboard-shell">
    <header className="admin-top dashboard-topbar">
      <Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link>
      <div><Link href="/admin">Administración</Link><Link href="/">Volver a la tienda ↗</Link><LogoutButton isAdmin className="admin-logout-button" /></div>
    </header>

    <section className="dashboard-heading">
      <div>
        <p className="eyebrow">ANALÍTICA · COMERCIO ELECTRÓNICO</p>
        <h1>Panel de control</h1>
        <p>Actividad, conversión e inventario para priorizar tus siguientes acciones.</p>
      </div>
      <div className="dashboard-heading-actions">
        <span className="dashboard-source-badge"><i />{ga ? "Informe GA4 importado" : "Datos de este navegador"}</span>
        <Link className="dashboard-manage-link" href="/admin">Gestionar catálogo <span>↗</span></Link>
      </div>
    </section>

    <section className="dashboard-source-strip" id="fuente-datos">
      <div className="dashboard-source-copy">
        <span className="dashboard-source-icon">↗</span>
        <div>
          <strong>Fuente de datos</strong>
          <p>{ga ? `CSV: ${sourceFile}. Recuentos del período seleccionado en GA4.` : "Actividad local de prueba; no representa a todos los visitantes."}</p>
        </div>
      </div>
      <div className="dashboard-source-actions">
        <label className="dashboard-import-button" htmlFor="ga4-import">Importar CSV de GA4<input id="ga4-import" type="file" accept=".csv,text/csv" onChange={(event) => { const file = event.target.files?.[0]; if (file) void importCsv(file); }} /></label>
        {ga && <button className="dashboard-reset-button" onClick={() => { setGa(null); setSourceFile(""); }}>Ver actividad local</button>}
        <a href="https://analytics.google.com/analytics/web/#/a414226964p566744820/" target="_blank" rel="noreferrer">Abrir GA4 ↗</a>
      </div>
      {importError && <p className="dashboard-import-error" role="alert">{importError}</p>}
    </section>

    <section className="dashboard-kpi-grid" aria-label="Indicadores principales">
      <article className="dashboard-kpi">
        <div><span>Vistas de producto</span><i>◉</i></div>
        <strong>{metrics.views}</strong>
        <small>Interés registrado en el catálogo</small>
      </article>
      <article className="dashboard-kpi">
        <div><span>Añadidos a bolsa</span><i>＋</i></div>
        <strong>{metrics.adds}</strong>
        <small>{metrics.views ? `${Math.round(metrics.adds / metrics.views * 100)}% respecto a vistas` : "Intenciones de compra registradas"}</small>
      </article>
      <article className="dashboard-kpi">
        <div><span>Inicios de checkout</span><i>→</i></div>
        <strong>{metrics.checkouts}</strong>
        <small>Clientes que iniciaron el proceso</small>
      </article>
      <article className="dashboard-kpi dashboard-kpi-highlight">
        <div><span>Ingresos locales</span><i>↗</i></div>
        <strong>{ga ? "—" : formatPrice(metrics.revenue)}</strong>
        <small>{ga ? "Importe no incluido en el CSV" : `${orders.length} pedidos guardados en este navegador`} · {metrics.purchases} eventos de pedido · {metrics.conv}% vistas a pedido</small>
      </article>
    </section>

    <section className="dashboard-overview-grid">
      <article className="dashboard-card dashboard-funnel-card">
        <div className="dashboard-card-heading">
          <div><p className="eyebrow">RECORRIDO DE COMPRA</p><h2>Actividad por etapa</h2></div>
          <span className="dashboard-card-tag">{ga ? "GA4 · CSV" : "Local"}</span>
        </div>
        <div className="dashboard-funnel">
          {funnel.map((step) => <div className="dashboard-funnel-row" key={step.label}>
            <div className="dashboard-funnel-copy">
              <span>{step.label}</span><strong>{step.value}</strong>
            </div>
            <div className="dashboard-funnel-track"><i style={{ width: `${Math.max(step.value ? 4 : 0, (step.value / max) * 100)}%`, background: step.color }} /></div>
          </div>)}
        </div>
        <div className="dashboard-stage-rates">
          {stageRates.map((stage) => <div key={stage.label}><span>{stage.label}</span><strong>{stage.rate === null ? "—" : `${stage.rate}%`}</strong></div>)}
        </div>
        <p className="dashboard-chart-note">Los eventos son recuentos, no usuarios únicos; una persona puede generar varios.</p>
      </article>

      <article className="dashboard-card dashboard-stock-card">
        <div className="dashboard-card-heading">
          <div><p className="eyebrow">OPERACIÓN · CATÁLOGO</p><h2>Estado del inventario</h2></div>
          <Link className="dashboard-card-link" href="/admin">Gestionar ↗</Link>
        </div>
        <div className="dashboard-stock-summary">
          <div><strong>{metrics.stock}</strong><span>unidades disponibles</span></div>
          <div><strong>{products.length}</strong><span>productos en catálogo</span></div>
          <div className={lowStockProducts.length ? "dashboard-low-stock active" : "dashboard-low-stock"}><strong>{lowStockProducts.length}</strong><span>con 5 unidades o menos</span></div>
        </div>
        <div className="dashboard-stock-list">
          {sortedProducts.slice(0, 6).map((product) => <div className="dashboard-stock-row" key={product.id}>
            <span className="dashboard-stock-name" title={product.name}>{product.name}</span>
            <span className="dashboard-stock-track"><i style={{ width: `${Math.min(100, (product.stock / maxStock) * 100)}%` }} /></span>
            <strong className={product.stock <= 5 ? "low" : ""}>{product.stock}</strong>
          </div>)}
          {!products.length && <p className="dashboard-empty-state">No hay productos para mostrar.</p>}
        </div>
        <p className="dashboard-chart-note">Inventario: {inventoryStatus.toLowerCase()}.</p>
      </article>
    </section>

    <section className="dashboard-card dashboard-orders-card">
      <div className="dashboard-card-heading">
        <div><p className="eyebrow">OPERACIÓN · PEDIDOS</p><h2>Seguimiento de pedidos</h2></div>
        <span className="dashboard-card-tag">{orders.length} pedidos</span>
      </div>
      {orders.length ? <div className="dashboard-orders-list">{[...orders].reverse().map((order) => {
        const status = Math.min(Math.max(Number(order.status || 0), 0), 3);
        return <article className="dashboard-order-row" key={order.id}>
          <div><strong>{order.id}</strong><small>{order.customerName || "Cliente"} · {order.quantity} artículo(s)</small></div>
          <div className="dashboard-order-address"><span>{order.address || "Sin dirección"}{order.district ? `, ${order.district}` : ""}</span>{order.phone && <small>Tel. {order.phone}</small>}</div>
          <strong>{formatPrice(order.total)}</strong>
          <label>Estado
            <select value={status} onChange={(event) => updateOrderStatus(order.id, Number(event.target.value))}>
              <option value={0}>Confirmado</option>
              <option value={1}>Preparando</option>
              <option value={2}>En camino</option>
              <option value={3}>Entregado</option>
            </select>
          </label>
        </article>;
      })}</div> : <p className="dashboard-empty-state">No hay pedidos registrados todavía.</p>}
    </section>

    <section className="dashboard-lower-grid">
      <article className="dashboard-card dashboard-activity-card">
        <div className="dashboard-card-heading">
          <div><p className="eyebrow">ACTIVIDAD RECIENTE</p><h2>Últimos eventos locales</h2></div>
          <span className="dashboard-card-tag">{events.length} registros</span>
        </div>
        <div className="dashboard-event-list">
          {events.slice(-6).reverse().map((event, index) => <div className="dashboard-event-row" key={`${event.at}-${index}`}>
            <span className="dashboard-event-dot" />
            <strong>{eventLabels[event.event] || event.event.replace(/_/g, " ")}</strong>
            <time dateTime={event.at}>{new Date(event.at).toLocaleString("es-PE", { dateStyle: "short", timeStyle: "short" })}</time>
          </div>)}
          {!events.length && <div className="dashboard-activity-empty"><span>◷</span><strong>Aún no hay eventos locales</strong><p>Explora productos y añade uno a la bolsa para ver el recorrido de compra.</p><Link href="/">Ir al catálogo ↗</Link></div>}
        </div>
      </article>

      <article className="dashboard-card dashboard-decisions-card">
        <div className="dashboard-card-heading">
          <div><p className="eyebrow">SIGUIENTES ACCIONES</p><h2>Qué conviene revisar</h2></div>
          <span className="dashboard-decision-icon">✦</span>
        </div>
        <div className="dashboard-recommendations">
          {recommendations.map((recommendation) => <div className={`dashboard-recommendation ${recommendation.tone}`} key={recommendation.title}>
            <span>{recommendation.tone === "warning" ? "!" : "↗"}</span>
            <div><strong>{recommendation.title}</strong><p>{recommendation.detail}</p></div>
            <Link href={recommendation.href} aria-label={`Revisar: ${recommendation.title}`}>↗</Link>
          </div>)}
          {!recommendations.length && <p className="dashboard-empty-state">No se detectan alertas prioritarias con los datos actuales. Continúa revisando el catálogo y la actividad.</p>}
        </div>
      </article>
    </section>

    <footer className="dashboard-footer"><span>NEXO / E-BUSINESS Y ANALÍTICA WEB</span><span>Indicadores de demostración y actividad local; no son ventas reales.</span></footer>
  </main>;
}
