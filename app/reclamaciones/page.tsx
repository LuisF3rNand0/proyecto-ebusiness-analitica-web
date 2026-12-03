import Link from "next/link";

export default function ClaimsPage() {
  return <main className="legal-shell">
    <header className="legal-header"><Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link><Link className="back-link" href="/informacion">← Ayuda y políticas</Link></header>
    <section className="legal-hero compact"><p className="eyebrow">ATENCIÓN AL CONSUMIDOR</p><h1>Libro de <span>Reclamaciones.</span></h1><p>Canal de referencia del proyecto académico Nexo.</p></section>
    <div className="draft-banner"><b>Formulario de demostración</b><span>Este prototipo todavía no registra ni envía reclamos. No ingreses información personal real.</span></div>
    <section className="claim-panel"><div><p className="eyebrow">PROVEEDOR</p><h2>Datos pendientes de validación</h2><p>Nombre comercial: Nexo · Titular: emprendimiento individual · RUC: pendiente · Dirección: Av. La Fontana 750, La Molina, Lima, 15024.</p><p>Para su publicación comercial, el libro debe permitir registrar, guardar y entregar una copia de la hoja al consumidor, junto con un número correlativo y un canal de seguimiento.</p><a className="inline-action" href="https://consumidor.gob.pe/2025/11/21/tulibro/" target="_blank" rel="noreferrer">Consultar la herramienta de Indecopi ↗</a></div>
      <form className="claim-form" onSubmit={(event) => event.preventDefault()}>
        <label>Tipo de solicitud<select defaultValue=""><option value="" disabled>Selecciona</option><option>Reclamo (relacionado con producto o servicio)</option><option>Queja (relacionada con la atención)</option></select></label>
        <div className="claim-grid"><label>Nombre completo<input maxLength={100} placeholder="No usar datos reales en esta demo" disabled /></label><label>DNI / documento<input maxLength={15} placeholder="Hasta 15 caracteres" disabled /></label><label>Teléfono<input maxLength={9} inputMode="numeric" placeholder="9 dígitos" disabled /></label><label>Correo electrónico<input maxLength={120} type="email" placeholder="correo@ejemplo.com" disabled /></label></div>
        <label>Producto o servicio y monto reclamado<input maxLength={160} placeholder="Descripción breve" disabled /></label><label>Detalle de la queja o reclamo<textarea maxLength={1000} rows={4} placeholder="Describe el hecho y la solución solicitada" disabled /></label><label>Pedido del consumidor<textarea maxLength={500} rows={3} placeholder="¿Qué solución solicitas?" disabled /></label>
        <p className="claim-form-note">Los campos se muestran para visualizar la estructura del formulario. El envío está deshabilitado porque el proyecto es académico y aún no tiene RUC ni un sistema seguro para recibir, guardar, numerar y enviar copia de las hojas.</p><button className="button button-dark full-button" type="submit" disabled>Enviar reclamo (no habilitado)</button>
      </form>
    </section>
    <footer className="legal-footer"><Link href="/">Volver a Nexo</Link><span>·</span><Link href="/informacion#contacto">Contacto</Link></footer>
  </main>;
}
