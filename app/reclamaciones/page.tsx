import Link from "next/link";

export default function ClaimsPage() {
  return <main className="legal-shell">
    <header className="legal-header"><Link className="brand" href="/"><span className="brand-mark">n.</span><span>NEXO</span></Link><Link className="back-link" href="/informacion">← Ayuda y políticas</Link></header>
    <section className="legal-hero compact"><p className="eyebrow">ATENCIÓN AL CLIENTE</p><h1>Libro de <span>Reclamaciones.</span></h1><p>Consulta este canal de atención de Nexo.</p></section>
    <div className="draft-banner"><b>Canal digital en preparación</b><span>La tienda aún no recibe pedidos reales y este formulario no registra ni envía solicitudes. No ingreses datos personales.</span></div>
    <section className="claim-panel"><div><p className="eyebrow">INFORMACIÓN DEL PROVEEDOR</p><h2>Canal aún no habilitado</h2><p>Nexo es el nombre comercial del sitio. Los datos de identificación del proveedor se completarán antes de habilitar ventas.</p><p>Al activar este canal, permitirá registrar la solicitud, entregar una copia o código de seguimiento y responder dentro del plazo aplicable.</p><a className="inline-action" href="https://consumidor.gob.pe/2025/11/21/tulibro/" target="_blank" rel="noreferrer">Consultar la herramienta de Indecopi ↗</a></div>
      <form className="claim-form">
        <label>Tipo de solicitud<select defaultValue=""><option value="" disabled>Selecciona</option><option>Reclamo (relacionado con producto o servicio)</option><option>Queja (relacionada con la atención)</option></select></label>
        <div className="claim-grid"><label>Nombre completo<input maxLength={100} placeholder="No usar datos reales en esta demo" disabled /></label><label>DNI / documento<input maxLength={15} placeholder="Hasta 15 caracteres" disabled /></label><label>Teléfono<input maxLength={9} inputMode="numeric" placeholder="9 dígitos" disabled /></label><label>Correo electrónico<input maxLength={120} type="email" placeholder="correo@ejemplo.com" disabled /></label></div>
        <label>Producto o servicio y monto reclamado<input maxLength={160} placeholder="Descripción breve" disabled /></label><label>Detalle de la queja o reclamo<textarea maxLength={1000} rows={4} placeholder="Describe el hecho y la solución solicitada" disabled /></label><label>Pedido del consumidor<textarea maxLength={500} rows={3} placeholder="¿Qué solución solicitas?" disabled /></label>
        <p className="claim-form-note">Los campos muestran el formato de referencia, pero están deshabilitados: aún no existe un sistema para recibir, proteger, numerar y dar seguimiento a solicitudes. No ingreses información real.</p><button className="button button-dark full-button" type="submit" disabled>Enviar solicitud (no habilitado)</button>
      </form>
    </section>
    <footer className="legal-footer"><Link href="/">Volver a Nexo</Link><span>·</span><Link href="/informacion#contacto">Contacto</Link></footer>
  </main>;
}
