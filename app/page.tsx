"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { categories, demoProducts, formatPrice, Product } from "@/lib/products";
import { ecommerceEvent, trackEvent } from "@/lib/analytics";
import { LogoutButton } from "@/app/components/logout-button";

type CartLine = { product: Product; quantity: number };
type CatalogResponse = { mode: "demo" | "database"; products: Product[] };
type CustomerOrder = {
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
const LOCAL_PRODUCTS = "nexo-products";

function visualEmoji(visual: string) {
  if (visual.includes("laptop")) return "▰";
  if (visual.includes("tablet")) return "▯";
  if (visual.includes("audio")) return "◖◗";
  if (visual.includes("watch")) return "◉";
  return "▯";
}

function productImage(product: Product) {
  if (product.image) return product.image;
  const images: Record<string, string> = {
    iPhone: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/iphone-16-ultramarine-select-202409?wid=900&hei=1000&fmt=png-alpha&.v=1723841717562",
    Mac: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/macbook-air-13-m4-midnight-202503?wid=1000&hei=800&fmt=png-alpha&.v=1740786950267",
    iPad: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/ipad-air-finish-select-gallery-202405-11inch-space-gray-wifi?wid=900&hei=1000&fmt=png-alpha&.v=1713308272814",
    Audio: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/airpods-pro-2-hero-select-202409?wid=800&hei=800&fmt=png-alpha&.v=1724041668838",
    Relojes: "https://store.storeimages.cdn-apple.com/4982/as-images.apple.com/is/watch-s10-42-alum-rose-gold-sport-band-rose-gold?wid=800&hei=900&fmt=png-alpha&.v=1724148258432"
  };
  return images[product.category] || images.iPhone;
}

export default function StorePage() {
  const [products, setProducts] = useState<Product[]>(demoProducts);
  const [mode, setMode] = useState<"demo" | "database">("demo");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Todos");
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [purchaseDone, setPurchaseDone] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState<"yape" | "plin" | "visa">("yape");
  const [walletPhone, setWalletPhone] = useState("");
  const [cardholder, setCardholder] = useState("");
  const [cardNumber, setCardNumber] = useState("");
  const [cardExpiry, setCardExpiry] = useState("");
  const [cardCvv, setCardCvv] = useState("");
  const [sessionRole, setSessionRole] = useState<"cliente" | "administrador" | null>(null);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDistrict, setDeliveryDistrict] = useState("");
  const [deliveryReference, setDeliveryReference] = useState("");
  const [deliveryPhone, setDeliveryPhone] = useState("");
  const [latestOrderId, setLatestOrderId] = useState("");
  const [trackingStep, setTrackingStep] = useState(0);
  const [customerOrders, setCustomerOrders] = useState<CustomerOrder[]>([]);
  const [ordersOpen, setOrdersOpen] = useState(false);

  useEffect(() => {
    try {
      const session = JSON.parse(localStorage.getItem("nexo-demo-session") || "null");
      setSessionRole(session?.role === "administrador" ? "administrador" : session?.role === "cliente" ? "cliente" : null);
    } catch {
      setSessionRole(null);
    }
    const cartSaved = localStorage.getItem("nexo-cart");
    if (cartSaved) setCart(JSON.parse(cartSaved));
    setCustomerOrders(JSON.parse(localStorage.getItem("nexo-orders") || "[]"));
    fetch("/api/products").then((r) => r.json()).then((data: CatalogResponse) => {
      setMode(data.mode);
      const localProducts = localStorage.getItem(LOCAL_PRODUCTS);
      setProducts(data.mode === "demo" && localProducts ? JSON.parse(localProducts) : data.products);
      if (!sessionStorage.getItem("nexo-list-viewed")) {
        sessionStorage.setItem("nexo-list-viewed", "1");
        trackEvent("view_item_list", { item_list_name: "Catálogo principal" });
      }
    }).catch(() => setProducts(demoProducts));
  }, []);

  const filteredProducts = useMemo(() => products.filter((product) => {
    const matchesCategory = category === "Todos" || product.category === category;
    const matchesQuery = `${product.name} ${product.category} ${product.description}`.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  }), [products, category, query]);

  const lines = Object.values(cart);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.product.price * line.quantity, 0);

  function persistCart(next: Record<string, CartLine>) {
    setCart(next);
    localStorage.setItem("nexo-cart", JSON.stringify(next));
  }

  function addToCart(product: Product) {
    const next = { ...cart };
    const quantity = next[product.id]?.quantity || 0;
    if (quantity >= product.stock) return;
    next[product.id] = { product, quantity: quantity + 1 };
    persistCart(next);
    const item = { item_id: product.id, item_name: product.name, item_category: product.category, price: product.price, quantity: 1 };
    ecommerceEvent("add_to_cart", [item], product.price);
    trackEvent("intencion_compra", { product_id: product.id, product_name: product.name });
    setCartOpen(true);
  }

  function changeQuantity(id: string, quantity: number) {
    const line = cart[id];
    if (!line || quantity < 1 || quantity > line.product.stock) return;
    persistCart({ ...cart, [id]: { ...line, quantity } });
  }

  function removeLine(id: string) {
    const next = { ...cart };
    delete next[id];
    persistCart(next);
  }

  function startCheckout() {
    if (!lines.length) return;
    if (!sessionRole) return;
    setCartOpen(false);
    setCheckoutOpen(true);
    setPurchaseDone(false);
    ecommerceEvent("begin_checkout", lines.map(({ product, quantity }) => ({ item_id: product.id, item_name: product.name, item_category: product.category, price: product.price, quantity })), subtotal);
  }

  function completeDemoPurchase(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!sessionRole) {
      setCheckoutOpen(false);
      setCartOpen(true);
      return;
    }
    const orderId = `DEMO-${Date.now().toString().slice(-6)}`;
    trackEvent("demo_purchase", { transaction_id: orderId, value: subtotal, currency: "PEN", payment_method: paymentMethod, demo: true });
    const orders = JSON.parse(localStorage.getItem("nexo-orders") || "[]") as Array<{ id: string; total: number; createdAt: string; quantity: number; customerName?: string; email?: string; address?: string; district?: string; reference?: string; phone?: string; status?: number }>;
    orders.push({
      id: orderId,
      total: subtotal,
      createdAt: new Date().toISOString(),
      quantity: itemCount,
      customerName,
      email: customerEmail,
      address: deliveryAddress,
      district: deliveryDistrict,
      reference: deliveryReference,
      phone: deliveryPhone,
      status: 0
    });
    localStorage.setItem("nexo-orders", JSON.stringify(orders));
    setLatestOrderId(orderId);
    setTrackingStep(0);
    persistCart({});
    setCardholder("");
    setCardNumber("");
    setCardExpiry("");
    setCardCvv("");
    setPurchaseDone(true);
  }

  function searchSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    trackEvent("search", { search_term: query });
  }

  const whatsappNumber = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "51979996147").replace(/\D/g, "");
  return <main>
    <div className="announcement">Envío referencial en Lima desde S/ 15 <span>·</span> Atención por WhatsApp</div>
    <header className="site-header">
      <Link className="brand" href="/" aria-label="Nexo, inicio"><span className="brand-mark">n.</span><span>NEXO</span></Link>
      <nav className="main-nav"><a href="#catalogo">Catálogo</a><a href="#beneficios">Experiencia</a><Link href="/informacion">Ayuda y políticas</Link>{sessionRole === "administrador" && <Link href="/dashboard">Analítica</Link>}</nav>
      <div className="header-actions">{sessionRole === "administrador" && <Link href="/admin" className="admin-link">Panel administrador</Link>}{sessionRole === "cliente" && <><button className="admin-link account-role orders-link" onClick={() => { setCustomerOrders(JSON.parse(localStorage.getItem("nexo-orders") || "[]")); setOrdersOpen(true); }}>Mis pedidos</button><span className="admin-link account-role">Cliente</span></>}{sessionRole ? <LogoutButton isAdmin={sessionRole === "administrador"} className="admin-link logout-button" /> : <Link href="/acceso" className="admin-link">Ingresar</Link>}<button className="cart-button" onClick={() => setCartOpen(true)} aria-label={`Abrir carrito, ${itemCount} artículos`}>Bolsa <span>{itemCount}</span></button></div>
    </header>

    <section className="hero">
      <div className="hero-copy"><p className="eyebrow">TECNOLOGÍA CON INTENCIÓN</p><h1>Lo que imaginas.<br /><span>Ahora más cerca.</span></h1><p className="hero-description">Descubre una selección de tecnología para estudiar, crear y conectar. Encuentra información clara y atención cercana en cada consulta.</p><div className="hero-actions"><a className="button button-dark" href="#catalogo">Explorar productos <span>↗</span></a><p>Precios referenciales en soles</p></div><div className="hero-proof"><span>✦ Selección curada</span><span>◷ Entrega por coordinar</span><span>⌁ Atención cercana</span></div></div>
      <div className="hero-art" aria-label="Composición ilustrada de dispositivos" role="img"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="device device-laptop"><div className="laptop-screen"><span>N</span><small>CREA · CONECTA · AVANZA</small></div><div className="laptop-base"/></div><div className="device device-phone"><div className="phone-island"/><div className="phone-glow">N</div><div className="phone-bottom">NEXO SELECT</div></div><div className="hero-caption"><span>01 / SELECCIÓN</span><b>Diseñados para hacer más.</b></div></div>
    </section>

    <section className="benefit-strip" id="beneficios"><div><span>01</span><b>Compra con asesoría</b><small>Te ayudamos a elegir el equipo ideal.</small></div><div><span>02</span><b>Opciones flexibles</b><small>Revisa alternativas para cada necesidad.</small></div><div><span>03</span><b>Una experiencia clara</b><small>Información y soporte en cada paso.</small></div></section>

    <section className="catalog-section" id="catalogo">
      <div className="section-heading"><div><p className="eyebrow">NEXO SELECT · COLECCIÓN 01</p><h2>Encuentra tu próximo favorito.</h2></div><p>Productos cuidadosamente seleccionados<br />para cada forma de crear.</p></div>
      <div className="catalog-controls"><div className="category-tabs">{categories.map((item) => <button key={item} onClick={() => setCategory(item)} className={category === item ? "category-tab selected" : "category-tab"}>{item}</button>)}</div><form className="search-box" onSubmit={searchSubmit}><span>⌕</span><input aria-label="Buscar productos" placeholder="Buscar productos" value={query} onChange={(e) => setQuery(e.target.value)} /><button aria-label="Buscar">↵</button></form></div>
      <div className="product-grid">{filteredProducts.map((product, index) => <article className="product-card" key={product.id}>
        <button className={`product-visual visual-${product.visual.split(" ")[0]}`} onClick={() => ecommerceEvent("view_item", [{ item_id: product.id, item_name: product.name, item_category: product.category, price: product.price, quantity: 1 }], product.price)} aria-label={`Ver ${product.name}`}><span className="product-number">0{index + 1}</span><img className="product-photo" src={productImage(product)} alt={product.name} loading="lazy" /></button>
        <div className="product-info"><div className="product-meta"><span>{product.category}</span><span>{product.stock > 0 ? "Disponible" : "Agotado"}</span></div><h3>{product.name}</h3><p>{product.description}</p><div className="product-buy"><strong>{formatPrice(product.price)}</strong><button disabled={product.stock <= 0} onClick={() => addToCart(product)} aria-label={`Agregar ${product.name} a la bolsa`}>Añadir <span>＋</span></button></div></div>
      </article>)}</div>
      {filteredProducts.length === 0 && <div className="empty-state"><span>⌕</span><h3>No encontramos ese producto</h3><p>Prueba otra búsqueda o categoría.</p></div>}
    </section>

    <section className="policy-teaser" id="soporte"><div><p className="eyebrow">COMPRA INFORMADA</p><h2>Resuelve tus dudas<br />antes de elegir.</h2><p>Consulta cómo funciona el envío, la atención, las garantías y el uso de tus datos.</p></div><div className="policy-teaser-links"><Link href="/informacion#envios">Envíos y entregas <span>↗</span></Link><Link href="/informacion#cambios">Cambios y garantías <span>↗</span></Link><Link href="/informacion#privacidad">Privacidad <span>↗</span></Link><Link href="/reclamaciones">Libro de Reclamaciones <span>↗</span></Link></div></section>
    <section className="story-band"><div className="story-index">NEXO / 02</div><div><p className="eyebrow">TECNOLOGÍA QUE ACOMPAÑA</p><h2>Las buenas ideas<br />merecen buenas herramientas.</h2></div><p>Un espacio para descubrir productos, comparar opciones y elegir con confianza. Estamos aquí para ayudarte en cada paso.</p></section>
    <section className="newsletter"><div><p className="eyebrow">UN POCO DE INSPIRACIÓN</p><h2>Ideas frescas.<br /><span>Directo a tu correo.</span></h2><p>Novedades, guías y recomendaciones para sacarle más provecho a tu tecnología.</p></div><form onSubmit={(e) => { e.preventDefault(); trackEvent("generate_lead", { method: "newsletter" }); alert("¡Gracias! Esta suscripción es una demostración."); }}><label htmlFor="email">Tu correo electrónico</label><div><input id="email" type="email" placeholder="hola@ejemplo.com" required /><button aria-label="Suscribirme">→</button></div><small>Al suscribirte, aceptas recibir novedades de Nexo.</small></form></section>

    <footer className="site-footer"><div className="footer-main"><div><Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link><p>Tecnología seleccionada para tus ideas.</p><small>Un espacio independiente para explorar productos y recibir orientación.</small></div><div><b>Explora</b><a href="#catalogo">Catálogo</a>{sessionRole === "administrador" && <Link href="/dashboard">Analítica</Link>}<Link href="/acceso">{sessionRole === "administrador" ? "Cuenta administrador" : "Ingresar"}</Link></div><div><b>Atención al cliente</b><Link href="/informacion#contacto">Contacto y WhatsApp</Link><Link href="/informacion#envios">Envíos</Link><Link href="/informacion#cambios">Garantías y cambios</Link><Link href="/reclamaciones">Libro de Reclamaciones</Link></div><div><b>Información</b><Link href="/informacion#terminos">Términos de compra</Link><Link href="/informacion#privacidad">Privacidad</Link><Link href="/informacion#soporte">Centro de soporte</Link></div></div><small className="footer-bottom">© 2026 Nexo · Catálogo y disponibilidad referenciales.</small><small className="disclaimer">Nexo es una tienda independiente y no está afiliada, patrocinada ni autorizada por Apple Inc. Los nombres y productos pertenecen a sus respectivos titulares. El checkout y los medios de pago se muestran como demostración; aún no se procesan ventas ni despachos.</small></footer>

    {cartOpen && <div className="overlay" onMouseDown={(e) => { if (e.target === e.currentTarget) setCartOpen(false); }}><aside className="cart-drawer"><div className="drawer-head"><div><p className="eyebrow">TU SELECCIÓN</p><h2>Bolsa <span>({itemCount})</span></h2></div><button className="close-button" onClick={() => setCartOpen(false)} aria-label="Cerrar bolsa">×</button></div>{lines.length ? <><div className="cart-lines">{lines.map(({ product, quantity }) => <div className="cart-line" key={product.id}><div className={`cart-thumb visual-${product.visual.split(" ")[0]}`}>{product.image ? <img src={productImage(product)} alt="" /> : <span>{visualEmoji(product.visual)}</span>}</div><div className="cart-line-info"><b>{product.name}</b><small>{product.category}</small><strong>{formatPrice(product.price * quantity)}</strong><div className="quantity-control" aria-label={`Cantidad de ${product.name}`}><button type="button" onClick={() => changeQuantity(product.id, quantity - 1)} disabled={quantity <= 1} aria-label={`Quitar una unidad de ${product.name}`}>−</button><span>{quantity}</span><button type="button" onClick={() => changeQuantity(product.id, quantity + 1)} disabled={quantity >= product.stock} aria-label={`Añadir una unidad de ${product.name}`}>+</button></div></div><button className="remove-link" onClick={() => removeLine(product.id)}>Quitar</button></div>)}</div><div className="cart-summary"><div><span>Subtotal</span><b>{formatPrice(subtotal)}</b></div><small>Envío calculado en el siguiente paso.</small>{sessionRole ? <button className="button button-dark full-button" onClick={startCheckout}>Continuar con la compra <span>→</span></button> : <><p className="cart-login-note">Inicia sesión para continuar con la compra.</p><Link className="button button-dark full-button" href="/acceso">Iniciar sesión <span>→</span></Link></>}<p>Checkout demostrativo, sin cobro real.</p></div></> : <div className="cart-empty"><span>＋</span><h3>Tu bolsa está vacía</h3><p>Encuentra algo que te inspire.</p><button className="button button-dark" onClick={() => setCartOpen(false)}>Volver al catálogo</button></div>}</aside></div>}
    {checkoutOpen && <div className="overlay"><section className="checkout-modal"><button className="close-button modal-close" onClick={() => setCheckoutOpen(false)} aria-label="Cerrar checkout">×</button>{purchaseDone ? <div className="success-state"><span>✓</span><p className="eyebrow">PEDIDO DE PRUEBA · {latestOrderId}</p><h2>¡Gracias por explorar!</h2><p>Tu pedido quedó registrado como demostración. Puedes seguir su progreso visual a continuación.</p><div className="order-tracker" aria-label="Seguimiento del pedido"><div className="tracker-line"><i style={{ width: `${trackingStep * 33.333}%` }} /></div>{["Confirmado", "Preparando", "En camino", "Entregado"].map((label, index) => <div key={label} className={`tracker-step ${index <= trackingStep ? "active" : ""}`}><span>{index < trackingStep ? "✓" : index + 1}</span><b>{label}</b></div>)}</div><p className="tracker-address"><span>Dirección de entrega</span><strong>{deliveryAddress}{deliveryDistrict ? `, ${deliveryDistrict}` : ""}</strong>{deliveryReference && <small>Referencia: {deliveryReference}</small>}</p><button className="button button-dark" onClick={() => { setCheckoutOpen(false); setPurchaseDone(false); }}>Volver a la tienda</button></div> : <><p className="eyebrow">ÚLTIMO PASO · DEMOSTRACIÓN</p><h2>Completa tu pedido de prueba.</h2><p className="modal-intro">Este checkout es una demostración y no procesa pagos. Para Visa, usa únicamente datos ficticios; no ingreses datos reales.</p><div className="checkout-total"><span>Total referencial</span><strong>{formatPrice(subtotal)}</strong></div><form onSubmit={completeDemoPurchase} className="checkout-form"><label>Nombre<input value={customerName} onChange={(event) => setCustomerName(event.target.value)} required maxLength={80} placeholder="Nombre del cliente" /></label><label>Correo electrónico<input value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} required type="email" maxLength={120} placeholder="correo@ejemplo.com" /></label><div className="checkout-address-heading"><p>Dirección de entrega</p><small>Ingresa datos ficticios para esta demostración.</small></div><label>Distrito / localidad<input value={deliveryDistrict} onChange={(event) => setDeliveryDistrict(event.target.value)} required maxLength={80} placeholder="Ej. Miraflores" /></label><label>Dirección<input value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} required maxLength={180} placeholder="Av. / calle, número y piso" /></label><label>Referencia (opcional)<input value={deliveryReference} onChange={(event) => setDeliveryReference(event.target.value)} maxLength={180} placeholder="Frente al parque, puerta azul" /></label><label>Celular de entrega<input value={deliveryPhone} onChange={(event) => setDeliveryPhone(event.target.value.replace(/\D/g, "").slice(0, 9))} inputMode="numeric" pattern="[0-9]{9}" maxLength={9} minLength={9} required placeholder="999 999 999" /></label><fieldset className="payment-choice"><legend>Medio de pago de demostración</legend>{(["yape", "plin", "visa"] as const).map((method) => <label key={method} className={paymentMethod === method ? "payment-option selected" : "payment-option"}><input type="radio" name="paymentMethod" value={method} checked={paymentMethod === method} onChange={() => { setPaymentMethod(method); setWalletPhone(""); setCardholder(""); setCardNumber(""); setCardExpiry(""); setCardCvv(""); trackEvent("payment_method_selected", { payment_method: method, demo: true }); }} /><span>{method === "yape" ? "Yape" : method === "plin" ? "Plin" : "Visa"}</span><small>{method === "visa" ? "Tarjeta · solo demostración" : "Billetera · número móvil de 9 dígitos"}</small></label>)}</fieldset>{paymentMethod === "visa" ? <><label>Nombre en la tarjeta<input value={cardholder} onChange={(event) => setCardholder(event.target.value.slice(0, 80))} autoComplete="off" maxLength={80} required placeholder="Nombre de muestra" /></label><label>Número de tarjeta<input value={cardNumber} onChange={(event) => setCardNumber(event.target.value.replace(/\D/g, "").slice(0, 16).replace(/(\d{4})(?=\d)/g, "$1 "))} inputMode="numeric" autoComplete="off" pattern="[0-9]{4} [0-9]{4} [0-9]{4} [0-9]{4}" maxLength={19} required placeholder="0000 0000 0000 0000" /></label><div className="form-two"><label>Vencimiento<input value={cardExpiry} onChange={(event) => { const digits = event.target.value.replace(/\D/g, "").slice(0, 4); setCardExpiry(digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits); }} inputMode="numeric" autoComplete="off" pattern="(0[1-9]|1[0-2])/[0-9]{2}" maxLength={5} required placeholder="MM/AA" /></label><label>CVV<input value={cardCvv} onChange={(event) => setCardCvv(event.target.value.replace(/\D/g, "").slice(0, 3))} inputMode="numeric" autoComplete="off" pattern="[0-9]{3}" maxLength={3} required placeholder="3 dígitos" /></label></div></> : <label>Celular asociado<input value={walletPhone} onChange={(event) => setWalletPhone(event.target.value.replace(/\D/g, "").slice(0, 9))} inputMode="numeric" pattern="[0-9]{9}" maxLength={9} minLength={9} placeholder="999 999 999" required aria-describedby="wallet-hint" /><small id="wallet-hint">Ingresa 9 dígitos. No se solicita clave ni código OTP.</small></label>}<div className="demo-payment-alert">Yape, Plin y Visa son opciones de muestra. No se procesan pagos ni se guardan datos de tarjeta.</div><button className="button button-dark full-button">Registrar pedido de prueba <span>→</span></button></form><p className="secure-note">◈ Sin cobro, sin envío y sin almacenamiento de información de pago.</p></>}</section></div>}
    {ordersOpen && <div className="overlay" onMouseDown={(event) => { if (event.target === event.currentTarget) setOrdersOpen(false); }}><section className="orders-modal"><button className="close-button modal-close" onClick={() => setOrdersOpen(false)} aria-label="Cerrar mis pedidos">×</button><p className="eyebrow">CUENTA · MIS COMPRAS</p><h2>Mis pedidos</h2>{customerOrders.length ? <div className="customer-orders-list">{[...customerOrders].reverse().map((order) => { const status = Math.min(Math.max(Number(order.status || 0), 0), 3); return <article className="customer-order" key={order.id}><div className="customer-order-head"><div><strong>{order.id}</strong><small>{new Date(order.createdAt).toLocaleString("es-PE", { dateStyle: "medium", timeStyle: "short" })}</small></div><b>{formatPrice(order.total)}</b></div><div className="order-tracker compact" aria-label={`Seguimiento de ${order.id}`}><div className="tracker-line"><i style={{ width: `${status * 33.333}%` }} /></div>{["Confirmado", "Preparando", "En camino", "Entregado"].map((label, index) => <div key={label} className={`tracker-step ${index <= status ? "active" : ""}`}><span>{index < status ? "✓" : index + 1}</span><b>{label}</b></div>)}</div><p className="customer-order-address">{order.address}{order.district ? `, ${order.district}` : ""}</p></article>; })}</div> : <div className="orders-empty"><span>＋</span><h3>Aún no tienes pedidos</h3><p>Los pedidos de prueba aparecerán aquí.</p></div>}</section></div>}
    <a className="whatsapp-float" href={`https://wa.me/${whatsappNumber}?text=${encodeURIComponent("Hola, quisiera recibir información de la tienda Nexo.")}`} target="_blank" rel="noreferrer" aria-label="Contactar a Nexo por WhatsApp"><span>◉</span><b>WhatsApp</b></a>
    <div className="demo-note">{mode === "demo" ? "Modo demostración · datos guardados en este navegador" : "Catálogo conectado a Supabase"}</div>
  </main>;
}
