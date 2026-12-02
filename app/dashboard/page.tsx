"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { demoProducts, formatPrice } from "@/lib/products";

type EventRow = { event: string; at: string };
type Order = { id: string; total: number; createdAt: string; quantity: number };

export default function DashboardPage() {
  const [events, setEvents] = useState<EventRow[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState(demoProducts);

  useEffect(() => {
    setEvents(JSON.parse(localStorage.getItem("nexo-events") || "[]"));
    setOrders(JSON.parse(localStorage.getItem("nexo-orders") || "[]"));
    const saved = localStorage.getItem("nexo-products");
    if (saved) setProducts(JSON.parse(saved));
  }, []);

  const metrics = useMemo(() => {
    const count = (name: string) => events.filter((event) => event.event === name).length;
    const views = count("view_item");
    const adds = count("add_to_cart");
    const checkouts = count("begin_checkout");
    const purchases = count("demo_purchase");
    const conv = views ? Math.round((purchases / views) * 1000) / 10 : 0;
    const stock = products.reduce((sum, product) => sum + Number(product.stock || 0), 0);
    const revenue = orders.reduce((sum, order) => sum + Number(order.total || 0), 0);
    return { views, adds, checkouts, purchases, conv, stock, revenue };
  }, [events, orders, products]);

  const max = Math.max(metrics.views, metrics.adds, metrics.checkouts, metrics.purchases, 1);
  const funnel = [
    { label: "Vistas de producto", value: metrics.views, color: "#bba7ff" },
    { label: "Añadidos a bolsa", value: metrics.adds, color: "#9274ec" },
    { label: "Inicio de checkout", value: metrics.checkouts, color: "#6c4ecb" },
    { label: "Compras demo", value: metrics.purchases, color: "#37246f" }
  ];

  return <main className="dashboard-page"><header className="admin-top"><Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link><div><Link href="/admin">Administración</Link><Link href="/">Volver a la tienda ↗</Link></div></header><section className="dashboard-intro"><div><p className="eyebrow">ANALÍTICA · COMERCIO ELECTRÓNICO</p><h1>Decisiones con datos.</h1><p>Panel demostrativo para revisar el recorrido de compra, inventario y actividad de la tienda.</p></div><div className="period-pill"><span>●</span> Datos de este navegador</div></section>
    <div className="dashboard-alert"><b>Modo de demostración</b><span>Este panel local resume la actividad de este navegador. Para el informe, conecta GA4 con Looker Studio y analiza los eventos recolectados después de publicar GTM.</span></div>
    <section className="metric-grid"><article className="metric-card"><span>Vistas de producto</span><strong>{metrics.views}</strong><small>Interés en productos</small><i>↗</i></article><article className="metric-card"><span>Añadidos a bolsa</span><strong>{metrics.adds}</strong><small>Intenciones de compra</small><i>↗</i></article><article className="metric-card"><span>Conversión demo</span><strong>{metrics.conv}%</strong><small>Compras demo / vistas</small><i>↗</i></article><article className="metric-card"><span>Ingresos simulados</span><strong>{formatPrice(metrics.revenue)}</strong><small>{orders.length} pedidos de prueba</small><i>↗</i></article></section>
    <section className="dashboard-panels"><article className="panel funnel-panel"><div className="panel-title"><div><p className="eyebrow">RECORRIDO DE COMPRA</p><h2>Embudo de conversión</h2></div><span>GA4 · eventos</span></div><div className="funnel-list">{funnel.map((step) => <div className="funnel-row" key={step.label}><div className="funnel-label"><span>{step.label}</span><b>{step.value}</b></div><div className="funnel-track"><span style={{ width: `${Math.max(step.value ? 4 : 0, (step.value / max) * 100)}%`, background: step.color }} /></div></div>)}</div><div className="panel-foot"><span>Indicador de decisión</span><b>Si la caída entre vistas y bolsa es alta, revisar precio, disponibilidad y ficha de producto.</b></div></article><article className="panel inventory-panel"><div className="panel-title"><div><p className="eyebrow">OPERACIÓN · CATÁLOGO</p><h2>Estado del inventario</h2></div><Link href="/admin">Gestionar ↗</Link></div><div className="inventory-summary"><div><span>Unidades disponibles</span><strong>{metrics.stock}</strong></div><div><span>Productos activos</span><strong>{products.length}</strong></div></div><div className="stock-list">{products.slice(0, 4).map((product) => <div key={product.id}><span>{product.name}</span><span className="stock-meter"><i style={{ width: `${Math.min(100, product.stock * 8)}%` }} /></span><b>{product.stock}</b></div>)}</div><div className="panel-foot"><span>Indicador de decisión</span><b>Priorizar reposición cuando el stock de un producto popular sea bajo.</b></div></article></section>
    <section className="dashboard-panels second-panels"><article className="panel"><div className="panel-title"><div><p className="eyebrow">ACTIVIDAD</p><h2>Últimos eventos</h2></div><span>{events.length} registros</span></div><div className="event-table">{events.slice(-6).reverse().map((event, i) => <div key={`${event.at}-${i}`}><span className="event-dot" /><b>{event.event}</b><small>{new Date(event.at).toLocaleString("es-PE")}</small></div>)}{!events.length && <p className="no-data">Aún no hay actividad. Explora el catálogo, añade un producto a la bolsa y prueba el checkout.</p>}</div></article><article className="panel decision-panel"><p className="eyebrow">LECTURA DEL NEGOCIO</p><h2>¿Qué acción tomar?</h2><ul><li><b>Interés bajo:</b> mejora las descripciones y añade contenido a redes.</li><li><b>Muchos añadidos, pocas compras:</b> simplifica el checkout y aclara entregas y pagos.</li><li><b>Stock bajo:</b> prioriza reposición según las vistas y las bolsas.</li></ul><Link className="button button-dark" href="/admin">Actualizar catálogo →</Link></article></section>
    <footer className="dashboard-footer"><span>NEXO / E-BUSINESS Y ANALÍTICA WEB</span><span>El dashboard no presenta datos reales de ventas.</span></footer></main>;
}
