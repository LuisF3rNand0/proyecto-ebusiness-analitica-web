"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { formatPrice, Product } from "@/lib/products";

type EventRow = { event: string; at: string };
type Order = { id: string; total: number; createdAt: string; quantity: number };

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
    { label: "Compras demo", value: metrics.purchases, color: "#37246f" }
  ];

  return <main className="dashboard-page"><header className="admin-top"><Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link><div><Link href="/admin">Administración</Link><Link href="/">Volver a la tienda ↗</Link></div></header><section className="dashboard-intro"><div><p className="eyebrow">ANALÍTICA · COMERCIO ELECTRÓNICO</p><h1>Decisiones con datos.</h1><p>Revisa actividad, existencias y acciones prioritarias para la tienda.</p></div><div className="period-pill"><span>●</span> {ga ? "CSV de GA4" : "Actividad de este navegador"}</div></section>
    <section className="panel" style={{marginBottom: 24}}><h2>Fuente de medición</h2><p>{ga ? `Exportación GA4: ${sourceFile}. Los indicadores corresponden al período elegido al exportar el archivo.` : "Actividad local de prueba. No representa a todos los visitantes de la tienda."}</p><p>Importa el CSV del informe de eventos de GA4 para analizar sus recuentos. Esta carga es manual y no se actualiza automáticamente.</p><label>Importar eventos de GA4 <input type="file" accept=".csv,text/csv" onChange={e => { const file = e.target.files?.[0]; if(file) void importCsv(file); }} /></label> <button onClick={() => {setGa(null); setSourceFile("");}}>Ver pruebas locales</button><p role="alert">{importError}</p><a href="https://analytics.google.com/analytics/web/#/a414226964p566744820/" target="_blank" rel="noreferrer">Abrir propiedad Nexo en GA4 ↗</a></section>
    <section className="metric-grid"><article className="metric-card"><span>Vistas de producto</span><strong>{metrics.views}</strong><small>Interés en productos</small><i>↗</i></article><article className="metric-card"><span>Añadidos a bolsa</span><strong>{metrics.adds}</strong><small>Intenciones de compra</small><i>↗</i></article><article className="metric-card"><span>Relación compras/vistas</span><strong>{metrics.conv}%</strong><small>Recuento de eventos; no es conversión de usuarios</small><i>↗</i></article><article className="metric-card"><span>Ingresos simulados</span><strong>{ga ? "—" : formatPrice(metrics.revenue)}</strong><small>{ga ? "Importe no incluido en el CSV de eventos" : `${orders.length} pedidos locales de prueba`}</small><i>↗</i></article></section>
    <section className="dashboard-panels"><article className="panel funnel-panel"><div className="panel-title"><div><p className="eyebrow">RECORRIDO DE COMPRA</p><h2>Actividad por etapa</h2></div><span>{ga ? "GA4 · CSV" : "Eventos locales"}</span></div><div className="funnel-list">{funnel.map((step) => <div className="funnel-row" key={step.label}><div className="funnel-label"><span>{step.label}</span><b>{step.value}</b></div><div className="funnel-track"><span style={{ width: `${Math.max(step.value ? 4 : 0, (step.value / max) * 100)}%`, background: step.color }} /></div></div>)}</div><div className="panel-foot"><span>Indicador de decisión</span><b>Recuentos agregados, no un embudo secuencial: un usuario puede repetir eventos o añadir sin abrir el producto.</b></div></article><article className="panel inventory-panel"><div className="panel-title"><div><p className="eyebrow">OPERACIÓN · CATÁLOGO</p><h2>Estado del inventario</h2><p>{inventoryStatus}</p></div><Link href="/admin">Gestionar ↗</Link></div><div className="inventory-summary"><div><span>Unidades disponibles</span><strong>{metrics.stock}</strong></div><div><span>Productos activos</span><strong>{products.length}</strong></div></div><div className="stock-list">{[...products].sort((a,b) => a.stock - b.stock).map((product) => <div key={product.id}><span>{product.name}</span><span className="stock-meter"><i style={{ width: `${Math.min(100, product.stock * 8)}%` }} /></span><b>{product.stock}</b></div>)}</div><div className="panel-foot"><span>Indicador de decisión</span><b>{products.filter(p => p.stock <= 5).length} productos con stock de 5 unidades o menos. Revisar reposición antes de promocionarlos.</b></div></article></section>
    <section className="dashboard-panels second-panels"><article className="panel"><div className="panel-title"><div><p className="eyebrow">ACTIVIDAD</p><h2>Últimos eventos locales</h2></div><span>{events.length} registros</span></div><div className="event-table">{events.slice(-6).reverse().map((event, i) => <div key={`${event.at}-${i}`}><span className="event-dot" /><b>{event.event}</b><small>{new Date(event.at).toLocaleString("es-PE")}</small></div>)}{!events.length && <p className="no-data">Aún no hay actividad. Explora el catálogo, añade un producto a la bolsa y prueba el checkout.</p>}</div></article><article className="panel decision-panel"><p className="eyebrow">LECTURA DEL NEGOCIO</p><h2>¿Qué acción tomar?</h2><ul><li><b>Validar interés:</b> compara vistas de producto entre períodos antes de cambiar campañas.</li><li><b>Muchos añadidos, pocas compras:</b> simplifica el checkout y aclara entregas y pagos.</li><li><b>Stock bajo:</b> prioriza reposición según las vistas y las bolsas.</li></ul><Link className="button button-dark" href="/admin">Actualizar catálogo →</Link></article></section>
    <footer className="dashboard-footer"><span>NEXO / E-BUSINESS Y ANALÍTICA WEB</span><span>El dashboard no presenta datos reales de ventas.</span></footer></main>;
}
